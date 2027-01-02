"""共用細節：按下縮一點、換步驟的方向、圖片由模糊變清楚、圖示的重心、長號碼、貼角的按鈕、晃滑鼠找游標。"""

import base64
import re

import pytest
from conftest import ROOT
from support import check
from test_data import blank as blank

SCALE = "b => +getComputedStyle(b).scale || 1"


# ---------- 按下 ----------


@pytest.mark.parametrize("name, part", [("dialog", ".b"), ("stepper", ".x")])
def test_press_shrinks(blank, name, part):
    page, _ = blank(name, f"<p id=near>旁邊</p><curio-{name}></curio-{name}>")
    b = page.locator(f"curio-{name} {part}").first
    near = "document.querySelector('#near').getBoundingClientRect().toJSON()"
    was = page.evaluate(near)
    r = b.bounding_box()
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    page.mouse.down()
    page.wait_for_timeout(100)
    check("按住時縮小", abs(b.evaluate(SCALE) - 0.97) < 0.006, b.evaluate(SCALE))
    check("旁邊沒有動", page.evaluate(near) == was)
    page.mouse.move(5, 5)
    page.mouse.up()
    check("放開彈回", lambda: b.evaluate(SCALE) == 1)
    b.focus()
    page.keyboard.down("Space")
    check("空白鍵也算", lambda: b.evaluate(SCALE) < 0.98)
    page.keyboard.up("Space")


def test_press_ignores_disabled_and_calm(open_page, site, blank):
    page, _ = blank("stepper", "<curio-stepper value='0' min='0'></curio-stepper>")
    page.emulate_media(reduced_motion="reduce")
    b = page.locator("curio-stepper .x").last
    b.hover()
    page.mouse.down()
    page.wait_for_timeout(60)
    check("減少動態時不縮", b.evaluate(SCALE) == 1)
    check("改用變色", "brightness" in b.evaluate("b => getComputedStyle(b).filter"))
    page.mouse.up()
    page.emulate_media(reduced_motion="no-preference")
    b.evaluate("b => { b.disabled = true; }")
    b.hover(force=True)
    page.mouse.down()
    page.wait_for_timeout(100)
    check("停用時不動", b.evaluate(SCALE) == 1)
    page.mouse.up()


# ---------- 換步驟 ----------

SIDE = "e => { const p = [...e.root.querySelectorAll('.tx>div')].find(d => !d.inert); return new DOMMatrix(getComputedStyle(p).transform).m41; }"


@pytest.mark.parametrize("dir_, sign", [("ltr", 1), ("rtl", -1)])
def test_steps_slide_the_right_way(blank, dir_, sign):
    page, _ = blank("welcome", f"<div dir={dir_}><curio-welcome></curio-welcome></div>")
    host = page.locator("curio-welcome")
    first = host.evaluate(
        "async e => { e.root.querySelector('.nx').click(); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return ("
        + SIDE
        + ")(e); }"
    )
    check("下一步的來向", first * sign > 5, first)
    check("停在正中間", lambda: host.evaluate(SIDE) == 0)
    back = host.evaluate(
        "async e => { e.root.querySelector('.bk').click(); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return ("
        + SIDE
        + ")(e); }"
    )
    check("上一步反過來", back * sign < -5, back)
    title = "e => e.root.activeElement?.textContent"
    check("焦點到新標題", lambda: "丟進來" in (host.evaluate(title) or ""), host.evaluate(title))


def test_quick_steps_carry_on(blank):
    """換到一半又按，從當下的位置接著走，不會跳。"""
    page, _ = blank("welcome", "<curio-welcome></curio-welcome>")
    jump = page.locator("curio-welcome").evaluate(
        """async e => { const P = [...e.root.querySelectorAll('.tx>div')], at = () => P.map(p => new DOMMatrix(getComputedStyle(p).transform).m41), seen = () => P.map(p => +getComputedStyle(p).opacity * (getComputedStyle(p).visibility === 'visible'));
        e.root.querySelector('.nx').click(); await new Promise(r => setTimeout(r, 70)); const a = seen(); e.root.querySelector('.bk').click(); await new Promise(requestAnimationFrame); const b = seen(); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }"""
    )
    check("沒有突然變化", jump < 0.35, jump)


# ---------- 圖片 ----------

DOT = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)
PIC = """html => { class T extends Curio.Effect { static html = '<style>div{width:300px}img{width:100%;height:auto;display:block}</style><div>' + html + '</div><p>下面的字</p>'; mount() {} } if (!customElements.get('curio-t')) Curio.define('curio-t', T); const e = document.createElement('curio-t'); document.body.append(e); return e; }"""


def test_picture_holds_its_place(blank):
    page, _ = blank("button")
    go = []
    page.route("**/slow.png", lambda r: go.append(r))
    page.evaluate(
        f"({PIC})(Curio.pic({{ src: '/slow.png', w: 400, h: 200, small: 'data:image/png;base64,AAAA', color: '#336699' }}, '湖'))"
    )
    img = page.locator("curio-t img")
    check("先佔好位置", lambda: img.bounding_box()["height"] == 150, img.bounding_box())
    style = img.evaluate("i => getComputedStyle(i).background")
    check("底下先鋪顏色與小圖", "51, 102, 153" in style and "data:image" in style, style)
    was = page.locator("curio-t p").bounding_box()["y"]
    page.wait_for_timeout(150)
    go[0].fulfill(
        body='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"/>',
        content_type="image/svg+xml",
    )
    check("載到時從模糊開始", lambda: img.evaluate("i => i.getAnimations().length") == 1)
    check("下面沒有動", page.locator("curio-t p").bounding_box()["y"] == was)
    check("看清楚後拿掉底", lambda: not img.evaluate("i => i.style.background"))
    page.evaluate(f"({PIC})(Curio.pic('/slow.png', '湖'))")


def test_known_picture_does_not_flash(blank):
    page, _ = blank("button")
    page.route("**/quick.png", lambda r: r.fulfill(body=DOT, content_type="image/png"))
    page.evaluate(
        "() => { window.blurs = 0; const a = Element.prototype.animate; Element.prototype.animate = function (...x) { blurs++; return a.apply(this, x); }; }"
    )
    for _ in range(2):
        page.evaluate(f"({PIC})(Curio.pic('/quick.png', '湖'))")
        page.wait_for_timeout(200)
    check("第二次直接顯示", page.evaluate("blurs") <= 1, page.evaluate("blurs"))


def test_missing_picture_can_retry(blank):
    page, _ = blank("button")
    ok = []
    page.route(
        "**/lost.png",
        lambda r: r.fulfill(body=DOT, content_type="image/png") if ok else r.fulfill(status=404),
    )
    page.evaluate(f"({PIC})(Curio.pic({{ src: '/lost.png', w: 300, h: 200 }}, '山上的湖'))")
    box = page.locator("curio-t .nopic")
    check("寫出是什麼圖", lambda: "山上的湖" in box.inner_text())
    check("位置沒有變", abs(box.bounding_box()["height"] - 200) < 1, box.bounding_box())
    ok.append(1)
    box.get_by_role("button").click()
    check("重試後看得到", lambda: page.locator("curio-t img").evaluate("i => i.naturalWidth") == 1)


@pytest.mark.parametrize("bad", ["x') url(/evil.png", 'x"><b id=bad>', "%", "javascript:alert(1)"])
def test_small_picture_is_not_trusted(blank, bad):
    page, _ = blank("button")
    seen = []
    page.on("request", lambda r: seen.append(r.url))
    page.evaluate(
        "([make, s]) => eval(make)(Curio.pic({ src: 'data:image/png;base64,AAAA', small: s }, 'a'))",
        [PIC, bad],
    )
    page.wait_for_timeout(200)
    check("沒有連到別處", not [u for u in seen if u.endswith("/evil.png") and "%20" not in u], seen)
    check("沒有變成標籤", page.locator("curio-t #bad").count() == 0)


# ---------- 圖示 ----------

INK = """() => Object.keys(Curio.GLYPH).map(n => { const k = 16, c = Object.assign(document.createElement('canvas'), { width: 24 * k, height: 24 * k }), x = c.getContext('2d'), t = document.createElement('template'); t.innerHTML = Curio.icon(n); const s = t.content.firstChild, v = s.getAttribute('viewBox').split(' ').map(Number);
  x.scale(k, k); x.translate(-v[0], -v[1]); x.lineWidth = 1.8; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(s.firstChild.getAttribute('d'))); const d = x.getImageData(0, 0, 24 * k, 24 * k).data; let a = 0, b = 0, w = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const q = (i - 3) / 4; w += d[i]; a += d[i] * (q % (24 * k)); b += d[i] * Math.floor(q / (24 * k)); }
  return [n, a / w / k / 24 - .5, b / w / k / 24 - .5]; })"""


def test_icons_look_centred(blank):
    page, _ = blank("button")
    off = [
        (n, round(x, 3), round(y, 3))
        for n, x, y in page.evaluate(INK)
        if (x * x + y * y) ** 0.5 > 0.04
    ]
    check("重心離中心不超過 4%", not off, off)


# ---------- 長號碼 ----------


@pytest.mark.parametrize(
    "kind, raw, value, text",
    [
        ("phone", "0912345678", "0912345678", "0912 345 678"),
        ("phone", "+886-912-345-678", "0912345678", "0912 345 678"),
        ("phone", "（０２）２３４５－６７８９", "0223456789", "02 2345 6789"),
        ("phone", "886 2 2345 6789", "0223456789", "02 2345 6789"),
        ("phone", "03-3123456", "033123456", "03 312 3456"),
        ("phone", "049-2345678", "0492345678", "049 234 5678"),
        ("phone", "02-2345-6789 轉 12", "0223456789#12", "02 2345 6789 #12"),
        ("phone", "+81 90 1234 5678", "+819012345678", None),
        ("card", "4242-4242-4242-4242", "4242424242424242", "4242 4242 4242 4242"),
        ("card", "378282246310005", "378282246310005", "3782 822463 10005"),
        ("taxid", "1234 5675", "12345675", "1234 5675"),
    ],
)
def test_tidy(blank, kind, raw, value, text):
    page, _ = blank("field")
    got = page.evaluate("([v, k]) => Curio.tidy(v, k)", [raw, kind])
    check("收得下", got["why"] == "" and got["value"] == value, got)
    check("分組", text is None or got["text"] == text, got)


@pytest.mark.parametrize(
    "kind, raw, why",
    [
        ("phone", "0912 345", "還差 3 碼"),
        ("phone", "09123456789", "多了 1 碼"),
        ("phone", "912345678", "少了 0"),
        ("phone", "0912abc678", "「abc」"),
        ("card", "4242 4242", "還差 8 碼"),
        ("card", "4242424242424241", "對不起來"),
        ("taxid", "1234567", "還差 1 碼"),
        ("taxid", "12345678", "對不起來"),
    ],
)
def test_tidy_never_drops_anything(blank, kind, raw, why):
    page, _ = blank("field", f"<form><curio-field name='x' type='{kind}'></curio-field></form>")
    got = page.evaluate("([v, k]) => Curio.tidy(v, k)", [raw, kind])
    check("說出缺什麼", why in got["why"], got)
    check("原文一個字都沒少", got["value"] == raw and got["text"] == raw, got)
    i = page.locator("curio-field input")
    i.click()
    i.press_sequentially(raw)
    i.blur()
    check("欄位說明", lambda: why in page.locator("curio-field small").inner_text())
    check("擋下送出", not page.evaluate("document.querySelector('form').checkValidity()"))


@pytest.mark.parametrize("look", ["", "look=porcelain"])
def test_typing_groups_without_moving_the_caret(blank, site, look):
    page, _ = blank(
        "field", f"<form><curio-field {look} name='x' type='card'></curio-field></form>"
    )
    if look:
        page.add_script_tag(url=f"{site}/looks/field/porcelain.js")
        page.wait_for_selector("curio-field .k")
    i = page.locator("curio-field input")
    at = "i => [i.value, i.selectionStart]"
    i.click()
    i.press_sequentially("424242424")
    check("邊打邊分", i.evaluate(at) == ["4242 4242 4", 11], i.evaluate(at))
    i.evaluate("i => i.setSelectionRange(3, 3)")
    page.keyboard.type("9")
    check("從中間插入", i.evaluate(at) == ["4249 2424 24", 4], i.evaluate(at))
    page.keyboard.press("Backspace")
    check("刪除", i.evaluate(at) == ["4242 4242 4", 3], i.evaluate(at))
    i.evaluate("i => i.setSelectionRange(5, 5)")
    page.keyboard.press("Backspace")
    check("刪到空格時刪掉旁邊的數字", i.evaluate(at)[0] == "4244 2424", i.evaluate(at))
    value = page.evaluate("new FormData(document.querySelector('form')).get('x')")
    check("還沒打完就照原樣", value.replace(" ", "") == "42442424", value)
    i.fill("4242424242424242")
    sent = page.evaluate("new FormData(document.querySelector('form')).get('x')")
    check("送出沒有空格", sent == "4242424242424242", sent)
    copied = i.evaluate(
        "i => { i.select(); const d = new DataTransfer(); i.dispatchEvent(new ClipboardEvent('copy', { clipboardData: d, bubbles: true, cancelable: true })); return d.getData('text/plain'); }"
    )
    check("複製沒有空格", copied == "4242424242424242", copied)


def test_composing_is_left_alone(blank):
    page, _ = blank("field", "<curio-field type='phone'></curio-field>")
    kept = page.locator("curio-field input").evaluate(
        "i => { i.focus(); i.value = '09123456'; i.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true })); return i.value; }"
    )
    check("組字中不整理", kept == "09123456", kept)


def test_digits_copy(open_page, site):
    page = open_page(permissions=["clipboard-read", "clipboard-write"])
    page.goto(f"{site}/?only=digits")
    host = page.locator("curio-digits")
    host.scroll_into_view_if_needed()
    rows = host.locator(".r")
    check("卡號先遮住", "•" in rows.nth(0).inner_text() and "4242" in rows.nth(0).inner_text())
    host.get_by_role("button", name="顯示完整的付款卡號").click()
    check("打開看得到", lambda: "•" not in rows.nth(0).inner_text())
    rows.nth(1).click()
    check(
        "複製沒有空格",
        lambda: page.evaluate("navigator.clipboard.readText()") == "0912345678",
    )
    check("一碼一碼唸", "0 9 1 2，3 4 5" in rows.nth(1).locator(".sr").text_content())


# ---------- 貼角的按鈕 ----------


def test_corner_button_reaches_the_edge(blank):
    page, _ = blank("speeddial", "<curio-speeddial fixed></curio-speeddial>")
    page.wait_for_timeout(200)
    page.mouse.click(759, 699)
    check("甩到最角落點得到", lambda: page.locator("curio-speeddial .dial.open").count() == 1)


def test_sheet_close_reaches_the_corner(blank):
    page, _ = blank("sheet", "<curio-sheet></curio-sheet>")
    page.locator("curio-sheet .go").click()
    page.wait_for_timeout(700)
    page.mouse.click(759, 1)
    check("關掉", lambda: not page.locator("curio-sheet dialog").evaluate("d => d.open"))


# ---------- 找游標 ----------


@pytest.fixture
def locate(open_page, site):
    def open_(**options):
        page = open_page(viewport={"width": 900, "height": 700}, **options)
        page.route(
            "**/_l.html",
            lambda r: r.fulfill(
                body="<!doctype html><meta charset=utf-8><button style='margin:300px 400px' onclick='window.hit=(window.hit||0)+1'>點我</button><script src=effects/core.js></script><script src=effects/locate.js></script><curio-locate page></curio-locate><script>document.querySelector('curio-locate').addEventListener('found',()=>{window.found=(window.found||0)+1})</script>",
                content_type="text/html",
            ),
        )
        page.goto(f"{site}/_l.html")
        return page

    return open_


def shake(page, times, span=140, pause=9, held=False):
    page.mouse.move(400, 320)
    if held:
        page.mouse.down()
    for k in range(times * 2):
        to = 400 + (span if k % 2 == 0 else -span)
        for s in range(1, 5):
            page.mouse.move(
                400 + (to - 400) * s / 4 if k == 0 else (800 - to) + (to - 400) * 2 * s / 4, 320
            )
            page.wait_for_timeout(pause)
    if held:
        page.mouse.up()


BIG = "() => getComputedStyle(document.querySelector('curio-locate').shadowRoot.querySelector('.big')).visibility === 'visible'"


def test_shaking_finds_the_cursor(locate):
    page = locate()
    shake(page, 4)
    check("放大", page.evaluate(BIG))
    page.mouse.move(425, 312)
    page.mouse.click(425, 312)
    check("點擊照常", page.evaluate("window.hit") == 1)
    check("半秒內縮回", lambda: not page.evaluate(BIG), timeout=1.2)


@pytest.mark.parametrize(
    "how", [{"times": 1}, {"times": 4, "span": 12}, {"times": 4, "held": True}, {"times": 3, "pause": 130}],
    ids=["只來回一次", "抖得很短", "按著拖曳", "慢慢來回"],
)  # fmt: skip
def test_normal_moves_do_nothing(locate, how):
    page = locate()
    shake(page, **how)
    check("沒有觸發", page.evaluate("window.found") is None)


def test_ctrl_shows_the_cursor(locate):
    page = locate(reduced_motion="reduce")
    page.mouse.move(300, 200)
    page.keyboard.press("Control+c")
    page.wait_for_timeout(80)
    check("組合鍵不算", not page.evaluate(BIG))
    page.keyboard.press("Control")
    check("單獨按就標出來", lambda: page.evaluate(BIG))
    at = page.evaluate(
        "() => { const r = document.querySelector('curio-locate').shadowRoot.querySelector('.big path').getBoundingClientRect(); return [r.left, r.top, r.height]; }"
    )
    check("箭尖對準", abs(at[0] - 300) < 6 and abs(at[1] - 200) < 6 and at[2] > 60, at)


def test_header_lists_new_field_types():
    head = (ROOT / "components/field.js").read_text(encoding="utf-8").split("\n")[0]
    check("寫在用法裡", all(re.search(rf"\b{t}\b", head) for t in ("phone", "card", "taxid")), head)
