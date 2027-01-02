"""不用拖也做得到：能拖的元件，點一下就有按鈕可以按，或點軌道直接到位；按完焦點留在那一項。"""

import pytest
from conftest import files_of
from support import check

OPEN = "e => e.root.querySelector('.mvr')?.matches(':popover-open')"
FOCUS = "e => { const a = e.root.activeElement; return a && (a.getAttribute('aria-label') || a.dataset.t || a.dataset.k || a.textContent).trim(); }"


@pytest.fixture
def put(open_page, site):
    def open_(html, items=None, width=640, **options):
        name = html.split("curio-")[1].split()[0].split(">")[0]
        page = open_page(**{"viewport": {"width": 800, "height": 800}, **options})
        body = "<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{margin:16px}</style>"
        body += f"<div style='max-width:{width}px;padding-top:80px'>{html}</div>"
        body += "".join(
            f"<script src={f}></script>"
            for f in dict.fromkeys(("effects/core.js", "components/ui.js", *files_of(name)))
        )
        page.route("**/_taps.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_taps.html")
        e = page.locator(f"curio-{name}")
        page.wait_for_function(f"document.querySelector('curio-{name}').root.children.length > 1")
        if items is not None:
            e.evaluate("(e, L) => { e.items = L; }", items)
        page.wait_for_timeout(150)
        page.evaluate(
            "n => { window.log = []; const e = document.querySelector('curio-' + n); for (const k of ['change', 'move', 'confirm', 'resize']) e.addEventListener(k, v => log.push(v.detail)); }",
            name,
        )
        return page, e

    return open_


def tool(e, name):
    return e.locator(f".mvr [aria-label='{name}']")


def test_sortable_moves_without_dragging(put):
    page, e = put("<curio-sortable></curio-sortable>")
    up, down = e.locator(".mu"), e.locator(".md")
    check("還沒點之前不能按", up.is_disabled() and down.is_disabled())
    e.locator("li").nth(1).click()
    down.click()
    names = "e => [...e.root.querySelectorAll('li .cut')].map(x => x.textContent)"
    check("往下一格", e.evaluate(names) == ["確認規格", "更新文件", "寫測試", "發布版本"], e.evaluate(names))  # fmt: skip
    check("焦點留在那一項", e.evaluate(FOCUS) == "1", e.evaluate(FOCUS))
    said = e.locator(".sr[role=status]").inner_text()
    check("唸出新的位置", said == "「寫測試」移到第 3 項，共 4 項", said)
    down.click()
    check("到底就不能再按", down.is_disabled() and up.is_enabled())
    page.wait_for_timeout(350)
    e.locator("li").first.click()
    up.click()
    want = ["確認規格", "寫測試", "更新文件", "發布版本"]
    check("選了兩項就一起走，先靠攏", e.evaluate(names) == want, e.evaluate(names))
    check("說是幾項", "2 項移到第 1 項" in e.locator(".sr[role=status]").inner_text())
    page.keyboard.press("Alt+ArrowDown")
    check("鍵盤做一樣的事", e.evaluate(names)[0] == "更新文件", e.evaluate(names))


def test_kanban_picks_a_column(put):
    page, e = put("<curio-kanban></curio-kanban>")
    card = e.locator(".k", has_text="改登入頁")
    card.click()
    check("點卡片出現按鈕", lambda: e.evaluate(OPEN))
    tool(e, "移到完成").click()
    check(
        "搬過去", e.locator(".c").nth(2).locator(".k").all_inner_texts() == ["換網域", "改登入頁"]
    )
    want = {"card": "改登入頁", "to": "完成", "index": 1}
    check("事件說清楚搬到哪", page.evaluate("log.at(-1)") == want, page.evaluate("log"))
    check("焦點留在卡片上", e.evaluate(FOCUS) == "改登入頁")
    tool(e, "上移").click()
    check("同一欄也能換順序", e.locator(".c").nth(2).locator(".k").first.inner_text() == "改登入頁")
    check("唸出位置", "移到完成，第 1 張" in e.locator(".sr").first.inner_text())
    check("到頂不能再上移", tool(e, "上移").is_disabled())
    page.keyboard.press("Escape")
    check("Esc 收掉", lambda: not e.evaluate(OPEN))
    page.keyboard.press("Enter")
    check("鍵盤打開，焦點在第一顆", lambda: e.evaluate(FOCUS) == "移到要做", lambda: e.evaluate(FOCUS))  # fmt: skip
    page.mouse.click(780, 780)
    check("點別的地方收掉", lambda: not e.evaluate(OPEN))


def test_rows_handle(put):
    _, e = put("<curio-rows></curio-rows>")
    e.locator(".h").first.click()
    check("最上面不能再往上", tool(e, "上移").is_disabled())
    tool(e, "下移").click()
    check("換了順序", e.evaluate("e => e.pack().item") == ["手沖壺", "濾紙 02"])
    check("焦點跟著走", "第 2 列" in e.evaluate(FOCUS), e.evaluate(FOCUS))


def test_gantt_bar(put):
    page, e = put("<curio-gantt></curio-gantt>")
    bar = e.locator(".t").first
    bar.click()
    check("第一天不能再提早", tool(e, "提早一天").is_disabled())
    tool(e, "延後一天").click()
    check("延後一天，後面跟著走", [t["start"] for t in page.evaluate("log.at(-1).tasks")][:2] == [1, 4], page.evaluate("log"))  # fmt: skip
    check("唸出第幾天", "第 2 到 4 天" in e.locator(".sr[role=status]").inner_text())


def test_dash_and_windows(put):
    page, e = put("<curio-dash edit></curio-dash>")
    e.locator(".mv").first.click()
    tool(e, "往右").click()
    moved = {x["name"]: (x["x"], x["y"]) for x in page.evaluate("log.at(-1).items")}
    check("往右換位子", moved["今日訪客"][0] > 0, moved)
    page, e = put("<curio-windows></curio-windows>")
    e.locator(".h").first.click()
    tool(e, "佔滿左半邊").click()
    page.wait_for_timeout(400)
    box, win = e.locator(".o").bounding_box(), e.locator(".w").first.bounding_box()
    check("佔滿左半邊", win["x"] - box["x"] < 12 and win["width"] < box["width"] / 2, (box, win))
    tool(e, "還原大小").click()
    check("可以還原", tool(e, "往左").is_enabled())


def test_tree_lists_the_folders(put):
    page, e = put("<curio-tree></curio-tree>")
    go = e.locator(".go")
    check("還沒選之前不能按", go.is_disabled())
    e.locator('[data-t="讀我.txt"] .n').click()
    go.click()
    tool(e, "移到「圖片」").click()
    check("搬進資料夾", page.evaluate("log.at(-1)") == {"name": "讀我.txt", "to": "圖片"}, page.evaluate("log"))  # fmt: skip
    check("焦點在搬的那一個", lambda: e.evaluate(FOCUS) == "讀我.txt")
    page.wait_for_timeout(350)
    go.click()
    tool(e, "移到最外層").click()
    check("也能搬出來", page.evaluate("log.at(-1).to") == "" and e.locator('[role=tree]>[data-t="讀我.txt"]').count() == 1)  # fmt: skip


@pytest.mark.parametrize(
    ("tag", "spot", "press", "read", "want"),
    [
        ("trim", ".e.z", "往後 0.1 秒", "log.at(-1).to", 16.1),
        ("crop", ".r", "放大", "log.at(-1).width > .56", True),
        ("timeslot", ".t", "加長半小時", "log.at(-1).to - log.at(-1).from", 1),
        ("ringrange", ".h.a", "早 1 小時", "log.at(-1).start", "21:30"),
        ("curve", "[tabindex='0'], button", "往上", "1", 1),
    ],
)
def test_handles_can_be_tapped(put, tag, spot, press, read, want):
    page, e = put(f"<curio-{tag}></curio-{tag}>")
    b = e.locator(spot).first.bounding_box()
    page.mouse.click(b["x"] + b["width"] * 0.5, b["y"] + b["height"] * 0.3)
    check("點一下出現按鈕", lambda: e.evaluate(OPEN))
    was = e.evaluate("e => e.root.innerHTML.length + e.root.innerHTML")
    tool(e, press).click()
    page.wait_for_timeout(60)
    got = page.evaluate(read)
    check(press, abs(got - want) < 0.01 if isinstance(want, float) else got == want, got)
    check("畫面有變", e.evaluate("e => e.root.innerHTML.length + e.root.innerHTML") != was)


def test_split_line(put):
    _page, e = put("<curio-split></curio-split>")
    now = lambda: int(e.locator(".s").get_attribute("aria-valuenow"))  # noqa: E731
    e.locator(".s").click()
    tool(e, "往左").click()
    check("往左 5%", now() == 45, now())
    tool(e, "恢復原本比例").click()
    check("恢復", now() == 50, now())


@pytest.mark.parametrize(
    ("tag", "track", "want"),
    [
        ("elastic", ".t", lambda d: d["value"] == 75),
        ("scrub", ".rail", lambda d: d["value"] == 750),
        ("range", ".rail", lambda d: d["high"] > d["low"]),
        ("ruler", "[role=slider]", lambda d: d["value"] > 62.5),
        ("slider", ".rail", lambda d: 70 < d["value"] < 80),
    ],
)
def test_tapping_the_track_goes_there(put, tag, track, want):
    page, e = put(f"<curio-{tag}></curio-{tag}>")
    b = e.locator(track).first.bounding_box()
    page.mouse.click(
        b["x"] + b["width"] * (0.9 if tag == "range" else 0.75), b["y"] + b["height"] / 2
    )
    check("點哪裡到哪裡", lambda: page.evaluate("log.length") and want(page.evaluate("log.at(-1)")), lambda: page.evaluate("log"))  # fmt: skip


def test_slide_by_holding_still(put):
    page, e = put("<curio-slide></curio-slide>")
    k = e.locator(".k").bounding_box()
    page.mouse.move(k["x"] + 30, k["y"] + 30)
    page.mouse.down()
    page.wait_for_timeout(700)
    page.mouse.up()
    page.wait_for_timeout(400)
    check("中途放開不算", page.evaluate("log.length") == 0)
    page.mouse.down()
    check("按住不動也會滑到底", lambda: page.evaluate("log.length") == 1)
    page.mouse.up()
    check("放開後還是完成", e.locator(".t.ok").count() == 1)


@pytest.mark.parametrize(
    ("tag", "spot"),
    [("kanban", ".k"), ("gantt", ".t"), ("windows", ".h"), ("rows", ".h"), ("trim", ".e.a")],
)
def test_buttons_fit_a_small_screen(put, tag, spot):
    page, e = put(
        f"<curio-{tag}></curio-{tag}>",
        viewport={"width": 320, "height": 640},
        has_touch=True,
        is_mobile=True,
    )
    e.locator(spot).first.tap()
    check("出現按鈕", lambda: e.evaluate(OPEN))
    page.wait_for_timeout(300)
    box = e.locator(".mvr").bounding_box()
    check("在螢幕裡", box["x"] >= 0 and box["x"] + box["width"] <= 320, box)
    small = e.locator(".mvr button").evaluate_all(
        "L => L.map(b => b.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).length"
    )
    check("都有 44px", small == 0, small)
    item = e.locator(spot).first.bounding_box()
    apart = box["y"] + box["height"] <= item["y"] + 1 or box["y"] >= item["y"] + item["height"] - 1
    check("不蓋住那一項", apart, (box, item))
