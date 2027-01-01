import os

import uvicorn

from .config import Settings, load_dotenv
from .main import create_app

load_dotenv()
uvicorn.run(create_app(Settings()), host=os.getenv("FAHAD_BIND", "127.0.0.1"), port=int(os.getenv("FAHAD_PORT", "8000")))
