"""瀏覽器測試的共用環境：在本機起 HTTP server，用 Playwright 開啟收藏頁。"""

import functools
import http.server
import os
import pathlib
import re
import threading

import pytest
from playwright.sync_api import Error, sync_playwright

pytest_plugins = ["changed"]
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 目錄裡寫的「裡面用到的其他元件」
WITH = {
    m[1]: re.findall(r"\w+", m[2])
    for m in re.finditer(
        r"\{ id: '(\w+)'.*?with: \[([^\]]*)\]", (ROOT / "catalog.js").read_text(encoding="utf-8")
    )
}


def files_of(*names):
    """要載入的檔案，裡面用到的元件排在前面。"""
    every = dict.fromkeys(n for name in names for n in (*WITH.get(name, []), name))
    return [
        f"{'effects' if (ROOT / f'effects/{n}.js').exists() else 'components'}/{n}.js"
        for n in every
    ]


CUT = "ERR_NETWORK_CHANGED"
# 網址帶 ?only=<元件> 時只顯示那一個元件。整頁同時算圖時，沒有 GPU 的環境會慢到測試逾時。
SOLO = """
const only = new URLSearchParams(location.search).get('only');
if (only) {
  const s = new CSSStyleSheet();
  s.replaceSync(`.card:not([data-id="${only}"]),.gh{display:none!important}`);
  document.adoptedStyleSheets = [s];
}
"""

# 進場動畫會縮放與位移元件，結束後量到的尺寸和位置才準
ENTERED = "e => Promise.all(e.getAnimations().map(a => a.finished)).then(() => {})"


class Quiet(http.server.SimpleHTTPRequestHandler):
    # 長連線；一次測試會載入上千個檔案，每個都重新連線會耗掉大量連線
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass


def pytest_addoption(parser):
    parser.addoption("--part", metavar="第幾份/總份數", help="只跑其中一份，例如 1/4")
    parser.addoption("--times", type=int, default=1, help="每個測試連跑幾次，找時好時壞的測試")


@pytest.hookimpl(optionalhook=True)
def pytest_xdist_auto_num_workers():
    """測試多半在等動畫，-n auto 開到核心數的 1.5 倍才用得滿；CI 的機器較慢，照核心數。"""
    return None if os.environ.get("CI") else round(os.cpu_count() * 1.5)


def pytest_generate_tests(metafunc):
    if (times := metafunc.config.getoption("--times")) > 1:
        metafunc.fixturenames.append("nth_time")
        metafunc.parametrize("nth_time", range(1, times + 1))


@pytest.hookimpl(trylast=True)
def pytest_collection_modifyitems(config, items):
    if not (part := config.getoption("--part")):
        return
    if not (m := re.fullmatch(r"(\d+)/(\d+)", part)) or not 1 <= int(m[1]) <= int(m[2]):
        raise pytest.UsageError(f"--part 要寫成 1/4 這種格式，收到 {part}")
    mine = items[int(m[1]) - 1 :: int(m[2])]
    kept = set(mine)
    config.hook.pytest_deselected(items=[i for i in items if i not in kept])
    items[:] = mine


@pytest.fixture(scope="session")
def site():
    handler = functools.partial(Quiet, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        yield f"http://127.0.0.1:{server.server_port}"
        server.shutdown()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(
            # 沒有 GPU 時 WebGL 需要 SwiftShader；不加 --use-angle=swiftshader，它會拖慢整頁合成
            args=["--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"]
        )
        yield b
        b.close()


@pytest.fixture
def open_page(browser):
    """開新分頁；測試結束時，頁面有未捕捉的錯誤就算失敗，並附上沒載到的檔案。"""
    contexts, errors, failed = [], [], []

    def open_(**options):
        context = browser.new_context(**options)
        contexts.append(context)
        context.add_init_script(SOLO)
        page = context.new_page()
        page.set_default_timeout(10_000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: failed.append(f"{r.url} {r.failure}"))
        page.goto = steady(page, page.goto)
        return page

    def steady(page, goto):
        """電腦的網路介面變動時，Chromium 會中斷連線中的本機請求；遇到就重新載入頁面。"""

        def run(url, **options):
            for left in (2, 1, 0):
                seen_errors, seen_failed = len(errors), len(failed)
                try:
                    response = goto(url, **options)
                except Error as e:
                    if CUT not in str(e) or not left:
                        raise
                else:
                    if not left or not any(CUT in f for f in failed[seen_failed:]):
                        return response
                del errors[seen_errors:], failed[seen_failed:]
                page.wait_for_timeout(300)

        return run

    yield open_
    for context in contexts:
        context.close()
    assert not errors, (errors, failed)


@pytest.fixture
def page(open_page):
    return open_page(
        viewport={"width": 1280, "height": 900},
        permissions=["clipboard-read", "clipboard-write"],
    )


@pytest.fixture
def at(page, site):
    """at('select') 開啟只有該元件的收藏頁，回傳在元件內部找元素的函式。"""

    def open_(name):
        page.goto(f"{site}/?only={name}")
        host = f"[data-id={name}] curio-{name}"
        page.locator(f"[data-id={name}]").scroll_into_view_if_needed()
        page.wait_for_selector(host)
        page.locator(f"[data-id={name}]").hover()
        page.locator(host).evaluate(ENTERED)
        return lambda selector: page.locator(f"{host} {selector}")

    return open_


@pytest.fixture
def clip(page):
    return lambda: page.evaluate("navigator.clipboard.readText()")


@pytest.fixture
def dress(page, site):
    """dress('switch', 'washi', '<curio-switch>公開頁面</curio-switch>') 在空白頁放一個換好款式的元件，回傳外層元件。"""

    def open_(zone, look, html):
        files = (
            "effects/core.js",
            "components/ui.js",
            f"components/{zone}.js",
            f"looks/{zone}/{look}.js",
        )
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            "<style>body{margin:60px;background:#888}</style>"
            + "".join(f'<script src="{f}"></script>' for f in files)
            + f"<form>{html.replace(f'<curio-{zone}', f'<curio-{zone} look="{look}"', 1)}</form>"
        )
        page.route(
            "**/_look.html", lambda route: route.fulfill(body=body, content_type="text/html")
        )
        page.goto(f"{site}/_look.html")
        return page.locator(f"curio-{zone}")

    return open_
