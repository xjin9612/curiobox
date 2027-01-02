"""打斷測試：開到一半按 Esc、一秒內切五次、關閉途中點後面的頁面，都不能卡住、不能跳。"""

import re

import pytest
from conftest import ROOT
from support import check
from test_rule_check import BASE, PARTS

# 直接攤開的沒有觸發按鈕，拿掉 inline 才會收進浮層
FLOAT = [
    [r[0], r[1].replace(" inline ", " "), r[2]]
    for r in PARTS
    if re.search(r" popover[ >=]|<dialog", (ROOT / r[2][0]).read_text(encoding="utf-8"))
]
# 沒有觸發按鈕（滑過、點一下就固定住、長按、打字或先勾選才出現），或按鈕被自己的面板蓋住，另外測
NO_BUTTON = {
    "hovercard",
    "searchbox",
    "mentions",
    "tooltip",
    "ago",
    "context",
    "readalong",
    "reactions",
    "datatable",
}
OPENER = """() => { const h = document.querySelector('.spot > *'), all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]);
  const B = all(h.shadowRoot).filter(e => e.matches('button,input,[role=combobox],[tabindex="0"]') && !e.disabled && e.checkVisibility() && !e.closest('[popover],dialog'));
  return [...B.filter(e => e.matches('[aria-haspopup],[aria-expanded],.go')), ...B].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }).slice(0, 5); }"""
OPEN = """() => { const all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]); return all(document).filter(e => e.matches(':popover-open,dialog[open]')).length; }"""
FOCUS = """() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a?.localName; }"""
# 逐格記下看得到的範圍，clip-path 裁掉的不算
WATCH = r"""([host, part]) => { const L = document.querySelector(host).shadowRoot.querySelector(part); window.log = [];
  (function go(now = performance.now()) { const r = L.getBoundingClientRect(), open = L.matches(':popover-open') || !!L.open || !!L.closest('dialog')?.open, m = (L.style.clipPath.match(/inset\(([^r)]*)/)?.[1] || '0').trim().split(/\s+/).map(parseFloat), [t, x = t, b = t, l = x] = m.map(v => Math.max(0, v));
    log.push([now, open, r.left + l, r.top + t, r.right - x, r.bottom - b]); requestAnimationFrame(go); })(); }"""

# 至少過這麼久，而且真的畫了這麼多格：電腦慢的時候，時間到了動畫可能還在起點
FRAMES = """([ms, n]) => new Promise(done => { const t0 = performance.now(); (function go() { if (n-- > 0 || performance.now() - t0 < ms) requestAnimationFrame(go); else done(); })(); })"""


@pytest.fixture
def stage(open_page, site):
    def open_(row):
        page = open_page(viewport={"width": 1000, "height": 800})
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{margin:40px;background:#15171d;color:#fff}.spot{width:380px}"
            "#back{position:fixed;right:20px;bottom:20px;width:120px;height:60px}</style>"
            "<button id=back onclick='window.hit = (window.hit || 0) + 1'>後面</button>"
            f"<div class=spot>{row[1]}</div>"
            + "".join(f"<script src={f}></script>" for f in [*BASE, *row[2]])
        )
        page.route("**/_i.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_i.html")
        page.wait_for_function("document.querySelector('.spot > *').mounted")
        page.wait_for_timeout(200)
        return page

    return open_


def opener(page):
    """找出按了會打開浮層的那一點；找到後先關好。"""
    for x, y in page.evaluate(OPENER):
        page.mouse.click(x, y)
        page.wait_for_timeout(120)
        if page.evaluate(OPEN):
            page.keyboard.press("Escape")
            check("Esc 關得掉", lambda: page.evaluate(OPEN) == 0)
            return x, y
    return None


@pytest.mark.parametrize("row", [pytest.param(r, id=r[0]) for r in FLOAT if r[0] not in NO_BUTTON])
def test_floating_layers_can_be_interrupted(stage, row):
    page = stage(row)
    spot = opener(page)
    check("找得到觸發的按鈕", spot)
    page.mouse.click(*spot)
    page.wait_for_timeout(60)
    page.keyboard.press("Escape")
    check("開到一半按 Esc 就關", lambda: page.evaluate(OPEN) == 0)
    check("焦點回到按鈕", lambda: page.evaluate(FOCUS) not in ("body", None))
    page.wait_for_timeout(500)
    check("不會自己再打開", page.evaluate(OPEN) == 0)
    for _ in range(5):
        page.mouse.click(*spot)
        page.wait_for_timeout(110)
    page.wait_for_timeout(500)
    now = page.evaluate(OPEN)
    page.keyboard.press("Escape")
    check("切五次之後還關得掉", lambda: page.evaluate(OPEN) == 0, now)
    page.evaluate("window.hit = 0")
    page.mouse.click(930, 750)
    check("沒有東西擋住頁面", lambda: page.evaluate("window.hit") == 1)


CLOSE = [("dialog", "dialog"), ("drawer", "dialog"), ("sheet", "dialog"), ("expand", "dialog")]


@pytest.mark.parametrize(("name", "part"), CLOSE)
def test_click_behind_while_closing(stage, name, part):
    """關到一半點後面的按鈕：立刻收完，那一下要點到。"""
    page = stage(next(r for r in PARTS if r[0] == name))
    spot = opener(page)
    page.mouse.click(*spot)
    page.wait_for_timeout(700)
    # 右側面板會蓋住右下角，把按鈕移到左邊
    page.add_style_tag(content="#back{inset:auto auto 20px 20px!important}")
    page.evaluate("window.hit = 0")
    page.mouse.click(500, 10)
    page.wait_for_timeout(50)
    page.mouse.click(80, 750)
    check("點得到後面", lambda: page.evaluate("window.hit") == 1, lambda: page.evaluate("hit"))
    check("已經關好", lambda: page.evaluate(OPEN) == 0)
    page.wait_for_timeout(500)
    check("只算一下", page.evaluate("window.hit") == 1)
    page.mouse.click(*spot)
    page.wait_for_timeout(700)
    check("還能再打開", page.evaluate(OPEN) == 1)


@pytest.mark.parametrize("name", ["dialog", "drawer", "sheet"])
def test_second_click_of_a_double_click_stays_put(stage, name):
    """在背景上連按兩下，第二下不能點到後面的東西。"""
    page = stage(next(r for r in PARTS if r[0] == name))
    spot = opener(page)
    page.add_style_tag(content="#back{inset:0 0 auto auto!important;width:400px!important}")
    page.evaluate("window.hit = 0")
    page.mouse.click(*spot)
    page.wait_for_timeout(700)
    page.mouse.dblclick(620, 20)
    page.wait_for_timeout(600)
    check("後面沒有被點到", page.evaluate("window.hit") == 0)


SMOOTH = [
    ("dialog", ".b", "dialog"),
    ("drawer", ".go", "dialog"),
    ("sheet", ".go", "dialog"),
    ("menu", ".k", ".m"),
]


@pytest.mark.parametrize(("name", "source", "part"), SMOOTH)
def test_five_toggles_never_jump(stage, name, source, part):
    """一秒內切五次：每次都從當下的位置折返，沒有任何一格跳過一大段。"""
    page = stage(next(r for r in PARTS if r[0] == name))
    box = page.locator(f"curio-{name} {source}").first.bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.evaluate(WATCH, [f"curio-{name}", part])
    for _ in range(5):
        page.mouse.click(x, y)
        page.evaluate(FRAMES, [120, 7])
    page.evaluate(FRAMES, [500, 30])
    log = page.evaluate("log")
    check("最後是開著的", log[-1][1], log[-1])
    seen = [r for r in log if r[1]]
    span = max(max(r[i] for r in seen) - min(r[i] for r in seen) for i in range(2, 6))
    jumps = [
        (round(b[0] - a[0]), [round(b[i] - a[i]) for i in range(2, 6)])
        for z, a, b in zip(log, log[1:], log[2:], strict=False)
        # 主執行緒卡住的那幾格，位移本來就比較大
        if a[1] and b[1] and b[0] - a[0] < 34 and a[0] - z[0] < 34
        and max(abs(b[i] - a[i]) for i in range(2, 6)) > span * 0.45
    ]  # fmt: skip
    check("沒有跳", not jumps, (round(span), jumps))


def test_slow_press_on_the_menu_button_chooses_nothing(stage):
    """電腦卡住時按一下選單按鈕：放開時選單還疊在按鈕上，不能當成選了第一項。"""
    page = stage(next(r for r in PARTS if r[0] == "menu"))
    page.evaluate(
        "window.got = []; document.querySelector('curio-menu').addEventListener('select', e => got.push(e.detail))"
    )
    box = page.locator("curio-menu .k").bounding_box()
    # 按下後卡住 300 毫秒，動畫一格都還沒畫就放開
    page.evaluate("""() => { const k = document.querySelector('curio-menu').shadowRoot.querySelector('.k'); k.addEventListener('pointerdown', e => {
      const t = performance.now(), at = { clientX: e.clientX, clientY: e.clientY, bubbles: true, composed: true, pointerType: 'mouse' }; while (performance.now() - t < 300);
      let n = document.elementFromPoint(e.clientX, e.clientY); while (n.shadowRoot?.elementFromPoint(e.clientX, e.clientY)) n = n.shadowRoot.elementFromPoint(e.clientX, e.clientY); n.dispatchEvent(new PointerEvent('pointerup', at)); }, { once: true }); }""")
    page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.wait_for_timeout(500)
    check("什麼都沒選", page.evaluate("got") == [], page.evaluate("got"))
    check("選單留著", page.evaluate(OPEN) == 1)
    row = page.locator("curio-menu .r").first.bounding_box()
    page.mouse.move(box["x"] + 20, box["y"] + 20)
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    # 按著滑到選項上放開還是可以選
    page.mouse.down()
    page.wait_for_timeout(300)
    page.mouse.move(row["x"] + 40, row["y"] + row["height"] / 2, steps=4)
    page.mouse.up()
    check("滑過去放開就選", lambda: len(page.evaluate("got")) == 1)
