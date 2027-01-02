"""版面：放在窄容器裡看的是自己的寬度，不是螢幕寬度；靜止預覽時內容要看得到。"""

import re

import pytest
from conftest import ROOT, files_of
from support import check


@pytest.fixture
def put(page, site):
    """put('banner', 340) 在寬螢幕的窄容器裡放一個元件，回傳外層元件。"""

    def open_(name, width=340, attrs=""):
        page.set_viewport_size({"width": 1280, "height": 900})
        body = (
            f"<meta charset=utf-8><style>#box{{width:{width}px}}</style><div id=box><curio-{name} {attrs}></curio-{name}></div>"
            + "".join(
                f"<script src={s}></script>"
                for s in ("effects/core.js", "components/ui.js", *files_of(name))
            )
        )
        page.route("**/_put.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_put.html")
        page.wait_for_timeout(300)
        return page.locator(f"curio-{name}")

    return open_


def box(host, selector):
    return host.locator(selector).first.bounding_box()


def test_banner_in_a_narrow_column(put):
    host = put("banner")
    check("文字用滿整列", box(host, ".msg")["width"] > 240, box(host, ".msg"))


def test_trace_in_a_narrow_column(put):
    host = put("trace")
    check("步驟名稱看得到", box(host, ".l button > span")["width"] > 90)


def test_transfer_in_a_narrow_column(put):
    host = put("transfer")
    left, right = (host.locator(".pane").nth(i).bounding_box() for i in (0, 1))
    check("兩欄改成上下排", left["x"] == right["x"] and right["y"] > left["y"] + left["height"])


def test_acl_in_a_narrow_column(put):
    host = put("acl")
    check(
        "四個權限欄都看得到",
        host.locator(".scroll").evaluate("e => e.scrollWidth <= e.clientWidth"),
    )


def test_tags_placeholder_is_not_cut(put):
    host = put("tags")
    check("提示文字放得下", box(host, "input")["width"] > 160, box(host, "input"))


def test_keys_stay_in_one_row(put):
    host = put("keys")
    tops = {host.locator(".t .x").nth(i).bounding_box()["y"] for i in range(5)}
    check("五顆按鈕同一排", len(tops) == 1, tops)


def test_flipcard_fills_the_card(put):
    host = put("flipcard")
    card, face = box(host, ".btn"), box(host, ".face")
    check(
        "正面和卡片一樣大",
        abs(card["width"] - face["width"]) < 2 and card["height"] - face["height"] < 2,
    )


def test_dash_handle_leaves_the_words(put):
    host = put("dash", attrs="edit")
    gaps = host.locator(".k").evaluate_all(
        """L => L.map(k => { const r = document.createRange(); r.selectNodeContents(k.querySelector('.hd b'));
          return k.querySelector('.mv svg').getBoundingClientRect().left - r.getBoundingClientRect().right; })"""
    )
    check("把手圖示不蓋住標題", min(gaps) > 0, gaps)


@pytest.mark.parametrize(
    "name,part", [("notice", ".k"), ("stream", ".s strong"), ("series", ".in")]
)
def test_idle_preview_shows_the_content(put, name, part):
    host = put(name, attrs="data-idle")
    seen = host.locator(part).first.evaluate(
        "e => { const s = getComputedStyle(e); return [s.opacity, s.clipPath]; }"
    )
    check("進場動畫停在結束的樣子", seen[0] == "1" and "100%" not in seen[1], seen)


def test_peel_does_not_widen_the_page(put, page):
    page.set_viewport_size({"width": 320, "height": 800})
    host = put("peel", 288)
    page.set_viewport_size({"width": 320, "height": 800})
    check("不橫向捲動", page.evaluate("document.documentElement.scrollWidth") <= 320)
    host.locator(".k").click()
    page.wait_for_timeout(500)
    check("掀起來也不會", page.evaluate("document.documentElement.scrollWidth") <= 320)


@pytest.mark.parametrize("top,way", [(20, "0%"), (820, "100%")])
def test_popover_grows_from_its_button(put, page, top, way):
    host = put("select", attrs='options="一,二,三,四,五,六"')
    page.evaluate(
        "t => { document.querySelector('#box').style.cssText += `position:absolute;right:0;top:${t}px;height:60px`; }",
        top,
    )
    host.locator(".t").click()
    # 用不到的百分比會換算成像素，和浮層自己的高度比較
    got = host.locator("#list").evaluate(
        "e => { const [x, y] = getComputedStyle(e).transformOrigin.split(' ').map(parseFloat); return [x, y / e.offsetHeight, e.offsetWidth]; }"
    )
    check("上下方向", got[1] == (0 if way == "0%" else 1), got)
    check("左右對準按鈕", 0 < got[0] < got[2], got)


def test_no_blanket_transitions():
    bad = [
        f.name
        for d in ("components", "effects", "looks")
        for f in (ROOT / d).rglob("*.js")
        # transition:.2s 沒寫屬性，效果和 all 一樣
        if re.search(r"transition:\s*(all|\.?\d)", f.read_text(encoding="utf-8"))
    ]
    check("只寫會動的屬性", not bad, bad)


@pytest.mark.parametrize(
    ("name", "attrs"),
    [("gauge", "kind=needle"), ("gauge", ""), ("dayring", ""), ("curve", ""), ("voyage", "")],
)
def test_svg_text_stays_readable(put, name, attrs):
    """SVG 縮小時字會跟著縮，樣式寫 12px 不代表看到的是 12px。"""
    for width in (230, 320, 480):
        host = put(name, width, attrs)
        small = """e => [...e.shadowRoot.querySelectorAll('svg text')].filter(t => t.checkVisibility()).map(t => { const m = t.getScreenCTM();
          return +(parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.b, m.d)).toFixed(1); }).filter(px => px < 11.95)"""
        check(
            f"{width} 寬的字不小於 12px",
            lambda: host.evaluate(small) == [],
            lambda: host.evaluate(small),
        )


def test_gauge_drops_labels_that_would_touch(put):
    host = put("gauge", 200, "kind=needle min=0 max=20000000 value=8000000")
    check("放不下時收起內圈的字", lambda: host.locator(".tk-lbl:visible").count() == 0)
    host.evaluate("e => e.setAttribute('max', '100')")
    check("放得下就留著", lambda: host.locator(".tk-lbl:visible").count() == 3)


@pytest.mark.parametrize("text", ["河岸電影夜", "一二三四五六七八"])
def test_letterpress_fits_its_paper(put, text):
    for width in (230, 320, 460):
        host = put("letterpress", width, f'text="{text}"')
        over = """e => ['.p', '.t'].filter(s => { const p = e.shadowRoot.querySelector(s), a = p.getBoundingClientRect();
          return [...p.children].some(c => { const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect(); return b.left < a.left || b.right > a.right || b.width > c.getBoundingClientRect().width + 1; }); })"""
        check(f"{width} 寬放得下 {len(text)} 個字", lambda: host.evaluate(over) == [], width)


PLANS = {"cols": [["個人", "每月 0 元"], "團隊", "企業"], "rows": ["額度", ["成員", 1, 20, 500], *[[f"功能 {n}", True, True, False] for n in range(24)]]}  # fmt: skip


def versus(open_page, site, data, width, attrs=""):
    page = open_page(viewport={"width": width, "height": 600})
    scripts = "".join(f"<script src={f}></script>" for f in ("effects/core.js", "components/ui.js", "components/versus.js"))  # fmt: skip
    body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{{margin:16px;height:3000px}}</style><curio-versus {attrs}></curio-versus>{scripts}"
    page.route("**/_versus.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_versus.html")
    e = page.locator("curio-versus")
    e.evaluate("(e, d) => { e.data = d; }", data)
    page.wait_for_timeout(200)
    return page, e


def test_versus_keeps_names_in_sight_on_a_phone(open_page, site):
    """左右滑時項目名稱留著；往下捲後方案名稱留在上方，而且對得到下面的欄。"""
    page, e = versus(open_page, site, PLANS, 360)
    left = lambda s: e.locator(s).bounding_box()["x"]  # noqa: E731
    was = left("tbody tr:nth-child(2) th")
    check("頁面沒有被撐寬", page.evaluate("document.documentElement.scrollWidth") <= 360)
    e.evaluate("e => { e.root.querySelector('.s').scrollLeft = 120; }")
    page.evaluate("scrollTo(0, 400)")
    page.wait_for_timeout(300)
    check("項目名稱沒動", abs(left("tbody tr:nth-child(2) th") - was) < 1)
    check("分組標題也看得到", abs(left(".g .v") - was) < 1, left(".g .v"))
    bar = e.locator(".bar > div")
    check("方案名稱在上方", bar.is_visible() and bar.bounding_box()["y"] < 2)
    off = e.evaluate(
        "e => { const mid = n => { const b = n.getBoundingClientRect(); return b.left + b.width / 2; }; return [1, 2, 3].map(i => mid(e.root.querySelectorAll('.bar span')[i]) - mid(e.root.querySelectorAll('thead tr > *')[i])); }"
    )
    check("對齊下面的欄", all(abs(x) < 1 for x in off), off)
    page.evaluate("scrollTo(0, 2000)")
    check("整張捲過去就收掉", lambda: not bar.is_visible())


def test_versus_two_plans_face_each_other_on_a_phone(open_page, site):
    data = {"cols": ["甲", "乙"], "rows": ["螢幕", ["尺寸", "13 吋", "14 吋"], ["保固", "兩年", "兩年"]]}  # fmt: skip
    page, e = versus(open_page, site, data, 360)
    spots = e.locator("tbody tr:nth-child(2) > *").evaluate_all("L => L.map(x => x.getBoundingClientRect().left)")  # fmt: skip
    check("項目在中間", spots[1] < spots[0] < spots[2], spots)
    roles = e.locator("tbody tr:nth-child(2) > *").evaluate_all("L => L.map(x => x.getAttribute('role'))")  # fmt: skip
    check("報讀仍是表格", roles == ["rowheader", "cell", "cell"], roles)
    page.set_viewport_size({"width": 800, "height": 600})
    spots = e.locator("tbody tr:nth-child(2) > *").evaluate_all("L => L.map(x => x.getBoundingClientRect().left)")  # fmt: skip
    check("寬的時候是一般表格", spots[0] < spots[1] < spots[2], spots)


def test_versus_with_odd_data(open_page, site):
    """每列都一樣、少給值、分不出高下、整組收起來。"""
    data = {"cols": ["甲", "乙"], "rows": ["一樣的", ["重量", 1, 1], "不一樣的", {"name": "價格", "values": [9, 9], "better": "down"}, ["顏色", "紅"]]}  # fmt: skip
    _, e = versus(open_page, site, data, 800)
    check("一樣大就不標最好", e.locator(".best").count() == 0)
    check("少給的說沒有資料", "沒有資料" in e.locator("tbody tr").last.inner_text())
    e.locator(".only").click()
    groups = [g for g in e.locator(".g").all() if "off" not in g.get_attribute("class")]
    check("整組收掉時標題也收", [g.inner_text().strip() for g in groups] == ["不一樣的"])
    e.evaluate("e => { e.data = { cols: ['甲', '乙'], rows: [['重量', 1, 1]] }; }")
    e.locator(".only").click()
    check("全部一樣時說清楚", e.locator("small[role]").inner_text() == "每一列都一樣")
    e.evaluate("e => { e.data = { cols: [], rows: [] }; }")
    check("沒有資料也不出錯", e.locator("tbody tr").count() == 0)
