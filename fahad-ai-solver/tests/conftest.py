import os

import pytest

from app.config import Settings
from app.db import Database

CHROMIUM = os.getenv("FAHAD_CHROMIUM_PATH") or None


@pytest.fixture
def settings(tmp_path):
    return Settings(data_dir=tmp_path, chromium_path=CHROMIUM)


@pytest.fixture
def db(settings):
    return Database(settings.db_path)
