"""重新產生 README 用到的畫面：uv run python tools/screenshots.py"""

import functools
import http.server
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs/screenshots"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


OUT.mkdir(parents=True, exist_ok=True)
server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))
)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

with sync_playwright() as p:
    b = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    g = b.new_page(viewport={"width": 1440, "height": 1060})
    g.goto(f"{base}/examples/dashboard.html")
    g.wait_for_timeout(2500)
    g.screenshot(path=OUT / "dashboard.png")
    g.set_viewport_size({"width": 1440, "height": 1060})
    g.goto(f"{base}/")
    g.wait_for_timeout(3500)
    # 分類旁邊的數量會變，截圖不留
    g.add_style_tag(content="#rail,#mode span,#kinds span{display:none!important}")
    g.screenshot(path=OUT / "home.png")
    g.goto(f"{base}/#looks/switch")
    g.wait_for_selector(".lk")
    g.wait_for_timeout(1200)
    g.add_style_tag(content="#top,#rail{display:none!important}")
    g.locator(".lg").screenshot(path=OUT / "looks.png")
    b.close()
server.shutdown()
