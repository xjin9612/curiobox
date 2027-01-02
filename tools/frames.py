"""量動畫最慢的一格：處理器放慢 6 倍、下面放 400 段文字，按下去量三次取中間值，不超過 34ms 才算順：uv run python tools/frames.py thread masonry

不寫名稱就量全部會動寬高或位置的元件。別的程式在忙時不準，會先量空白的頁面；空的都掉格就先停下來。
"""

import functools
import http.server
import pathlib
import statistics
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))
from test_frames import MOVING, PARTS, stage  # noqa: E402

RUN = """i => new Promise(done => { let was, most = 0, all = 0; requestAnimationFrame(t => { was = t; if (i >= 0) B[i].dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 })); requestAnimationFrame(function go(t) { most = Math.max(most, t - was); all += t - was; was = t; if (all < 700) requestAnimationFrame(go); else done(most); }); }); })"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    rows = [r for r in PARTS if r[0] in sys.argv[1:]] or MOVING
    handler = functools.partial(Quiet, directory=str(ROOT))
    with (
        http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server,
        sync_playwright() as p,
    ):
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site, browser, slow = f"http://127.0.0.1:{server.server_port}", p.chromium.launch(), 0
        for row in rows:
            page = browser.new_page(viewport={"width": 900, "height": 900})
            buttons = stage(page, site, row)
            if (idle := statistics.median(page.evaluate(RUN, -1) for _ in range(3))) > 20:
                sys.exit(f"什麼都沒動，最慢一格也要 {idle:.0f}ms：電腦正在忙，等它閒下來再量")
            worst = [
                statistics.median(page.evaluate(RUN, i) for _ in range(3)) for i in range(buttons)
            ]
            over = any(ms > 34 for ms in worst)
            slow += over
            print(
                f"{'慢' if over else '好'}  {row[0]}  {'、'.join(f'{ms:.0f}ms' for ms in worst) or '沒有按鈕可以按'}",
                flush=True,
            )
            page.close()
        server.shutdown()
    sys.exit(1 if slow else 0)


main()
