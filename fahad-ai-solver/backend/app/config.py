"""Settings, read from FAHAD_* environment variables (and an optional .env file)."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def load_dotenv(path: Path = ROOT / ".env") -> None:
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, _, value = line.partition("=")
            value = value.strip().strip('"').strip("'")
            if value:  # an empty line in .env must not shadow other credentials
                os.environ.setdefault(key.strip(), value)


def _list(name: str, default: str) -> list[str]:
    return [x.strip().lower() for x in os.getenv(name, default).split(",") if x.strip()]


def _bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    return default if value is None else value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass
class Settings:
    data_dir: Path = field(default_factory=lambda: Path(os.getenv("FAHAD_DATA_DIR", ROOT / "data")))
    model: str = field(default_factory=lambda: os.getenv("FAHAD_MODEL", "claude-opus-5-6"))
    effort: str = field(default_factory=lambda: os.getenv("FAHAD_EFFORT", "medium"))
    max_tokens: int = field(default_factory=lambda: int(os.getenv("FAHAD_MAX_TOKENS", "32000")))
    max_questions: int = field(default_factory=lambda: int(os.getenv("FAHAD_MAX_QUESTIONS", "20")))
    concurrency: int = field(default_factory=lambda: int(os.getenv("FAHAD_CONCURRENCY", "3")))
    interact_hosts: list[str] = field(default_factory=lambda: _list("FAHAD_INTERACT_HOSTS", "127.0.0.1,localhost"))
    headless: bool = field(default_factory=lambda: _bool("FAHAD_HEADLESS", True))
    chromium_path: str | None = field(default_factory=lambda: os.getenv("FAHAD_CHROMIUM_PATH") or None)
    ocr_langs: str = field(default_factory=lambda: os.getenv("FAHAD_OCR_LANGS", "ara+eng"))
    max_upload_mb: int = field(default_factory=lambda: int(os.getenv("FAHAD_MAX_UPLOAD_MB", "50")))
    allowed_api_hosts: list[str] = field(default_factory=lambda: _list("FAHAD_API_HOSTS", "127.0.0.1,localhost"))

    @property
    def db_path(self) -> Path:
        return self.data_dir / "fahad.db"
