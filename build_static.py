"""Builds the Netlify-ready static copy into ../site (publish that folder).

python build_static.py      Single source of truth: menu, prices and texts come from app.py.
Orders and tracking run in the visitor's browser (localStorage).
"""
import json
import shutil
from pathlib import Path

import app as shop

HERE = Path(__file__).parent
OUT = HERE.parent / "site"

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(HERE / "static", OUT / "static")

data = {
    "menu": shop.MENU, "extras": shop.EXTRAS, "maxQty": shop.MAX_QTY, "fee": shop.DELIVERY_FEE,
    "slots": shop.SLOTS, "payments": shop.PAYMENTS,
    "stages": [{"at": at, "title": t, "detail": d} for at, t, d in shop.STAGES[:-1]],
    "lastAt": shop.STAGES[-1][0],
    "last": {k: {"title": t, "detail": d} for k, (t, d) in shop.LAST.items()},
}
(OUT / "static" / "data.js").write_text("const DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

menu_js = (HERE / "static" / "menu.js").read_text(encoding="utf-8")
old = 'const { menu, extras, maxQty } = await (await fetch("/api/menu")).json();'
assert old in menu_js
(OUT / "static" / "menu.js").write_text(menu_js.replace(old, "const { menu, extras, maxQty } = DATA;"), encoding="utf-8")
shutil.copy(HERE / "static_site" / "checkout.js", OUT / "static" / "checkout.js")
shutil.copy(HERE / "static_site" / "track.js", OUT / "static" / "track.js")
(OUT / "static" / "track.js").write_text((HERE / "static_site" / "track.js").read_text(encoding="utf-8"), encoding="utf-8")

DATA_TAG = '<script src="/static/data.js"></script>\n'
client = shop.app.test_client()
for route, name in (("/", "index.html"), ("/checkout", "checkout.html")):
    html = client.get(route).get_data(as_text=True)
    html = html.replace('<script src="/static/cart.js">', DATA_TAG + '<script src="/static/cart.js">', 1)
    html = html.replace('href="/checkout"', 'href="/checkout"')
    (OUT / name).write_text(html, encoding="utf-8")

with shop.app.test_request_context():
    html = shop.render_template("track_static.html")
(OUT / "pedido.html").write_text(html, encoding="utf-8")

(OUT / "_redirects").write_text("/checkout /checkout.html 200\n/pedido /pedido.html 200\n", encoding="utf-8")
(OUT / "_headers").write_text("/*\n  Cache-Control: public, max-age=0, must-revalidate\n", encoding="utf-8")
print("built", OUT, sorted(p.name for p in OUT.iterdir()))
