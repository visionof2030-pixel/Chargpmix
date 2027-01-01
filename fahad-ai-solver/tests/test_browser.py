import asyncio

import pytest
from websockets.asyncio.server import serve

from app.browser.agent import BrowserAgent, BrowserError
from app.browser.extract import page_listing
from app.browser.guard import blocked_reason
from local_site import Site


def el(label, role="button", tag="button", type="button", in_form=False):
    return {"tag": tag, "type": type, "role": role, "label": label, "hint": "", "in_form": in_form}


@pytest.mark.parametrize("label", ["إرسال", "أرسل الإجابات", "تسليم الاختبار", "إنهاء المحاولة", "اعتماد",
                                   "حفظ", "Submit", "Finish attempt", "Turn in", "الإرسال", "وإرسالها"])
def test_submit_labels_are_blocked(label):
    assert blocked_reason(el(label))


@pytest.mark.parametrize("label", ["التالي", "السابق", "عرض تلميح", "Next", "مسلم", "سلمان", "Sender info"])
def test_ordinary_labels_are_allowed(label):
    assert blocked_reason(el(label)) is None


def test_answer_option_may_mention_sending():
    assert blocked_reason(el("إرسال البيانات", role="radio", tag="input", type="radio")) is None


def with_agent(settings, scenario, ws_url="ws://127.0.0.1:9/"):
    async def main():
        site = Site(ws_url)
        agent = BrowserAgent(settings)
        try:
            await scenario(agent, site)
        finally:
            await agent.close()
            site.close()

    asyncio.run(main())


def by_label(snapshot, label, role=None):
    return next(e for e in snapshot["elements"] if label in e["label"] and (role is None or e["role"] == role))


def test_reads_dynamic_table_chart_and_controls(settings):
    async def scenario(agent, site):
        snap = await agent.open(site.url + "/practice/quiz.html")
        assert "past tense" in snap["text"]  # injected after 700 ms
        assert "180" in snap["text"] and snap["images"] and snap["interaction_allowed"]
        assert by_label(snap, "42", "radio")["name"] == "q1"
        assert by_label(snap, "تسليم")["blocked_reason"]
        assert "رياضيات" in page_listing(snap)

    with_agent(settings, scenario)


def test_answers_without_submitting_or_autosaving(settings):
    async def scenario(agent, site):
        snap = await agent.open(site.url + "/practice/quiz.html")
        await agent.act(by_label(snap, "42", "radio")["ref"], "check")
        await agent.act(next(e for e in snap["elements"] if e["name"] == "q3")["ref"], "fill", "300")
        await agent.act(next(e for e in snap["elements"] if e["name"] == "q4")["ref"], "select", "رياضيات")
        with pytest.raises(BrowserError, match="مرفوض"):
            await agent.act(by_label(snap, "تسليم")["ref"], "click")
        await asyncio.sleep(0.5)
        assert site.writes == [] and agent.locked
        assert any("autosave" in b for b in agent.blocked)
        after = await agent.snapshot()
        assert by_label(after, "42", "radio")["checked"]

    with_agent(settings, scenario)


def test_write_lock_against_hostile_page(settings):
    received = []

    async def main():
        async def handler(ws):
            async for message in ws:
                received.append(message)

        async with serve(handler, "127.0.0.1", 0) as server:
            site = Site(f"ws://127.0.0.1:{server.sockets[0].getsockname()[1]}/")
            agent = BrowserAgent(settings)
            try:
                snap = await agent.open(site.url + "/hostile")
                for label in ("Go", "متابعة", "إنهاء"):
                    with pytest.raises(BrowserError):
                        await agent.act(by_label(snap, label)["ref"], "click")
                for label in ("التالي", "استمرار", "المزيد", "تلميح", "سماع"):
                    await agent.act(by_label(snap, label)["ref"], "click")
                await asyncio.sleep(0.5)
                await agent.navigate("reload")
                snap = await agent.snapshot()
                await agent.act(by_label(snap, "خيار", "checkbox")["ref"], "check")
                await agent.open(site.url + "/practice/quiz.html")  # leaving a locked page
                await agent.open(site.url + "/hostile")
                snap = await agent.snapshot()
                await agent.act(by_label(snap, "خيار", "checkbox")["ref"], "check")
                await agent.reset()  # unload handlers must not get a write out either
                await asyncio.sleep(0.5)
                assert site.writes == [] and received == []
            finally:
                await agent.close()
                site.close()

    asyncio.run(main())


def test_interaction_only_on_allowed_hosts(settings):
    async def scenario(agent, site):
        snap = await agent.open(site.url + "/hostile")
        settings.interact_hosts = ["training.example"]
        with pytest.raises(BrowserError, match="بيئات التدريب"):
            await agent.act(by_label(snap, "التالي")["ref"], "click")
        assert not agent.locked

    with_agent(settings, scenario)


def test_url_guard_and_redirect(settings):
    settings.interact_hosts = ["127.0.0.1"]

    async def scenario(agent, site):
        for url in ("file:///etc/passwd", "http://169.254.169.254/latest/", "http://10.0.0.1/"):
            with pytest.raises(BrowserError):
                await agent.open(url)
        with pytest.raises(BrowserError, match="حوّلت|تعذّر"):
            await agent.open(site.url + "/redirect")
        agent.own_ports.add(int(site.url.rsplit(":", 1)[1]))
        with pytest.raises(BrowserError):
            await agent.open(site.url + "/api/history")

    with_agent(settings, scenario)
