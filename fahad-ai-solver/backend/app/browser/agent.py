"""Single-user Playwright agent with a write lock that engages on the first interaction."""
from __future__ import annotations

import asyncio
import base64
import logging
from typing import Any
from urllib.parse import urlsplit

from playwright.async_api import Error as PlaywrightError
from playwright.async_api import async_playwright

from ..config import Settings
from ..security import host_of, url_problem
from ..textnorm import normalize
from . import extract, guard

log = logging.getLogger("fahad.browser")
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


class BrowserError(Exception):
    """Message is safe to show to the user."""


class BrowserAgent:
    def __init__(self, settings: Settings, own_ports: set[int] | None = None):
        self.settings = settings
        self.own_ports = own_ports if own_ports is not None else set()
        self.locked = False
        self.blocked: list[str] = []
        self._pw = self._browser = self._context = self._page = None
        self._refs: dict[str, Any] = {}
        self._mutex = asyncio.Lock()

    # ---- lifecycle ----

    async def _ensure(self):
        if self._browser is None or not self._browser.is_connected():
            self._pw = await async_playwright().start()
            self._browser = await self._pw.chromium.launch(
                headless=self.settings.headless, executable_path=self.settings.chromium_path)
            self._context = None
        if self._context is None:
            await self._new_context([])
        if self._page is None or self._page.is_closed():
            self._page = await self._context.new_page()
        await self._guard_target(self._page)
        return self._page

    async def _new_context(self, cookies: list) -> None:
        self._context = await self._browser.new_context(
            viewport={"width": 1280, "height": 900}, service_workers="block", accept_downloads=False)
        await self._context.add_init_script(guard.EARLY_JS)
        await self._context.route("**/*", self._route)
        await self._context.route_web_socket("**/*", self._web_socket)
        if cookies:
            await self._context.add_cookies(cookies)
        self._context.on("page", self._on_page)
        self._guarded: set = set()
        self._tasks: set = set()
        self._page = None
        self._refs = {}
        self.locked = False
        self.blocked = []

    def _on_page(self, page) -> None:
        self._page = page  # follow popups / new tabs
        self._spawn(self._guard_target(page))
        page.on("frameattached", lambda frame: self._spawn(self._guard_target(frame)))
        page.on("framenavigated", lambda frame: self._spawn(self._guard_target(frame)))

    def _spawn(self, coroutine) -> None:
        task = asyncio.ensure_future(coroutine)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    async def _guard_target(self, target) -> None:
        """Second interception layer, in Chromium itself: it also sees unload requests and redirect hops."""
        if target in self._guarded or getattr(target, "parent_frame", "page") is None:
            return  # already guarded, or a main frame (covered by its page)
        self._guarded.add(target)
        try:
            session = await self._context.new_cdp_session(target)
        except PlaywrightError:
            self._guarded.discard(target)  # same-process frame: its page's session covers it
            return

        async def paused(event):
            request = event["request"]
            refused = await self._refusal(request["url"], request["method"])
            try:
                if refused:
                    self._note_blocked(f"{request['method']} {request['url']}")
                    await session.send("Fetch.failRequest",
                                       {"requestId": event["requestId"], "errorReason": "BlockedByClient"})
                else:
                    await session.send("Fetch.continueRequest", {"requestId": event["requestId"]})
            except PlaywrightError:
                pass  # the target went away

        session.on("Fetch.requestPaused", lambda event: self._spawn(paused(event)))
        await session.send("Fetch.enable", {"patterns": [{"urlPattern": "*"}]})

    async def reset(self) -> None:
        """Discard the page (and any filled answers); keep only cookies."""
        async with self._mutex:
            await self._reset()

    async def _reset(self) -> None:
        if self._context is not None:
            cookies = await self._context.cookies()
            old = self._context
            # Unload handlers can send keepalive requests that outlive routing: cut the network first.
            await old.set_offline(True)
            await old.close()
            await self._new_context(cookies)

    async def close(self) -> None:
        if self._browser is not None:
            if self._context is not None and self.locked:
                try:
                    await self._context.set_offline(True)
                except PlaywrightError:
                    pass
            await self._browser.close()
            await self._pw.stop()
        self._pw = self._browser = self._context = self._page = None

    # ---- network policy ----

    def _is_own_api(self, url: str) -> bool:
        parts = urlsplit(url)
        return parts.port in self.own_ports and parts.path.startswith("/api")

    def _note_blocked(self, what: str) -> None:
        self.blocked = [*self.blocked, what][-50:]
        log.info("blocked %s", what)

    async def _refusal(self, url: str, method: str) -> bool:
        if url.startswith(("data:", "blob:")):
            return False
        if self.locked and method not in SAFE_METHODS:
            return True
        return self._is_own_api(url) or bool(await url_problem(url, self.settings.interact_hosts))

    async def _route(self, route) -> None:
        request = route.request
        if await self._refusal(request.url, request.method):
            self._note_blocked(f"{request.method} {request.url}")
            return await route.abort("blockedbyclient")
        await route.continue_()

    def _web_socket(self, ws) -> None:
        if self._is_own_api(ws.url):
            return
        server = ws.connect_to_server()

        def to_server(message):
            if self.locked:
                self._note_blocked(f"WS {ws.url}")
            else:
                server.send(message)

        ws.on_message(to_server)
        server.on_message(ws.send)

    async def _lock(self) -> None:
        self.locked = True
        await self._context.add_init_script(guard.LOCK_JS)
        for page in self._context.pages:
            for frame in page.frames:
                try:
                    await frame.evaluate(guard.LOCK_JS)
                except PlaywrightError:
                    pass  # detached frame

    # ---- navigation ----

    async def open(self, url: str) -> dict[str, Any]:
        url = url.strip()
        if "://" not in url:
            url = "https://" + url
        problem = await url_problem(url, self.settings.interact_hosts)
        if problem or self._is_own_api(url):
            raise BrowserError(problem or "لا يمكن فتح واجهة التطبيق نفسه")
        async with self._mutex:
            if self.locked:
                await self._reset()
            page = await self._ensure()
            try:
                await page.goto(url, wait_until="domcontentloaded", timeout=30_000)
            except PlaywrightError as exc:
                raise BrowserError(f"تعذّر فتح الصفحة: {exc.message.splitlines()[0]}") from exc
            await self._check_landing()
            return await self._snapshot()

    async def navigate(self, action: str) -> dict[str, Any]:
        async with self._mutex:
            page = self._require_page()
            steps = {"back": page.go_back, "forward": page.go_forward, "reload": page.reload}
            if action not in steps:
                raise BrowserError("إجراء تنقل غير معروف")
            try:
                await steps[action](wait_until="domcontentloaded", timeout=30_000)
            except PlaywrightError as exc:
                raise BrowserError(f"تعذّر التنقل: {exc.message.splitlines()[0]}") from exc
            await self._check_landing()
            return await self._snapshot()

    async def _check_landing(self) -> None:
        """Belt and braces: re-check where we ended up after redirects."""
        url = self._page.url
        if url.startswith("about:"):
            return
        if self._is_own_api(url) or await url_problem(url, self.settings.interact_hosts):
            await self._page.close()
            raise BrowserError("حوّلت الصفحة إلى عنوان غير مسموح")

    def _require_page(self):
        if self._page is None or self._page.is_closed():
            raise BrowserError("افتح صفحة أولًا")
        return self._page

    # ---- reading ----

    async def _settle(self, page) -> None:
        try:
            await page.wait_for_load_state("networkidle", timeout=5_000)
        except PlaywrightError:
            pass
        try:
            await page.evaluate("""() => new Promise(done => {
              let quiet = setTimeout(end, 500); const max = setTimeout(end, 4000);
              const mo = new MutationObserver(() => { clearTimeout(quiet); quiet = setTimeout(end, 500); });
              mo.observe(document, {subtree: true, childList: true, characterData: true});
              function end() { mo.disconnect(); clearTimeout(quiet); clearTimeout(max); done(); }
            })""")
        except PlaywrightError:
            pass  # navigated while waiting

    async def snapshot(self) -> dict[str, Any]:
        async with self._mutex:
            self._require_page()
            return await self._snapshot()

    async def _snapshot(self) -> dict[str, Any]:
        page = self._page
        await self._settle(page)
        try:  # scroll through once so lazy content loads
            await page.evaluate("""async () => {
              for (let y = 0, i = 0; y < document.body.scrollHeight && i < 12; y += innerHeight, i++) {
                scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
              scrollTo(0, 0); }""")
        except PlaywrightError:
            pass
        await self._settle(page)
        self._refs, elements, texts, count = {}, [], [], 0
        for frame in page.frames:
            try:
                texts.append(await frame.evaluate("() => document.body ? document.body.innerText : ''"))
                for ref in await frame.evaluate(extract.TAG_JS, count):
                    count += 1
                    locator = frame.locator(f'[data-fahad-ref="{ref}"]')
                    info = await locator.evaluate(extract.DESCRIBE_JS, timeout=2_000)
                    self._refs[ref] = (frame, locator)
                    elements.append({"ref": ref, **info, "blocked_reason": guard.blocked_reason(info)})
            except PlaywrightError:
                continue  # frame detached or navigating
        png = await page.screenshot(full_page=True, timeout=30_000, animations="disabled")
        images, truncated = extract.tiles(png)
        text = "\n".join(t for t in texts if t.strip())
        return {
            "url": page.url, "title": await page.title(), "text": text[: extract.MAX_TEXT],
            "truncated": truncated or len(text) > extract.MAX_TEXT, "elements": elements,
            "images": images, "locked": self.locked, "blocked_requests": self.blocked,
            "interaction_allowed": host_of(page.url) in self.settings.interact_hosts,
        }

    async def screenshot(self) -> str:
        page = self._require_page()
        return base64.standard_b64encode(await page.screenshot()).decode()

    # ---- interaction ----

    async def act(self, ref: str, action: str, value: str = "", expect_label: str = "") -> dict[str, Any]:
        async with self._mutex:
            page = self._require_page()
            if ref not in self._refs:
                raise BrowserError("العنصر غير معروف؛ أعد قراءة الصفحة")
            frame, locator = self._refs[ref]
            for url in (page.url, frame.url if frame.url.startswith("http") else page.url):
                if host_of(url) not in self.settings.interact_hosts:
                    raise BrowserError(
                        f"التفاعل مسموح في بيئات التدريب فقط. أضف {host_of(url)} إلى FAHAD_INTERACT_HOSTS إن كان بيئة تجريبية")
            try:
                info = await locator.evaluate(extract.DESCRIBE_JS, timeout=3_000)  # describe it as it is *now*
            except PlaywrightError as exc:
                raise BrowserError("اختفى العنصر؛ أعد قراءة الصفحة") from exc
            reason = guard.blocked_reason(info)
            if reason:
                raise BrowserError(f"مرفوض: {reason}. الإرسال والاعتماد تقوم بهما بنفسك.")
            if info["disabled"]:
                raise BrowserError("العنصر معطّل")
            if expect_label and info["role"] in ("radio", "checkbox"):
                want, got = normalize(expect_label), normalize(info["label"])
                if got and want not in got and got not in want:
                    raise BrowserError(f"نص العنصر «{info['label']}» لا يطابق الخيار «{expect_label}»")
            await self._lock()
            try:
                if action == "check" and info["tag"] == "input" and info["role"] in ("radio", "checkbox"):
                    if not info["checked"]:
                        await locator.evaluate("el => el.click()", timeout=5_000)
                elif action == "select" and info["tag"] == "select":
                    await locator.select_option(label=value, timeout=5_000)
                elif action == "fill" and info["role"] == "text":
                    await locator.fill(value, timeout=5_000)
                elif action in ("click", "check") and info["role"] not in ("text", "select"):
                    await locator.click(timeout=5_000, no_wait_after=True)
                else:
                    raise BrowserError("الإجراء لا يناسب هذا العنصر")
            except PlaywrightError as exc:
                raise BrowserError(f"تعذّر تنفيذ الإجراء: {exc.message.splitlines()[0]}") from exc
            await self._settle(self._page)
            await self._check_landing()
            return {"ok": True, "ref": ref, "action": action, "label": info["label"], "locked": self.locked,
                    "blocked_requests": self.blocked}

    async def apply(self, results: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Fill in trusted answers on a training page. Never submits."""
        report = []
        for item in results:
            q = item["question"]
            entry = {"number": q.get("number", ""), "applied": [], "skipped": []}
            report.append(entry)
            if item.get("status") not in ("verified", "adjudicated"):
                entry["skipped"].append("الإجابة غير موثوقة بما يكفي؛ راجعها بنفسك")
                continue
            try:
                if item["selected_options"] and q.get("option_refs"):
                    for number in item["selected_options"]:
                        ref = q["option_refs"][number - 1]
                        option = q["options"][number - 1]
                        await self.act(ref, "check", expect_label=option)
                        entry["applied"].append(option)
                elif q.get("input_ref"):
                    ref = q["input_ref"]
                    is_select = ref in self._refs and (await self._refs[ref][1].evaluate(extract.DESCRIBE_JS))["tag"] == "select"
                    if is_select and item["selected_options"]:
                        value = q["options"][item["selected_options"][0] - 1]
                    else:
                        value = item["answer"]
                    await self.act(ref, "select" if is_select else "fill", value)
                    entry["applied"].append(value)
                else:
                    entry["skipped"].append("لم يُحدَّد عنصر الإجابة في الصفحة")
            except (BrowserError, IndexError, PlaywrightError) as exc:
                entry["skipped"].append(str(exc))
        return report
