"""Read a page the way a person would: visible text, controls, and screenshots."""
from __future__ import annotations

import base64
import io

from PIL import Image

TILE_HEIGHT = 1400
MAX_TILES = 6
MAX_TEXT = 60_000

# Describes one element. Shared by the snapshot and the just-before-click re-check.
DESCRIBE_JS = r"""
el => {
  const clean = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const tag = el.tagName.toLowerCase();
  const type = tag === 'button' ? el.type : (el.getAttribute('type') || (tag === 'input' ? 'text' : '')).toLowerCase();
  let role = el.getAttribute('role') || '';
  if (tag === 'input' && ['radio', 'checkbox'].includes(type)) role = type;
  else if (tag === 'select') role = 'select';
  else if (tag === 'textarea' || (tag === 'input' && ['text', 'number', 'search', 'email', 'tel', 'url', ''].includes(type))) role = 'text';
  else if (tag === 'button' || (tag === 'input' && ['button', 'submit', 'reset', 'image'].includes(type))) role = role || 'button';
  else if (tag === 'a') role = role || 'link';
  const labelled = (el.getAttribute('aria-labelledby') || '').split(/\s+/)
    .map(id => id && el.ownerDocument.getElementById(id)?.innerText).filter(Boolean).join(' ');
  let label = el.getAttribute('aria-label') || labelled || (el.labels && [...el.labels].map(l => l.innerText).join(' '))
    || el.innerText || (['button', 'submit', 'reset'].includes(type) ? el.value : '') || el.getAttribute('alt')
    || el.getAttribute('placeholder') || el.getAttribute('title') || '';
  const hint = [el.getAttribute('title'), el.getAttribute('value'), el.querySelector('img')?.alt,
                role === 'text' ? '' : el.getAttribute('id'), el.getAttribute('name')].filter(Boolean).join(' ');
  return {tag, type, role: role || 'clickable', label: clean(label), hint: clean(hint.replace(/[_-]+/g, ' ')),
          name: el.getAttribute('name') || '', in_form: !!el.form, checked: !!el.checked,
          disabled: !!el.disabled, value: role === 'text' || role === 'select' ? clean(el.value) : '',
          options: tag === 'select' ? [...el.options].map(o => clean(o.text)) : []};
}
"""

TAG_JS = r"""
start => {
  const selector = 'input:not([type=hidden]), textarea, select, button, a[href], [role=button], [role=radio],'
    + ' [role=checkbox], [role=option], [role=tab], [onclick]';
  const shown = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  document.querySelectorAll('[data-fahad-ref]').forEach(el => el.removeAttribute('data-fahad-ref'));
  let n = start; const refs = [];
  for (const el of document.querySelectorAll(selector)) {
    // styled radios are often invisible while their label is what the user sees
    if (!shown(el) && !(el.labels && [...el.labels].some(shown))) continue;
    if (refs.length >= 300) break;
    el.setAttribute('data-fahad-ref', 'e' + (++n)); refs.push('e' + n);
  }
  return refs;
}
"""


def tiles(png: bytes) -> tuple[list[str], bool]:
    """Split a tall screenshot so that small text stays readable. Returns (base64 PNGs, truncated)."""
    image = Image.open(io.BytesIO(png))
    out = []
    for top in range(0, image.height, TILE_HEIGHT):
        if len(out) == MAX_TILES:
            return out, True
        buffer = io.BytesIO()
        image.crop((0, top, image.width, min(top + TILE_HEIGHT, image.height))).save(buffer, "PNG")
        out.append(base64.standard_b64encode(buffer.getvalue()).decode())
    return out, False


def page_listing(snapshot: dict) -> str:
    """Text form of a snapshot, for the model."""
    lines = [f"عنوان الصفحة: {snapshot['title']}", "نص الصفحة:", snapshot["text"], "", "عناصر الصفحة:"]
    for el in snapshot["elements"]:
        line = f"[{el['ref']}] {el['role']} «{el['label']}»"
        if el["name"]:
            line += f" name={el['name']}"
        if el["options"]:
            line += f" خيارات القائمة={el['options']}"
        lines.append(line)
    return "\n".join(lines)
