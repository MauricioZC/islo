"""Local preview of ../site that mimics Netlify's _redirects. python serve_site.py -> http://127.0.0.1:5002"""
import http.server
import os
from pathlib import Path

ROOT = Path(__file__).parent.parent / "site"
PRETTY = {"/checkout": "/checkout.html", "/pedido": "/pedido.html"}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def translate_path(self, path):
        base, _, query = path.partition("?")
        return super().translate_path(PRETTY.get(base, base))


http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", 5002))), Handler).serve_forever()
