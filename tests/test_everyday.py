"""可增減的欄位列、通知中心、QR code、一維條碼。"""

import hashlib
import io
import itertools
import re

import pytest
from conftest import files_of
from PIL import Image
from support import check


@pytest.fixture
def put(open_page, site):
    def open_(html, items=None, before="", **options):
        name = html.split("curio-")[1].split()[0].split(">")[0]
        page = open_page(
            **{
                "viewport": {"width": 800, "height": 900},
                "permissions": ["clipboard-read", "clipboard-write"],
                **options,
            }
        )
        files = ("effects/core.js", "components/ui.js", *files_of(name))
        body = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{margin:16px}</style><form></form>"
        body += "".join(f"<script src={f}></script>" for f in files)
        page.route("**/_every.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_every.html")
        page.evaluate(
            "([html, name, items, before]) => { const t = document.createElement('template'); t.innerHTML = html; const e = t.content.querySelector('curio-' + name); document.adoptNode(t.content); if (items) e.items = items; new Function('e', before)(e); const f = document.querySelector('form'); f.onsubmit = v => v.preventDefault(); window.log = []; f.addEventListener('change', v => v.detail && log.push(v.detail)); f.addEventListener('open', v => log.push(v.detail)); f.append(t.content); }",
            [html, name, items, before],
        )
        page.wait_for_timeout(150)
        return page, page.locator(f"curio-{name}")

    return open_


SENT = "() => [...new FormData(document.querySelector('form'))]"
TWO = [{"item": "濾紙", "qty": 3, "price": 180}, {"item": "手沖壺", "qty": 1, "price": 3280}]


# ---------- 欄位列 ----------


def test_rows_add_and_remove(put):
    page, e = put('<curio-rows name="x"></curio-rows>', TWO)
    focus = "e => [e.root.activeElement.dataset.n, e.root.activeElement.closest('.r')?.getAttribute('aria-label')]"
    e.locator(".ad").click()
    check("焦點到新的一列", e.evaluate(focus) == ["item", "第 3 列"], e.evaluate(focus))
    page.keyboard.type("秤")
    e.locator(".rm").nth(1).click()
    check("焦點到補上來的那一列", e.evaluate(focus) == ["item", "第 2 列"], e.evaluate(focus))
    check("送出照畫面的順序", page.evaluate(SENT) == [["x_item", "濾紙"], ["x_item", "秤"], ["x_qty", "3"], ["x_qty", ""], ["x_price", "180"], ["x_price", ""]], page.evaluate(SENT))  # fmt: skip
    e.locator(".undo1").click()
    check("救回原位", e.evaluate("e => e.pack().item") == ["濾紙", "手沖壺", "秤"])
    e.locator(".rm").last.click()
    check("刪最後一列時焦點往上", e.evaluate(focus) == ["item", "第 2 列"], e.evaluate(focus))


def test_rows_limits(put):
    _, e = put('<curio-rows min="2" max="3"></curio-rows>', TWO)
    e.locator(".rm").first.click()
    check("最少幾列", e.locator(".r").count() == 2 and "至少要留 2 列" in e.locator(".m").inner_text())  # fmt: skip
    e.locator(".cp").first.click()
    check("複製放在下面", e.evaluate("e => e.pack().item") == ["濾紙", "濾紙", "手沖壺"])
    e.locator(".ad").click()
    check("最多幾列", e.locator(".r").count() == 3 and "最多 3 列" in e.locator(".m").inner_text())


def test_rows_errors_stay_with_their_row(put):
    page, e = put(
        "<curio-rows></curio-rows>",
        [{"item": "濾紙", "qty": 0}, {"item": "", "qty": 2}, {"item": "濾紙", "qty": 1}],
        "e.check = (r, i, all) => ({ item: all.findIndex(x => x.item === r.item) < i ? '跟前面重複' : '' })",
    )
    check("一開始不罵人", "".join(e.locator(".c small").all_inner_texts()) == "")
    page.evaluate("document.querySelector('form').requestSubmit()")
    told = [r.locator(".c small").all_inner_texts() for r in e.locator(".r").all()]
    check("各說各的", told == [["", "最少 1", ""], ["品項還沒填", "", ""], ["跟前面重複", "", ""]], told)  # fmt: skip
    check("說是第幾列", e.evaluate("e => e.validationMessage") == "第 1 列：最少 1")
    e.locator("[data-n=qty]").first.fill("2")
    check("改好就消失", e.locator(".r").first.locator(".c small").nth(1).inner_text() == "")


@pytest.mark.parametrize("how", ["mouse", "keyboard"])
def test_rows_reorder(put, how):
    page, e = put("<curio-rows></curio-rows>", [*TWO, {"item": "秤", "qty": 1}])
    if how == "mouse":
        b = e.locator(".h").first.bounding_box()
        x, y = b["x"] + 20, b["y"] + 20
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x, y + 60, steps=4)
        page.mouse.move(x, y + 140, steps=4)
        page.mouse.up()
    else:
        e.locator(".h").first.focus()
        page.keyboard.press("ArrowDown")
        page.keyboard.press("ArrowDown")
    check("移到最後", e.evaluate("e => e.pack().item") == ["手沖壺", "秤", "濾紙"], e.evaluate("e => e.pack().item"))  # fmt: skip
    check("焦點跟著走", e.evaluate("e => e.root.activeElement.closest('.r').getAttribute('aria-label')") == "第 3 列")  # fmt: skip


def test_rows_paste_from_a_sheet(put):
    page, e = put('<curio-rows max="4"></curio-rows>', TWO)
    page.evaluate(
        "navigator.clipboard.writeText('磅秤\\t2\\t1,200\\n濾杯\\t1\\t450\\n杯子\\t6\\t90\\n湯匙\\t1\\t20')"
    )
    e.locator("[data-n=item]").nth(1).click()
    page.keyboard.press("Control+v")
    check("往下填，放不下的說出來", lambda: e.evaluate("e => e.pack().item") == ["濾紙", "磅秤", "濾杯", "杯子"], lambda: e.evaluate("e => e.pack().item"))  # fmt: skip
    check("千分位拿掉", e.evaluate("e => e.pack().price[1]") == "1200")
    check("說少了幾列", "另外 1 列放不下" in e.locator(".m").inner_text())
    e.locator(".undo1").click()
    check("整批復原", e.evaluate("e => e.pack().item") == ["濾紙", "手沖壺"])


def test_rows_own_fields(put):
    page, e = put(
        '<curio-rows name="p" min="0"></curio-rows>',
        [{"mail": "a@b", "role": "看"}],
        "e.fields = [{ name: 'mail', label: '信箱', type: 'email', wide: 2 }, { name: 'role', label: '權限', options: ['看', '改'] }]",
    )
    check("自己的欄位", e.locator("select").input_value() == "看")
    check("照型別檢查", e.evaluate("e => e.flaw()") == "第 1 列：信箱不完整")
    e.locator(".rm").click()
    check("可以一列都沒有", page.evaluate(SENT) == [] and e.evaluate("e => e.checkValidity()"))
    check("焦點到新增鈕", e.evaluate("e => e.root.activeElement.className").endswith("ad"))


# ---------- 通知中心 ----------


def test_inbox_counts_and_groups(put):
    page, e = put("<curio-inbox></curio-inbox>")
    check("鈴鐺唸得出幾則", e.locator(".bell").get_attribute("aria-label") == "通知，5 則未讀")
    e.locator(".bell").click()
    page.wait_for_timeout(300)
    check("同一類合成一則", e.locator("li").count() == 3 and "還有 2 則" in e.locator(".g").inner_text())  # fmt: skip
    e.locator(".g").click()
    check("攤開", e.locator("li").count() == 5)
    e.locator(".g").click()
    e.locator(".k").first.click()
    check("合起來的一次標掉", e.evaluate("e => e.unread") == 2 and page.evaluate("log.at(-1).ids") == ["1", "2", "3"], page.evaluate("log"))  # fmt: skip
    check("剛標掉的先留在原地", e.locator("li").count() == 3)
    check("藍點跟著熄掉", "un" not in e.locator("li").first.get_attribute("class"))
    e.locator(".all").click()
    check("全部標掉", e.evaluate("e => e.unread") == 0 and e.locator(".n").inner_text() == "")
    e.locator("curio-segment button").nth(1).click()
    check("全部裡看得到", e.locator("li").count() == 4)
    e.locator("curio-segment button").nth(0).click()
    check("未讀是空的", "都看完了" in e.locator(".ls").inner_text())


def test_inbox_opens_the_source(put):
    items = [
        {"id": "a", "title": "有人留言", "href": "#comment-3", "time": 1798000000000},
        {"id": "b", "title": "壞網址", "href": "javascript:alert(1)", "time": 1797000000000},
    ]
    page, e = put("<curio-inbox inline></curio-inbox>", items)
    check("危險的網址不連", e.locator("a.o").count() == 1)
    e.locator("a.o").click()
    check("跳過去", page.url.endswith("#comment-3"))
    check("順便標成已讀", e.evaluate("e => e.unread") == 1)
    check("通知外面", page.evaluate("log.at(-1).id") == "a", page.evaluate("log"))


def test_inbox_shares_with_toasts(put):
    page, e = put("<curio-inbox toasts='#t'></curio-inbox>", [["備份完成", "花了 3 分", "#e09f3e"]])
    check("看得懂同一種資料", e.evaluate("e => e.unread") == 1)
    page.evaluate(
        "() => { window.got = []; const t = document.createElement('div'); t.id = 't'; t.push = x => got.push(x); document.body.append(t); document.querySelector('curio-inbox').push({ title: '有新訂單', text: '兩包豆子', color: '#2a9d8f' }); }"
    )
    check("兩邊都有", page.evaluate("got") == [["有新訂單", "兩包豆子", "#2a9d8f"]] and e.evaluate("e => e.unread") == 2)  # fmt: skip


def test_inbox_failed_save_goes_back(put):
    _, e = put(
        "<curio-inbox inline></curio-inbox>",
        None,
        "e.save = async () => { throw new Error('伺服器忙線中'); }",
    )
    e.locator(".all").click()
    check("退回未讀", lambda: e.evaluate("e => e.unread") == 5)
    check("說原因", "伺服器忙線中" in e.locator(".s[role=status]").inner_text())


def test_inbox_late_failure_keeps_the_newer_choice(put):
    page, e = put(
        "<curio-inbox inline></curio-inbox>",
        [{"id": "a", "title": "一則", "time": 1798000000000}],
        "window.jobs = []; e.save = () => new Promise((ok, no) => jobs.push([ok, no]));",
    )
    for _ in range(3):
        e.locator(".k").first.click()
    page.evaluate("jobs[0][1](new Error('逾時'))")
    page.wait_for_timeout(50)
    check("最後一次按的算數", e.evaluate("e => e.unread") == 0, e.evaluate("e => e.unread"))


@pytest.mark.parametrize("time", ["壞掉", "", None, "0", "x 5", "2027-13-40T09:00"])
def test_inbox_says_when_the_time_is_unknown(put, time):
    _, e = put("<curio-inbox inline></curio-inbox>", [{"id": 1, "title": "來信", "time": time}])
    said = e.locator("curio-ago button").inner_text()
    check("不亂寫日期", said == "時間不明", said)


def test_inbox_many(put):
    items = [{"id": i, "title": f"第 {i} 則", "time": 1798000000000 - i} for i in range(240)]
    _, e = put("<curio-inbox inline></curio-inbox>", items)
    check("超過 99 寫 99+", e.locator(".n").text_content() == "99+")
    check("先放三十則", e.locator("li[data-id]").count() == 30)
    e.locator(".mr").click()
    check("再看三十則，焦點接著走", e.locator("li[data-id]").count() == 60 and "第 30 則" in e.evaluate("e => e.root.activeElement.textContent"))  # fmt: skip


# ---------- QR code ----------

# 每一版各一個裝滿的，指紋是用獨立的解碼器確認掃得到之後記下來的
SEALS = {
    "L": (2953, "ef97d3f5edfba604"),
    "M": (2331, "454a0ddfcaec1563"),
    "Q": (1663, "0f096371e63fa515"),
    "H": (1273, "31a8971384a7c65f"),
}


@pytest.mark.parametrize("level", SEALS)
def test_qr_every_version(put, level):
    page, _ = put("<curio-qrcode></curio-qrcode>")
    top, seal = SEALS[level]
    rows = page.evaluate(
        "l => { const out = []; let n = 1; for (let v = 1; v <= 40; v++) { let q; for (;;) { q = Curio.qr('a'.repeat(n + 1), { level: l }); if (!q || q.version > v) break; n++; } q = Curio.qr('a'.repeat(n), { level: l }); out.push(Array.from({ length: q.size * q.size }, (_, i) => +q.dark(i % q.size, Math.floor(i / q.size))).join('')); } return [n, out]; }",
        level,
    )
    check("最多放幾個字", rows[0] == top, rows[0])
    got = hashlib.sha256("|".join(rows[1]).encode()).hexdigest()[:16]
    check("四十版都沒變", got == seal, got)
    check("再多一個字就放不下", page.evaluate("([l, n]) => Curio.qr('a'.repeat(n), { level: l }) === null", [level, top + 1]))  # fmt: skip


def test_qr_stays_scannable(put):
    page, e = put('<curio-qrcode color="#ffee88" icon="茶"></curio-qrcode>')
    check("太淡的顏色換掉", "太淡" in e.locator(".m").inner_text() and "#ffee88" not in e.evaluate("e => e.svg()"))  # fmt: skip
    check("放圖示就用最耐壞的一級", e.evaluate("e => e.code.level") == "H")
    page.emulate_media(color_scheme="dark")
    page.evaluate("document.documentElement.style.cssText = 'color-scheme:dark;--curio-scheme:dark;background:#000'")  # fmt: skip
    im = Image.open(io.BytesIO(e.locator("div.q").screenshot())).convert("L")
    w, h = im.size
    check("深色頁面上底還是白的", im.getpixel((w // 2, 6)) > 250 and im.getpixel((6, h // 2)) > 250)
    e.evaluate("e => e.setAttribute('value', '長'.repeat(2000))")
    check("太長就說", lambda: "太長" in e.locator("div.q").inner_text())
    check("不能下載空的", e.locator("[data-t=png]").is_disabled())


@pytest.mark.parametrize("kind", ["svg", "png"])
def test_qr_download(put, kind):
    page, e = put('<curio-qrcode label="掃碼/看 菜單" icon="cart"></curio-qrcode>')
    asked = []
    page.on("request", lambda r: asked.append(r.url))
    with page.expect_download() as d:
        e.locator(f"[data-t={kind}]").click()
    data = d.value.path().read_bytes()
    check("檔名合法", d.value.suggested_filename == f"掃碼-看-菜單.{kind}", d.value.suggested_filename)  # fmt: skip
    if kind == "png":
        im = Image.open(io.BytesIO(data)).convert("L")
        check("1024 見方，四周留白", im.size == (1024, 1024) and im.getpixel((8, 8)) == 255)
    else:
        check("是完整的 SVG", data.startswith(b"<svg xmlns=") and data.endswith(b"</svg>"))
    outside = [u for u in asked if not u.startswith(("blob:", "data:"))]
    check("沒有連出去", not outside, outside)


def test_inbox_window_scrolls_in_one_place(open_page, site):
    """通知視窗只有清單捲動，標題不跟著跑；頁面關掉模糊時，視窗的底不透明。"""
    page = open_page(viewport={"width": 900, "height": 900})
    body = "<!doctype html><meta charset=utf-8><style>:root{--curio-scheme:light;--curio-blur:none;--curio-pane:#fff}</style><curio-inbox></curio-inbox>"
    body += "".join(
        f"<script src=/{f}></script>"
        for f in ("effects/core.js", "components/ui.js", *(f"components/{n}.js" for n in ("segment", "ago", "inbox")))
    )  # fmt: skip
    page.route("**/_inbox.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_inbox.html")
    page.locator("curio-inbox .bell").click()
    box = page.locator("curio-inbox #p")
    box.wait_for()
    check("外層不捲", box.evaluate("e => e.scrollHeight - e.clientHeight") <= 1)
    check(
        "有一層不透明的底",
        box.evaluate("e => getComputedStyle(e).backgroundColor") == "rgb(255, 255, 255)",
    )


# ---------- 一維條碼 ----------

# Code 39 的規律：粗條是 1、2、4、7 的組合，粗空白的位置決定是哪一列；四個符號沒有粗條
BARS = dict(zip(("10001", "01001", "11000", "00101", "10100", "01100", "00011", "10010", "01010", "00110"), range(10), strict=True))  # fmt: skip
GRID = {"0100": "1234567890", "0010": "ABCDEFGHIJ", "0001": "KLMNOPQRST", "1000": "UVWXYZ-. *"}
SIGNS = {"1110": "$", "1101": "/", "1011": "+", "0111": "%"}
WIDTHS = [
    "212222",
    "222122",
    "222221",
    "121223",
    "121322",
    "131222",
    "122213",
    "122312",
    "132212",
    "221213",
    "221312",
    "231212",
    "112232",
    "122132",
    "122231",
    "113222",
    "123122",
    "123221",
    "223211",
    "221132",
    "221231",
    "213212",
    "223112",
    "312131",
    "311222",
    "321122",
    "321221",
    "312212",
    "322112",
    "322211",
    "212123",
    "212321",
    "232121",
    "111323",
    "131123",
    "131321",
    "112313",
    "132113",
    "132311",
    "211313",
    "231113",
    "231311",
    "112133",
    "112331",
    "132131",
    "113123",
    "113321",
    "133121",
    "313121",
    "211331",
    "231131",
    "213113",
    "213311",
    "213131",
    "311123",
    "311321",
    "331121",
    "312113",
    "312311",
    "332111",
    "314111",
    "221411",
    "431111",
    "111224",
    "111422",
    "121124",
    "121421",
    "141122",
    "141221",
    "112214",
    "112412",
    "122114",
    "122411",
    "142112",
    "142211",
    "241211",
    "221114",
    "413111",
    "241112",
    "134111",
    "111242",
    "121142",
    "121241",
    "114212",
    "124112",
    "124211",
    "411212",
    "421112",
    "421211",
    "212141",
    "214121",
    "412121",
    "111143",
    "111341",
    "131141",
    "114113",
    "114311",
    "411113",
    "411311",
    "113141",
    "114131",
    "311141",
    "411131",
    "211412",
    "211214",
    "211232",
]


def scan(image):
    """掃過中間一行，回傳左右的空白與每一條的寬度，單位是像素。"""
    im = image.convert("L")
    row = [im.getpixel((x, im.height // 3)) < 128 for x in range(im.width)]
    first, last = row.index(True), len(row) - row[::-1].index(True)
    runs, size = [], 1
    for a, b in itertools.pairwise(row[first:last]):
        if a == b:
            size += 1
        else:
            runs.append(size)
            size = 1
    return first, len(row) - last, [*runs, size]


def read39(runs):
    thin = min(runs)
    wide = ["1" if r > thin * 1.8 else "0" for r in runs]
    text = ""
    for i in range(0, len(wide), 10):
        nine = wide[i : i + 9]
        bars, gaps = "".join(nine[::2]), "".join(nine[1::2])
        text += SIGNS[gaps] if bars == "00000" else GRID[gaps][BARS[bars]]
    assert text[0] == text[-1] == "*", text
    return text[1:-1]


def read128(runs):
    unit = sum(runs[:6]) / 11
    codes = [WIDTHS.index("".join(str(round(r / unit)) for r in runs[i : i + 6])) for i in range(0, len(runs) - 7, 6)]  # fmt: skip
    assert "".join(str(round(r / unit)) for r in runs[-7:]) == "2331112"
    *body, seal = codes
    assert sum(c * max(1, i) for i, c in enumerate(body)) % 103 == seal, "檢查碼不對"
    text, digits = "", body[0] == 105
    for c in body[1:]:
        if c in (99, 100) and digits != (c == 99):
            digits = c == 99
        else:
            text += f"{c:02d}" if digits else chr(c + 32)
    return text, len(codes)


CODES = [
    ("code39", "/DEMO-00"),
    ("code39", "0123456789ABCDEFGHIJ"),
    ("code39", "KLMNOPQRSTUVWXYZ-. $/+%"),
    ("code39", "1234567890123456"),
    ("code128", "".join(map(chr, range(32, 80)))),
    ("code128", "".join(map(chr, range(80, 127)))),
    ("code128", "12345"),
    ("code128", "AB123456CD"),
    ("code128", "X99999Y"),
    ("code128", "7"),
]


def png(e, dot=4):
    data = e.evaluate("async (e, d) => [...new Uint8Array(await (await e.png(d)).arrayBuffer())]", dot)  # fmt: skip
    return Image.open(io.BytesIO(bytes(data)))


@pytest.mark.parametrize("kind, text", CODES)
def test_barcode_reads_back(put, kind, text):
    _, e = put("<curio-barcode></curio-barcode>")
    e.evaluate("(e, [k, t]) => { e.setAttribute('type', k); e.setAttribute('value', t); }", [kind, text])  # fmt: skip
    left, right, runs = scan(png(e))
    got = read39(runs) if kind == "code39" else read128(runs)[0]
    check("讀回來一樣", got == text, got)
    check("左右至少 10 倍窄條", min(left, right) >= min(runs) * 10, (left, right, min(runs)))


def test_barcode_packs_digits(put):
    _, e = put("<curio-barcode type=code128 value=1234567890123456></curio-barcode>")
    text, codes = read128(scan(png(e))[2])
    check("兩個數字一碼：開頭、八碼、檢查碼", (text, codes) == ("1234567890123456", 10), codes)


@pytest.mark.parametrize("width", [320, 800])
def test_barcode_on_screen_is_readable_in_the_dark(put, width):
    page, e = put("<curio-barcode></curio-barcode>", viewport={"width": width, "height": 700})
    page.evaluate("document.documentElement.style.cssText = 'color-scheme:dark;--curio-scheme:dark;background:#000'")  # fmt: skip
    page.wait_for_timeout(100)
    _, _, runs = scan(Image.open(io.BytesIO(e.locator("div.q svg").screenshot())))
    check("畫面上的也讀得回來", read39(runs) == "/DEMO-00")
    check("窄條都一樣寬", len({r for r in runs if r < min(runs) * 1.8}) == 1, runs)
    check("下面印出號碼", e.locator("svg text").text_content() == "/DEMO-00")
    check("念得出內容", e.locator("div.q").get_attribute("aria-label") == "Code 39 條碼：/DEMO-00")


@pytest.mark.parametrize(
    "kind, text, why",
    [
        ("code39", "/abc123", "小寫字母"),
        ("code39", "A*B", "開頭和結尾"),
        ("code39", "載具", "「載」"),
        ("code39", "a_b", "「a」"),
        ("code128", "茶", "「茶」"),
        ("code128", "a\tb", "控制字元"),
        ("code128", "", "還沒有內容"),
    ],
)
def test_barcode_says_what_does_not_fit(put, kind, text, why):
    _, e = put("<curio-barcode></curio-barcode>")
    e.evaluate("(e, [k, t]) => { e.setAttribute('type', k); e.setAttribute('value', t); }", [kind, text])  # fmt: skip
    check("說明原因", why in e.locator("div.q").inner_text(), e.locator("div.q").inner_text())
    check("不能下載", e.locator(".r button:disabled").count() == 2)
    check("不當成圖片念", e.locator("div.q").get_attribute("role") is None)


def test_barcode_warns_when_the_screen_is_too_narrow(put):
    page, e = put("<curio-barcode></curio-barcode>", viewport={"width": 320, "height": 700})
    e.evaluate("e => e.setAttribute('value', 'A'.repeat(40))")
    check("說掃不到", lambda: "掃不到" in e.locator(".m").inner_text())
    check("不撐寬頁面", page.evaluate("document.documentElement.scrollWidth") <= 320)


@pytest.mark.parametrize("kind", ["svg", "png"])
def test_barcode_download(put, kind):
    page, e = put('<curio-barcode label="繳費/單 一" x="0.25" tall="10"></curio-barcode>')
    asked = []
    page.on("request", lambda r: asked.append(r.url))
    with page.expect_download() as d:
        e.locator(f"[data-t={kind}]").click()
    data = d.value.path().read_bytes()
    check("檔名合法", d.value.suggested_filename == f"繳費-單-一.{kind}", d.value.suggested_filename)  # fmt: skip
    if kind == "png":
        check("檔案讀得回來", read39(scan(Image.open(io.BytesIO(data)))[2]) == "/DEMO-00")
    else:
        # 十個字各 29 格半、九個間隔，加上兩邊各 10 倍窄條，都以 0.25 公釐計
        wide = float(re.search(rb'width="([\d.]+)mm"', data)[1])
        check("用公釐標尺寸", wide == pytest.approx((10 * 13.5 + 9 + 20) * 0.25, abs=0.01), wide)
    outside = [u for u in asked if not u.startswith(("blob:", "data:"))]
    check("沒有連出去", not outside, outside)
