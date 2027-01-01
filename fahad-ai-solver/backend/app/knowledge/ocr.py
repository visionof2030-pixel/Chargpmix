"""Tesseract OCR wrapper. OCR is optional: callers must check available()."""
from __future__ import annotations

from PIL import Image


def available(langs: str = "ara+eng") -> bool:
    try:
        import pytesseract

        installed = set(pytesseract.get_languages(config=""))
    except Exception:
        return False
    return all(lang in installed for lang in langs.split("+"))


def image_to_text(image: Image.Image, langs: str = "ara+eng") -> str:
    import pytesseract

    return pytesseract.image_to_string(image.convert("L"), lang=langs, timeout=120)
