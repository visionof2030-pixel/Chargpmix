"""Rules that keep the agent from submitting or finalising anything."""
from __future__ import annotations

import re

from ..textnorm import normalize

# Whole words/phrases (after Arabic normalisation) that mark a control as submitting or finalising.
_SUBMIT_WORDS = [normalize(w) for w in (
    "إرسال", "أرسل", "ارسل", "تسليم", "سلم", "سلّم", "إنهاء", "أنهِ", "انهي", "اعتماد", "اعتمد", "تأكيد", "أكد",
    "حفظ", "احفظ", "رفع", "تقديم", "قدم", "إتمام",
    "submit", "finish", "send", "turn in", "hand in", "confirm", "complete", "save", "grade", "done", "upload")]
_SUBMIT_RE = re.compile(
    r"(?<!\w)(?:و|ال|وال)?(?:" + "|".join(re.escape(w) for w in _SUBMIT_WORDS) + r")(?:ها|ه)?(?!\w)")

ANSWER_ROLES = {"radio", "checkbox", "option", "text", "select"}


def blocked_reason(el: dict) -> str | None:
    """el: descriptor from extract.py. Returns the reason the control must not be activated."""
    tag, kind = el["tag"], el["type"]
    if tag == "input" and kind in ("submit", "image"):
        return "زر إرسال نموذج"
    if tag == "button" and kind == "submit" and el["in_form"]:
        return "زر إرسال نموذج"
    if kind == "file" or kind == "password":
        return "حقول الملفات وكلمات المرور يملؤها المستخدم بنفسه"
    if el["role"] in ANSWER_ROLES:  # an answer option may legitimately say «إرسال»
        return None
    label = normalize(" ".join([el["label"], el.get("hint", "")]))
    match = _SUBMIT_RE.search(label)
    if match:
        return f"يبدو زر إرسال أو اعتماد («{match.group(0)}»)"
    return None


# Installed in every document before any page script, so its listeners run first. Dormant until locked.
EARLY_JS = """
(() => {
  for (const name of ['pagehide', 'unload', 'beforeunload', 'visibilitychange'])
    addEventListener(name, e => { if (window.__fahadLocked) e.stopImmediatePropagation(); }, true);
})();
"""

# Run in every document once the session is locked.
LOCK_JS = """
(() => {
  if (window.__fahadLocked) return;
  window.__fahadLocked = true;
  addEventListener('submit', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const no = function () {};
  HTMLFormElement.prototype.submit = no;
  HTMLFormElement.prototype.requestSubmit = no;
  navigator.sendBeacon = () => false;
})();
"""
