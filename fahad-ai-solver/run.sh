#!/usr/bin/env bash
# First run installs everything; later runs just start the server.
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
if ! .venv/bin/python -c "import anthropic, fastapi, playwright, pypdfium2, pytesseract" 2>/dev/null; then
  .venv/bin/pip install -r requirements.txt
  [ -n "${FAHAD_CHROMIUM_PATH:-}" ] || .venv/bin/playwright install chromium
fi
[ -f frontend/dist/index.html ] || (cd frontend && npm ci && npm run build)
[ -f .env ] || cp .env.example .env
cd backend && exec ../.venv/bin/python -m app
