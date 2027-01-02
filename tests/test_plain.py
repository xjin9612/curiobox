"""去掉 AI 味的那幾條：沒有左邊的彩色粗邊、標籤只給例外、整列都能點、對話框裡換頁、圖表不畫出沒有的資料。"""

import json
import re

import pytest
from conftest import files_of
from support import check

PAGE = "<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>:root{{--curio-scheme:{}}}body{{margin:16px;font:16px/1.5 system-ui;background:{}}}</style><script src=effects/core.js></script><script src=components/ui.js></script>{}<script>{}</script>"


@pytest.fixture
def put(open_page, site):
    def open_(body, js="", width=900, scheme="light", contrast=None, **options):
        page = open_page(viewport={"width": width, "height": 800}, **options)
        if contrast:
            page.emulate_media(contrast=contrast)
        names = dict.fromkeys(re.findall(r"<curio-(\w+)", body))
        tags = "".join(f"<script src={f}></script>" for f in dict.fromkeys(f for n in names for f in files_of(n)))  # fmt: skip
        html = PAGE.format(scheme, "#fff" if scheme == "light" else "#14161c", tags + body, js)
        page.route("**/_p.html", lambda r: r.fulfill(body=html, content_type="text/html"))
        page.goto(f"{site}/_p.html")
        page.wait_for_timeout(300)
        return page

    return open_


EDGE = "L => L.map(e => { const s = getComputedStyle(e); return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth, s.borderTopColor === s.borderLeftColor]; })"
TONES = {"info": "資訊", "tip": "提示", "warn": "注意", "danger": "警告", "ok": "完成"}


@pytest.mark.parametrize("scheme", ["light", "dark"])
@pytest.mark.parametrize("contrast", [None, "more"])
def test_no_thick_coloured_edge(put, scheme, contrast):
    page = put(
        "".join(f"<curio-callout tone={t} heading=標題></curio-callout>" for t in TONES)
        + "<curio-alerts></curio-alerts>",
        scheme=scheme,
        contrast=contrast,
    )
    for css in ("curio-callout .box", "curio-alerts .al"):
        for *width, same in page.locator(css).evaluate_all(EDGE):
            check(f"{css} 四邊一樣", len(set(width)) == 1 and same, width)
    # 不看顏色也分得出來：每一種的文字與圖示都不同
    tag = page.locator("curio-callout .tag").all_inner_texts()
    icon = page.locator("curio-callout .ic path").evaluate_all(
        "L => L.map(e => e.getAttribute('d'))"
    )
    check("文字與圖示都不同", tag == list(TONES.values()) and len(set(icon)) == 5, (tag, icon))


TABLE = """const e = document.querySelector('curio-datatable'); e.labels = { cols: [{ name: '訂單' }, { name: '狀態', type: 'state', states: ['已出貨', '晚了一天', '已退貨', ['準備中', 'ok'], ['等補貨', 'warn']]%s }] };
e.data = [['A1', 0], ['A2', 1], ['A3', 2], ['A4', 3], ['A5', 4]];"""
FILLED = (
    "L => L.map(e => [e.textContent, getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'])"
)


def test_only_exceptions_get_a_label(put):
    page = put("<curio-datatable></curio-datatable>", TABLE % "")
    got = dict(page.locator("curio-datatable td .st").evaluate_all(FILLED))
    assert got == {"已出貨": False, "晚了一天": True, "已退貨": True, "準備中": False, "等補貨": True}  # fmt: skip


def test_every_row_can_be_labelled_when_asked(put):
    """要逐筆比對時每一筆都標，正常的用中性色。"""
    page = put("<curio-datatable></curio-datatable>", TABLE % ", mark: 'all'")
    assert all(on for _, on in page.locator("curio-datatable td .st").evaluate_all(FILLED))
    grey = page.locator("curio-datatable td .st").first.evaluate(
        "e => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = getComputedStyle(e).backgroundColor; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; return Math.max(r, g, b) - Math.min(r, g, b); }"
    )
    assert grey < 60


@pytest.mark.parametrize("name", ["admin", "dashboard"])
def test_examples_label_only_the_exceptions(open_page, site, name):
    page = open_page(viewport={"width": 1440, "height": 1000})
    page.goto(f"{site}/examples/{name}.html")
    page.wait_for_selector(":root[data-ready]")
    got = page.locator("curio-datatable td .st").evaluate_all(FILLED)
    marked = [t for t, on in got if on]
    check("有例外，而且不到一半", 0 < len(marked) < len(got) / 2, got)
    check("正常的都沒有底色", not {"正常", "已出貨", "準備中"} & set(marked), marked)


# ---------- 整列都能點 ----------

LINKED = """const e = document.querySelector('curio-datatable'); e.labels = { cols: [{ name: '訂單' }, { name: '客人' }], link: r => '#' + r[0] }; e.data = [['A1', '河邊的小店'], ['A2', '晴日選物']];"""
RECAP = """const e = document.querySelector('curio-recap'); e.items = [{ id: 1, state: 'done', title: '對完帳', at: Date.now(), href: '#A1' }, { id: 2, state: 'need', title: '改報價', note: '今天下班前', actions: ['接受'], href: '#A2' }];"""
CASES = [
    ("datatable", LINKED, "tbody tr:nth-child(1)", "td:nth-child(3)", "#A1"),
    ("recap", RECAP, ".need li", "small", "#A2"),
]


@pytest.mark.parametrize(("name", "js", "row", "blank", "to"), CASES)
def test_whole_row_goes_to_one_place(put, name, js, row, blank, to):
    page = put(f"<curio-{name}></curio-{name}>", js)
    here = lambda: page.evaluate("location.hash")  # noqa: E731
    r, spot = (
        page.locator(f"curio-{name} {row}"),
        page.locator(f"curio-{name} {row} {blank}").first,
    )
    inside = r.locator("input, [data-a]").first
    inside.click()
    page.wait_for_timeout(100)
    check("按裡面的按鈕或勾選框不會觸發整列", here() == "")
    page.goto(page.url.split("#")[0])
    page.wait_for_timeout(300)
    box = spot.bounding_box()
    x, y = box["x"] + 6, box["y"] + box["height"] - 4
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 40, y, steps=5)
    page.mouse.up()
    page.wait_for_timeout(100)
    check("選取文字不會誤觸", here() == "")
    for how in ({"modifiers": ["ControlOrMeta"]}, {"button": "middle"}):
        with page.context.expect_page() as new:
            spot.click(position={"x": 6, "y": box["height"] - 4}, **how)
        check("開在新分頁", new.value.url.endswith(to) and here() == "", new.value.url)
        new.value.close()
    spot.click(position={"x": 6, "y": box["height"] - 4})
    check("整列都能點", lambda: here() == to, here)


@pytest.mark.parametrize(("name", "js", "row", "blank", "to"), CASES)
def test_row_is_one_stop_for_the_keyboard(put, name, js, row, blank, to):
    page = put(f"<curio-{name}></curio-{name}>", js)
    r = page.locator(f"curio-{name} {row}")
    stops = r.evaluate("e => [...e.querySelectorAll('a,button:not([data-a]),[tabindex]')].filter(n => n.tabIndex >= 0).length")  # fmt: skip
    assert stops == 1
    r.locator("a").focus()
    page.keyboard.press("Enter")
    check("Enter 能開", lambda: page.evaluate("location.hash") == to)


def test_table_row_opens_the_panel_once(put):
    """沒有網址、開右側面板的表格也一樣：拖著選字不開，點一下只開一次。"""
    page = put(
        "<curio-datatable panel='#none'></curio-datatable>",
        "window.got = []; document.querySelector('curio-datatable').addEventListener('open', e => got.push(e.detail.index))",
    )
    cell = page.locator("curio-datatable tbody tr td:nth-child(3)").first
    box = cell.bounding_box()
    page.mouse.move(box["x"] + 14, box["y"] + 20)
    page.mouse.down()
    page.mouse.move(box["x"] + 40, box["y"] + 20, steps=4)
    page.mouse.up()
    assert page.evaluate("got") == []
    cell.click()
    page.locator("curio-datatable .go").nth(1).click()
    assert page.evaluate("got") == [0, 1]


# ---------- 對話框裡不再疊對話框 ----------

BOXES = {"dialog": ".o .b", "sheet": ".go", "drawer": ".go"}
OWN = """<curio-{0} {1}><section data-page="配送"><p>送到河岸路</p><input id=who aria-label=收件人><button type=button data-go="付款方式">付款方式</button><button type=button data-done>完成</button></section>
<section data-page="付款方式"><input id=card aria-label=末四碼><button type=button data-back>用這張卡</button></section></curio-{0}>"""
OPEN = "document.querySelectorAll('curio-dialog,curio-sheet,curio-drawer').length && [...document.querySelectorAll('*')].flatMap(e => [e, ...(e.shadowRoot?.querySelectorAll('*') || [])]).filter(e => e.matches('dialog[open]')).length"
DEEP = "() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a?.id || a?.dataset?.go || a?.className || a?.localName; }"


def still(page, host):
    """等打開的動畫停住。"""
    was = None
    for _ in range(40):
        now = host.locator("dialog").bounding_box()
        if now == was:
            return
        was = now
        page.wait_for_timeout(100)


@pytest.mark.parametrize("name", BOXES)
@pytest.mark.parametrize("own", [True, False])
def test_next_step_stays_in_the_same_box(put, name, own):
    page = put(OWN.format(name, "") if own else f"<curio-{name} pages></curio-{name}>")
    host = page.locator(f"curio-{name}")
    first, second = ("#who", "#card") if own else (None, "#pg-a")
    host.locator(BOXES[name]).first.click()
    page.wait_for_timeout(500)
    go, back = page.locator("[data-go]"), host.locator(".bk")
    assert not back.is_visible() and page.evaluate(OPEN) == 1
    if first:
        page.fill(first, "晴")
    still(page, host)
    size = host.locator("dialog").bounding_box()
    go.click()
    page.wait_for_timeout(300)
    assert page.evaluate(OPEN) == 1 and back.is_visible() and not go.is_visible()
    assert "付款方式" in host.locator(".hd h3, .tp b").first.inner_text()
    box = back.bounding_box()
    assert box["x"] - size["x"] < 40 and host.locator("dialog").bounding_box() == size
    page.fill(second, "4242")
    back.click()
    page.wait_for_timeout(300)
    check("焦點回到原本的按鈕", page.evaluate(DEEP) == "付款方式", page.evaluate(DEEP))
    if first:
        assert page.input_value(first) == "晴"
    go.click()
    assert page.input_value(second) == "4242"
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    check("Esc 先回上一頁", go.is_visible() and page.evaluate(OPEN) == 1)
    page.locator("[data-done]").click()
    check("完成就關上", lambda: page.evaluate(OPEN) == 0)


@pytest.mark.parametrize("name", BOXES)
def test_unsaved_question_is_asked_in_the_same_box(put, name):
    page = put(OWN.format(name, "guard"))
    host = page.locator(f"curio-{name}")
    start = host.locator(BOXES[name]).first
    start.click()
    page.wait_for_timeout(500)
    page.keyboard.press("Escape")
    check("沒改過就直接關", lambda: page.evaluate(OPEN) == 0)
    page.wait_for_timeout(400)
    start.click()
    page.wait_for_timeout(500)
    page.fill("#who", "晴")
    page.keyboard.press("Escape")
    ask = host.locator("[role=alertdialog]")
    ask.wait_for()
    assert page.evaluate(OPEN) == 1 and "還沒存" in ask.inner_text()
    page.keyboard.press("Escape")
    check("再按一次 Esc 是繼續編輯", lambda: ask.count() == 0)
    assert page.evaluate(OPEN) == 1 and page.input_value("#who") == "晴"
    check("焦點回到剛剛那一格", page.evaluate(DEEP) == "who", page.evaluate(DEEP))
    page.keyboard.press("Escape")
    ask.wait_for()
    room = ask.locator("form").bounding_box()
    assert room["y"] >= 0 and room["y"] + room["height"] <= 800, room
    ask.locator("button", has_text="放棄修改").click()
    check("放棄就關上", lambda: page.evaluate(OPEN) == 0)


def test_delete_inside_a_box_does_not_stack(put):
    page = put(
        "<curio-sheet size=640><curio-datatable risk=ask></curio-datatable></curio-sheet>",
    )
    page.locator("curio-sheet .go").click()
    page.wait_for_timeout(500)
    page.locator("curio-datatable tbody input").first.click()
    page.locator("curio-datatable .bar .del").click()
    page.locator("[role=alertdialog]").wait_for()
    assert page.evaluate(OPEN) == 1
    page.locator("[role=alertdialog] button", has_text="刪除").click()
    check("刪掉了", lambda: page.locator("curio-datatable tbody tr").count() == 6)
    assert page.evaluate(OPEN) == 1


STACK = {
    "開著的裡面又開一個": ("<dialog id=a>一<dialog id=b>二</dialog></dialog>", "a.showModal(); b.showModal();", 1),
    "內容裡放了另一個": ("<curio-sheet><curio-dialog></curio-dialog></curio-sheet>", "", 1),
    "選單與提示小框不算": ("<dialog id=a><button popovertarget=m>更多</button><div popover id=m>選單</div><curio-menu></curio-menu></dialog>", "a.showModal(); m.showPopover();", 0),
    "兩個各自分開": ("<curio-dialog></curio-dialog><curio-sheet></curio-sheet>", "", 0),
}  # fmt: skip


@pytest.mark.parametrize("case", STACK)
def test_check_finds_a_box_in_a_box(put, site, case):
    body, js, hit = STACK[case]
    page = put("<h1>頁</h1>" + body, js)
    page.add_script_tag(url=f"{site}/rules/page.js")
    found = page.evaluate("pageCheck(['stack'])")
    check("對話框疊對話框", len(found) == hit, found)


# ---------- 圖表不畫出沒有的資料 ----------

DAYS = [
    38,
    41,
    40,
    52,
    61,
    12,
    10,
    44,
    47,
    45,
    58,
    66,
    15,
    9,
    43,
    48,
    51,
    55,
    70,
    18,
    12,
    46,
    49,
    52,
    60,
    72,
    20,
    14,
]
HOLE = [*DAYS[:9], None, *DAYS[10:]]
# 路徑經過的點：C 是曲線，只取終點；L 與 M 是直線的點
POINTS = r"""d => [...d.matchAll(/([MLC])([^MLCZh]+)/g)].map(m => { const n = m[2].trim().split(/[\s,]+/).map(Number); return n.slice(-2); })"""
NAMES = "Array.from({ length: 28 }, (_, i) => `${i + 1} 日`)"


@pytest.mark.parametrize("data", [DAYS, HOLE])
def test_line_has_exactly_the_points_it_was_given(put, data):
    page = put(
        "<curio-series label=騎乘></curio-series>",
        f"const e = document.querySelector('curio-series'); e.labels = {NAMES}; e.data = [['今天', '', {json.dumps(data)}]];",
    )
    page.wait_for_timeout(1200)
    d = page.locator("curio-series .ln").evaluate_all("L => L.map(e => e.getAttribute('d'))")
    pts = [page.evaluate(f"d => ({POINTS})(d)", x) for x in d]
    real = [v for v in data if v is not None]
    check("幾筆就幾個點", sum(map(len, pts)) == len(real), [len(p) for p in pts])
    check("缺一天就斷成兩段", len(d) == (2 if None in data else 1))
    band = page.locator("curio-series .gp")
    check("缺的那天標出來", band.count() == (1 if None in data else 0))
    # 沿著曲線密密地量，任何地方都不能高過或低過相鄰的兩個點
    over = page.locator("curio-series .ln").evaluate_all(
        f"""(L, P) => {{ let worst = 0; for (const e of L) {{ const p = ({POINTS})(e.getAttribute('d')), n = e.getTotalLength(); let k = 0; for (let s = 0; s <= n; s += 1) {{ const q = e.getPointAtLength(s); while (k < p.length - 2 && q.x > p[k + 1][0]) k++; const a = Math.min(p[k][1], p[k + 1][1]), b = Math.max(p[k][1], p[k + 1][1]); worst = Math.max(worst, a - q.y, q.y - b); }} }} return worst; }}""",
        None,
    )
    check("曲線不衝過頭", over < 0.6, over)


def test_missing_day_is_not_zero(put):
    """缺的那天：不是 0，也不把兩邊連起來。"""
    js = f"""const V = {json.dumps(HOLE)}, $ = s => document.querySelector(s);
      $('curio-kpi').data = V; $('curio-spark').items = [['訪客', V]]; $('curio-bars').data = V.slice(0, 12).map((v, i) => [i + 1 + ' 日', v]);
      $('curio-charts').data = V.slice(6, 12).map((v, i) => [i + 7 + ' 日', v]); $('curio-dayring').data = V.slice(0, 24); $('curio-heatmap').data = Array.from({{ length: 168 }}, (_, i) => i === 9 ? null : 5);"""
    page = put(
        "<curio-kpi label=騎乘 value=20></curio-kpi><curio-spark></curio-spark><curio-bars></curio-bars><curio-charts></curio-charts><curio-dayring></curio-dayring><curio-heatmap></curio-heatmap>",
        js,
    )
    page.wait_for_timeout(1500)
    for name, css in (("kpi", ".sp path:not([class])"), ("spark", ".r .ln")):
        d = page.locator(f"curio-{name} {css}").evaluate_all(
            "L => L.map(e => e.getAttribute('d')).join(' ')"
        )
        pts = page.evaluate(f"d => ({POINTS})(d)", d)
        check(f"{name} 有 27 個點、分兩段", len(pts) == 27 and d.count("M") == 2, d)
        check(f"{name} 沒有碰到第 10 天", 9 not in [round(p[0]) for p in pts], pts)
        check(f"{name} 標出缺的那天", page.locator(f"curio-{name} .gp").count() == 1)
    bar = page.locator("curio-bars button").nth(9)
    check(
        "長條不畫出來",
        bar.locator("i").evaluate("e => getComputedStyle(e).visibility") == "hidden",
    )
    check("長條寫沒有資料", "沒有資料" in bar.locator(".u").text_content())
    check(
        "換圖不畫出來",
        page.locator("curio-charts path").nth(3).evaluate("e => getComputedStyle(e).visibility")
        == "hidden",
    )
    ring = page.locator("curio-dayring")
    check("整圈還是 24 格", ring.locator(".bar").count() == 24)
    check("那一格是空的", "nil" in ring.locator(".bar").nth(9).get_attribute("class"))
    ring.locator(".o").focus()
    page.keyboard.press("Home")
    for _ in range(9):
        page.keyboard.press("ArrowRight")
    check(
        "讀出沒有資料",
        "沒有資料" in ring.locator(".o").get_attribute("aria-valuetext")
        and ring.locator(".v b").inner_text() == "—",
    )
    cell = page.locator("curio-heatmap .g i")
    check("熱力圖標出來", [i for i in range(168) if "nil" in (cell.nth(i).get_attribute("class") or "")] == [9])  # fmt: skip
    check("總計不受影響", page.locator("curio-heatmap .f b").inner_text() == "835")


def test_deploy_only_marks_the_exceptions(put):
    page = put("<curio-deploy></curio-deploy>")
    q = page.locator("curio-deploy")
    states = q.locator(".st em")
    check("四邊一樣，沒有左邊的彩色粗邊", q.locator(".st").first.evaluate("e => getComputedStyle(e, '::before').content") == "none")  # fmt: skip
    tiny = states.evaluate_all("L => L.every(e => e.offsetWidth <= 1 && e.offsetHeight <= 1)")
    check("全部完成時不再逐張寫", tiny)
    check("唸得出每一張的狀態", page.get_by_role("button", name="完成").count() == 4)
    q.locator(".fail").click()
    check("停在失敗", lambda: "部署失敗" in q.locator(".badge").inner_text())
    ink = q.evaluate("e => Object.fromEntries([...e.root.querySelectorAll('.st')].map(b => [b.dataset.s, getComputedStyle(b.querySelector('em')).color]))")  # fmt: skip
    check("完成與等待用一般顏色，失敗不同色", ink["done"] == ink["wait"] != ink["fail"], ink)
    check("失敗看得到", q.locator(".st[data-s=fail] em").inner_text() == "失敗")


def test_deploy_with_a_failure_and_one_still_running(put):
    page = put("<curio-deploy></curio-deploy>")
    q = page.locator("curio-deploy")
    q.evaluate("e => { e.items = [['甲', '1s', 'fail'], ['乙', '2s', 'run']]; }")
    q.locator(".st").nth(1).click()
    check("兩種狀態都標出來", q.locator(".st em").all_inner_texts() == ["失敗", "進行中"])
    check("上面說失敗", "部署失敗" in q.locator(".badge").inner_text())
    check("選得到第二張", q.locator(".st").nth(1).get_attribute("aria-pressed") == "true")
