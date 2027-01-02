"""從 brand/ 的原始檔產生圖片：uv run python tools/brand.py"""

import functools
import http.server
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))
)
threading.Thread(target=server.serve_forever, daemon=True).start()
icon = (BRAND / "icon.svg").read_text(encoding="utf-8")

with sync_playwright() as p:
    b = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    # 手機主畫面會自己切圓角，那一張的底要鋪滿
    for size, svg in ((512, icon), (180, icon.replace('rx="116"', ""))):
        g = b.new_page(viewport={"width": size, "height": size})
        g.set_content(
            f"<style>body{{margin:0}}svg{{display:block;width:{size}px;height:{size}px}}</style>"
            + svg
        )
        g.screenshot(path=BRAND / f"icon-{size}.png", omit_background=True)
    g = b.new_page(viewport={"width": 1280, "height": 640})
    g.goto(f"http://127.0.0.1:{server.server_port}/brand/social.html")
    g.wait_for_timeout(1500)
    g.evaluate(
        "document.querySelector('curio-turntable').shadowRoot.querySelector('.sh button').click()"
    )
    g.wait_for_timeout(1800)
    g.screenshot(path=BRAND / "social.png")
    b.close()
server.shutdown()
