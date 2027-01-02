"""觸控測試：手指在每個元件上滑動時頁面要能捲，長按拖曳要有反應。"""

import re

import pytest
from conftest import ENTERED, ROOT
from support import check

IDS = re.findall(r"^  \{ id: '([a-z]+)'", (ROOT / "catalog.js").read_text(encoding="utf-8"), re.M)
# 這幾個本來就要用手指畫、拖或轉，中間那塊會接走手勢，圖塊其他地方仍可捲
OWN = {
    "panel",
    "magnet",
    "sign",
    "dial",
    "crop",
    "lens",
    "popover",
    "ticket",
    "viewport",
    "split",
    "curve",
    "windows",
    "keys",
    "longlist",
    "dragcancel",
    "wheel",
    "timepicker",
    "strata",
    "xypad",
    "cord",
    "dash",
    "deskcal",
}
CENTER = 'e => e.scrollIntoView({block: "center"})'


class Finger:
    def __init__(self, page):
        self.page = page
        self.cdp = page.context.new_cdp_session(page)

    def send(self, kind, x=0, y=0):
        points = [] if kind == "touchEnd" else [{"x": x, "y": y}]
        self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    def drag(self, start, end, hold=0, steps=12):
        (x, y), (to_x, to_y) = start, end
        self.send("touchStart", x, y)
        self.page.wait_for_timeout(hold)
        for k in range(1, steps + 1):
            self.send("touchMove", x + (to_x - x) * k / steps, y + (to_y - y) * k / steps)
            self.page.wait_for_timeout(16)
        self.send("touchEnd")
        self.page.wait_for_timeout(350)


@pytest.fixture
def page(open_page):
    return open_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)


@pytest.fixture
def finger(page):
    return Finger(page)


@pytest.fixture
def show(page, site):
    """開啟只有該元件的收藏頁並捲到畫面中間；上下留白讓頁面有空間可捲。"""

    def open_(name):
        page.goto(f"{site}/?only={name}")
        page.add_style_tag(content="main{padding-block:700px}")
        card, host = page.locator(f"[data-id={name}]"), f"[data-id={name}] curio-{name}"
        card.evaluate(CENTER)
        page.wait_for_selector(host)
        page.locator(host).evaluate(ENTERED)
        card.evaluate(CENTER)
        page.wait_for_timeout(150)
        return lambda selector: page.locator(f"{host} {selector}").first

    return open_


def center(locator):
    r = locator.bounding_box()
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2


def test_ids_found(page, site):
    page.goto(site)
    assert page.evaluate("CATALOG.map(c => c.id)") == IDS


@pytest.mark.parametrize("name", IDS)
def test_page_scrolls(page, show, finger, name):
    show(name)
    # 元件自己的捲動區先捲到底，手勢才會傳給頁面
    page.locator(f"curio-{name}").first.evaluate(
        """e => e.shadowRoot.querySelectorAll('*').forEach(n => {
          if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) n.scrollTop = 1e6;
        })"""
    )
    page.wait_for_timeout(60)
    r = page.locator(f"[data-id={name}] > .stage").bounding_box()
    for at in (0.04,) if name in OWN else (0.3, 0.55):
        before = page.evaluate("scrollY")
        x, y = r["x"] + r["width"] * at, r["y"] + r["height"] * 0.55
        finger.drag((x, y), (x, y - 140), steps=8)
        moved = page.evaluate("scrollY") - before
        check(f"橫向 {at:.0%} 處的捲動距離", moved > 40, moved)
        page.evaluate("y => scrollTo(0, y)", before)
        page.wait_for_timeout(40)


def test_context_long_press(page, show, finger):
    q = show("context")
    r = q(".f").bounding_box()
    finger.send("touchStart", r["x"] + 80, r["y"] + 60)
    page.wait_for_timeout(700)
    finger.send("touchEnd")
    page.wait_for_timeout(300)
    check("放開後選單仍在", q(".m").evaluate('e => e.matches(":popover-open")'))
    q(".m button").tap()
    check("可以選", lambda: "開啟" in q("small").inner_text())


def test_calendar_long_press(page, show, finger):
    q = show("calendar")
    before = page.evaluate("scrollY")
    finger.drag(center(q(".g button >> nth=7")), center(q(".g button >> nth=21")), hold=320)
    check("拖選", lambda: "共 15 天" in q("p").inner_text(), lambda: q("p").inner_text())
    check("頁面沒有捲動", page.evaluate("scrollY") == before)


def test_calendar_picks_many_after_a_long_press(page, show, finger):
    """選好幾天也要先按住才開始拖；直接滑是捲頁，不會選到。"""
    q = show("calendar")
    q(".g").evaluate("e => e.getRootNode().host.setAttribute('multi', '')")
    page.wait_for_timeout(100)
    picked = lambda: q(".g").evaluate("g => g.querySelectorAll('[aria-pressed=true]').length")  # noqa: E731
    finger.drag(center(q(".g button >> nth=7")), center(q(".g button >> nth=21")))
    check("直接滑不選", picked() == 0, picked())
    finger.drag(center(q(".g button >> nth=7")), center(q(".g button >> nth=9")), hold=320)
    check("按住再拖，經過的都選", lambda: picked() >= 2, picked)


def test_table_long_press(show, finger):
    q = show("table")
    start = center(q("tbody tr >> nth=0 >> td >> nth=1"))
    finger.drag(start, center(q("tbody tr >> nth=2 >> td >> nth=2")), hold=320)
    check("框選", lambda: "6 格" in q(".f").inner_text(), lambda: q(".f").inner_text())


def test_sortable_long_press(page, show, finger):
    q = show("sortable")
    q("li >> nth=0").tap()
    selected = page.locator("curio-sortable li[aria-selected=true]")
    check("輕點選取", lambda: selected.count() == 1, selected.count)
    q("li >> nth=0").tap()
    x, y = center(q("li >> nth=0"))
    finger.drag((x, y), (x, y + 120), hold=320)
    text = q("small").inner_text
    check("拖曳", lambda: "順序" in text() and not text().startswith("順序：確認規格"), text)


def test_tree_tap(show):
    q = show("tree")
    q("[data-t=圖片] > .n").tap()
    check("展開", lambda: q("[data-t=圖片]").get_attribute("aria-expanded") == "true")


def test_heatmap_long_press(show, finger):
    q = show("heatmap")
    r = q(".g").bounding_box()
    finger.drag((r["x"] + 60, r["y"] + 20), (r["x"] + 160, r["y"] + 70), hold=320)
    check("框選", lambda: "到週" in q(".f").inner_text(), lambda: q(".f").inner_text())


def test_kanban_long_press(page, show, finger):
    q = show("kanban")
    x, y = center(q(".k"))
    finger.drag((x, y), (x + 150, y), hold=320)
    title = q(".c >> nth=1 >> h3").inner_text
    check("卡片換欄", lambda: "3/3" in title(), title)
    check("原欄少一張", page.locator("curio-kanban .c >> nth=0 >> .k").count() == 1)


def test_select_follows_scroll(page, show):
    q = show("select")
    q(".t").tap()
    page.wait_for_timeout(300)
    page.evaluate("scrollBy(0, -90)")

    def gap():
        r = q(".t").bounding_box()
        m = page.locator("curio-select").evaluate(
            "e => { const r = e.shadowRoot.querySelector(':popover-open').getBoundingClientRect(); return [r.top, r.bottom]; }"
        )
        return min(abs(m[0] - r["y"] - r["height"]), abs(m[1] - r["y"]))

    check("選單貼著按鈕", lambda: gap() < 12, gap)


def test_submenu_replaces_page(page, show):
    q = show("submenu")
    q(".b").tap()
    q(".a button >> nth=1").tap()
    check("窄螢幕原地換頁", lambda: q(".s .bk").is_visible())
    q(".s .bk").tap()
    check(
        "返回",
        lambda: (
            q(".a button").is_visible() and not q(".s").evaluate('e => e.matches(":popover-open")')
        ),
    )


def test_scrub_fine_on_touch(page, show, finger):
    """手指往下拖離軌道時不能被當成捲頁，精度要變細。"""
    q = show("scrub")
    x, y = center(q(".thumb"))
    before = page.evaluate("scrollY")
    finger.send("touchStart", x, y)
    for k in range(1, 9):
        finger.send("touchMove", x, y + k * 12)
        page.wait_for_timeout(16)
    check("切到細調", lambda: "¼×" in q(".rate").inner_text(), lambda: q(".rate").inner_text())
    finger.send("touchEnd")
    check("頁面沒有捲動", page.evaluate("scrollY") == before)
