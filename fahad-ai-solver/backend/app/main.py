"""FastAPI application (local, single user)."""
from __future__ import annotations

import asyncio
import base64
import binascii
from contextlib import asynccontextmanager
from typing import Any, Literal

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .browser.agent import BrowserAgent, BrowserError
from .browser.extract import page_listing
from .config import ROOT, Settings
from .db import Database
from .knowledge import ocr
from .knowledge.store import KnowledgeStore
from .llm import ClaudeClient, LLMError
from .solver.engine import LLM, SolverEngine, image_block

CLIENT_HEADER = "x-fahad-client"
MAX_IMAGE_B64 = 5 * 1024 * 1024
PRACTICE = ROOT / "backend" / "app" / "practice"
DIST = ROOT / "frontend" / "dist"


class Image(BaseModel):
    media_type: Literal["image/png", "image/jpeg", "image/webp", "image/gif"]
    data: str = Field(max_length=MAX_IMAGE_B64)


class SolveRequest(BaseModel):
    text: str = Field(default="", max_length=60_000)
    images: list[Image] = Field(default_factory=list, max_length=8)
    course: str = Field(default="", max_length=100)
    verify: bool = True


class OpenRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2000)


class NavigateRequest(BaseModel):
    action: Literal["back", "forward", "reload"]


class ActRequest(BaseModel):
    ref: str = Field(max_length=20)
    action: Literal["click", "check", "fill", "select"]
    value: str = Field(default="", max_length=5000)


class PageSolveRequest(BaseModel):
    course: str = Field(default="", max_length=100)
    verify: bool = True


def create_app(settings: Settings | None = None, llm: LLM | None = None) -> FastAPI:
    settings = settings or Settings()
    db = Database(settings.db_path)
    knowledge = KnowledgeStore(db, settings.ocr_langs)
    engine = SolverEngine(settings, llm or ClaudeClient(settings, db), knowledge, db)
    agent = BrowserAgent(settings)
    last_page: dict[str, Any] = {}

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        yield
        await agent.close()

    app = FastAPI(title="Fahad AI Solver", lifespan=lifespan)
    app.state.agent = agent

    @app.middleware("http")
    async def local_only(request: Request, call_next):
        # Host check stops DNS rebinding; the custom header stops other web pages calling the API.
        host = request.url.hostname or ""
        if host.lower() not in settings.allowed_api_hosts:
            return JSONResponse({"detail": "Host غير مسموح"}, 400)
        agent.own_ports.add(request.url.port or 80)
        if request.url.path.startswith("/api") and CLIENT_HEADER not in request.headers:
            return JSONResponse({"detail": "ترويسة X-Fahad-Client مطلوبة"}, 403)
        limit = (settings.max_upload_mb + 1) * 1024 * 1024
        if int(request.headers.get("content-length") or 0) > limit:
            return JSONResponse({"detail": "الطلب أكبر من المسموح"}, 413)
        return await call_next(request)

    @app.exception_handler(BrowserError)
    async def browser_error(_: Request, exc: BrowserError):
        return JSONResponse({"detail": str(exc)}, 400)

    @app.exception_handler(LLMError)
    async def llm_error(_: Request, exc: LLMError):
        return JSONResponse({"detail": str(exc)}, 502)

    @app.get("/api/health")
    async def health():
        return {"ok": True, "model": settings.model, "ocr": await asyncio.to_thread(ocr.available, settings.ocr_langs),
                "interact_hosts": settings.interact_hosts}

    # ---- solving ----

    def blocks(images: list[Image]) -> list[dict]:
        out = []
        for image in images:
            try:
                base64.b64decode(image.data, validate=True)
            except (binascii.Error, ValueError):
                raise HTTPException(422, "صورة غير صالحة")
            out.append(image_block(image.data, image.media_type))
        return out

    @app.post("/api/solve")
    async def solve(body: SolveRequest):
        if not body.text.strip() and not body.images:
            raise HTTPException(422, "أدخل نص السؤال أو صورة")
        return await engine.solve(body.text, blocks(body.images), body.course, body.verify,
                                  source="image" if body.images else "text")

    @app.get("/api/history")
    def history():
        return db.history()

    @app.get("/api/usage")
    def usage():
        return db.usage_summary()

    # ---- knowledge ----

    @app.post("/api/documents")
    async def add_document(file: UploadFile = File(...), course: str = Form(""), force_ocr: bool = Form(False)):
        data = await file.read(settings.max_upload_mb * 1024 * 1024 + 1)
        if len(data) > settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(413, "الملف أكبر من المسموح")
        try:
            return await asyncio.to_thread(knowledge.add, file.filename or "ملف", data, course[:100], force_ocr)
        except ValueError as exc:
            raise HTTPException(400, str(exc))

    @app.get("/api/documents")
    def documents():
        return knowledge.list()

    @app.delete("/api/documents/{doc_id}", status_code=204)
    def delete_document(doc_id: int):
        if not knowledge.delete(doc_id):
            raise HTTPException(404, "غير موجود")
        return Response(status_code=204)

    @app.get("/api/search")
    def search(q: str, course: str = ""):
        return knowledge.search(q[:2000], course)

    # ---- browser ----

    @app.post("/api/browser/open")
    async def browser_open(body: OpenRequest):
        return await agent.open(body.url)

    @app.post("/api/browser/navigate")
    async def browser_navigate(body: NavigateRequest):
        return await agent.navigate(body.action)

    @app.get("/api/browser/snapshot")
    async def browser_snapshot():
        return await agent.snapshot()

    @app.post("/api/browser/act")
    async def browser_act(body: ActRequest):
        return await agent.act(body.ref, body.action, body.value)

    @app.post("/api/browser/solve")
    async def browser_solve(body: PageSolveRequest):
        snap = await agent.snapshot()
        out = await engine.solve(page_listing(snap), [image_block(i) for i in snap["images"]],
                                 body.course, body.verify, source=snap["url"])
        last_page.clear()
        last_page.update(url=snap["url"], results=out["results"])
        if snap["truncated"]:
            out["warnings"].append("الصفحة طويلة جدًا وقُرئ جزء منها فقط")
        return {**out, "url": snap["url"], "title": snap["title"], "interaction_allowed": snap["interaction_allowed"]}

    @app.post("/api/browser/apply")
    async def browser_apply():
        """Fill the answers from the last page solve. Uses server-held results, never client-supplied ones."""
        if not last_page:
            raise HTTPException(400, "حل أسئلة الصفحة أولًا")
        snap = await agent.snapshot()  # refs are re-tagged in the same document order
        if snap["url"] != last_page["url"]:
            raise HTTPException(409, "تغيّرت الصفحة منذ الحل؛ أعد الحل")
        report = await agent.apply(last_page["results"])
        return {"report": report, "snapshot": await agent.snapshot(),
                "note": "لم يُرسل أي شيء. راجع الإجابات وأرسلها بنفسك."}

    @app.post("/api/browser/reset")
    async def browser_reset():
        await agent.reset()
        last_page.clear()
        return {"ok": True}

    # ---- practice page (training target for the agent) and the built UI ----

    @app.get("/practice/quiz.html")
    def practice():
        return FileResponse(PRACTICE / "quiz.html")

    @app.post("/practice/autosave", status_code=204)
    @app.post("/practice/submit", status_code=204)
    def practice_sink():
        return Response(status_code=204)

    if DIST.is_dir():
        app.mount("/", StaticFiles(directory=DIST, html=True), name="ui")
    return app
