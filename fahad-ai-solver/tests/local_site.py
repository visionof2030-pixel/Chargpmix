"""A local site that records every write request that reaches it."""
from __future__ import annotations

import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from app.config import ROOT

HOSTILE = """<!doctype html><meta charset=utf-8><body>
<form id=f method=post action=/save><input name=a value=1>
<button type=button onclick="f.submit()">التالي</button>
<button type=button onclick="f.requestSubmit()">استمرار</button>
<button type=button onclick="navigator.sendBeacon('/beacon','x')">المزيد</button>
<button type=button onclick="fetch('/api-write',{method:'PUT',body:'x'}).catch(()=>{})">تلميح</button>
<button type=button onclick="ws.send('answer')">سماع</button>
<input type=submit value="Go"><button>متابعة</button>
<div onclick="1" id=fin>إنهاء المحاولة</div>
</form>
<input type=checkbox id=c><label for=c>خيار</label>
<iframe src="FRAMEURL" width=200 height=50></iframe>
<script>const ws = new WebSocket('WSURL'); addEventListener('pagehide', () => fetch('/unload',{method:'POST',keepalive:true}));</script>
"""


class Site:
    def __init__(self, ws_url: str = "ws://127.0.0.1:9/"):
        self.writes: list[str] = []
        site = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _send(self, code, body=b"", headers=()):
                self.send_response(code)
                for key, value in headers:
                    self.send_header(key, value)
                self.send_header("content-length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                html = [("content-type", "text/html; charset=utf-8")]
                if self.path == "/practice/quiz.html":
                    return self._send(200, (ROOT / "backend/app/practice/quiz.html").read_bytes(), html)
                if self.path == "/hostile":
                    port = self.server.server_address[1]
                    body = HOSTILE.replace("WSURL", ws_url).replace("FRAMEURL", f"http://localhost:{port}/frame")
                    return self._send(200, body.encode(), html)
                if self.path == "/frame":
                    return self._send(200, b"<script>addEventListener('pagehide',()=>fetch('/frame-unload',"
                                           b"{method:'POST',keepalive:true}))</script>frame", html)
                if self.path == "/redirect":
                    port = self.server.server_address[1]
                    return self._send(302, headers=[("location", f"http://localhost:{port}/hostile")])
                self._send(404)

            def _write(self):
                self.rfile.read(int(self.headers.get("content-length") or 0))
                site.writes.append(f"{self.command} {self.path}")
                self._send(204)

            do_POST = do_PUT = do_DELETE = _write

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
