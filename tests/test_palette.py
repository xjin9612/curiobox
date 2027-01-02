"""從照片配色：什麼照片都要讀得清楚，取樣點拖得動，照片不離開這台電腦。"""

import base64
import colorsys
import io
import json

import pytest
from PIL import Image
from support import check
from test_palettes import blend, ratio


def photo(kind):
    """做一張 300×200 的照片，回傳 data: 網址。"""
    im = Image.new("RGB", (300, 200))
    px = im.load()
    for x in range(300):
        for y in range(200):
            n = (x * 7 + y * 13) % 9 - 4
            if kind == "灰階":
                v = 20 + x * 220 // 300 + n
                c = (v, v, v)
            elif kind == "幾乎全黑":
                c = (4 + n % 3, 5, 6 + n % 2)
            elif kind == "幾乎全白":
                c = (251 + n % 3, 252, 250)
            elif kind == "單一顏色":
                c = (62, 130, 118)
            elif kind == "紅色":
                c = (196 + n, 30 + n, 34) if x < 220 else (240, 228, 214)
            elif kind == "亮黃":
                c = (252, 226 + n, 20) if y < 140 else (30, 32, 40)
            else:
                sky = y / 200
                c = (
                    (int(40 + 200 * sky), int(80 + 90 * sky), int(140 - 20 * sky))
                    if y < 120
                    else (24, 44, 62)
                )
            px[x, y] = tuple(max(0, min(255, v)) for v in c)
    out = io.BytesIO()
    im.save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


KINDS = ["傍晚", "灰階", "幾乎全黑", "幾乎全白", "單一顏色", "紅色", "亮黃"]


@pytest.fixture
def pal(open_page, site):
    def open_(src="", width=900, **options):
        page = open_page(viewport={"width": width, "height": 900}, **options)
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'>"
            "<style>:root{--curio-scheme:light}body{margin:16px;background:#f3f4f7}</style><script src=effects/core.js></script><script src=components/ui.js></script><script src=components/palette.js></script>"
            f"<script>window.got = []; addEventListener('change', e => got.push(e.detail), true)</script><curio-palette src='{src}'></curio-palette>"
        )
        page.route("**/_t.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_t.html")
        page.wait_for_function("document.querySelector('curio-palette').value?.accent")
        return page

    return open_


def value(page):
    return page.evaluate("document.querySelector('curio-palette').value")


def far(a, b):
    """兩個顏色在眼睛裡差多少（OKLab）。"""

    def lab(h):
        f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4  # noqa: E731
        r, g, b = (f(int(h[i : i + 2], 16) / 255) for i in (1, 3, 5))
        a, m, s = (
            (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3),
            (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3),
            (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3),
        )  # fmt: skip
        return (
            0.2104542553 * a + 0.793617785 * m - 0.0040720468 * s,
            1.9779984951 * a - 2.428592205 * m + 0.4505937099 * s,
            0.0259040371 * a + 0.7827717662 * m - 0.808675766 * s,
        )

    return sum((x - y) ** 2 for x, y in zip(lab(a), lab(b), strict=True)) ** 0.5


@pytest.mark.parametrize("kind", KINDS)
def test_any_photo_gives_readable_colours(pal, kind):
    p = value(pal(photo(kind)))
    for mode in (0, 1):
        glow = blend(p["glow"][mode], p["bg"][mode], 0.4)
        for where, back in (("底色", p["bg"][mode]), ("光上", glow)):
            got = {k: round(ratio(p[k][mode], back), 2) for k in ("ink", "muted", "accent", "danger")}  # fmt: skip
            check(f"文字在{where}", got["ink"] >= 7 and got["muted"] >= 4.5, (mode, got, p))
            check(f"主色與錯誤色在{where}", min(got["accent"], got["danger"]) >= 3, (mode, got))
        flat = {k: round(ratio(p[k][mode], p["bg"][mode]), 2) for k in ("accent", "danger")}
        check("主色與錯誤色能當文字", min(flat.values()) >= 4.5, (mode, flat))
        check("主色上的字", ratio(p["on"][mode], p["accent"][mode]) >= 4.5, (mode, p))
        check("錯誤色跟主色分得出來", far(p["accent"][mode], p["danger"][mode]) >= 0.1, (mode, p))
    if kind in ("灰階", "幾乎全黑", "幾乎全白"):
        s = [colorsys.rgb_to_hls(*(int(c[i : i + 2], 16) / 255 for i in (1, 3, 5)))[2] for c in p["accent"]]  # fmt: skip
        check("灰階的照片不會長出顏色", max(s) < 0.2, s)


def test_same_photo_same_colours(pal):
    src = photo("傍晚")
    first, second = value(pal(src)), value(pal(src))
    assert first == second


def test_marks_where_and_how_much(pal):
    page = pal(photo("紅色"))
    q = page.locator("curio-palette")
    assert q.locator(".mk").count() == q.locator(".rw").count() == 4
    part = [int(t.strip("% ")) for t in q.locator(".rw .pc").all_inner_texts()]
    check("紅色佔了七成多", 60 <= part[1] <= 80, part)
    # 每一點壓到的就是清單上的那個顏色
    seen = q.evaluate(
        "e => [...e.shadowRoot.querySelectorAll('.mk')].map(m => { const c = e.shadowRoot.querySelector('.ph canvas'), x = parseFloat(m.style.left) / 100, y = parseFloat(m.style.top) / 100, d = c.getContext('2d').getImageData(Math.min(c.width - 1, Math.floor(x * c.width)), Math.min(c.height - 1, Math.floor(y * c.height)), 1, 1).data; return '#' + [...d].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); })"
    )
    said = q.locator(".rw .was").evaluate_all("L => L.map(e => e.dataset.c)")
    check("點和清單是同一個顏色", all(far(a, b) < 0.06 for a, b in zip(seen, said, strict=True)), (seen, said))  # fmt: skip


def test_adjusted_colours_say_what_they_were(pal):
    page = pal(photo("亮黃"))
    p, row = value(page), page.locator("curio-palette .rw").nth(1)
    text = row.inner_text()
    assert "調" in text and row.locator(".was").get_attribute("data-c") in text
    assert p["accent"][0] != row.locator(".was").get_attribute("data-c")


def test_drag_and_arrow_keys_move_a_point(pal):
    page = pal(photo("紅色"))
    m, box = (
        page.locator("curio-palette .mk").nth(1),
        page.locator("curio-palette .ph").bounding_box(),
    )
    before = value(page)
    a = m.bounding_box()
    page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
    page.mouse.down()
    page.mouse.move(box["x"] + box["width"] * 0.6, box["y"] + box["height"] * 0.5, steps=4)
    check("拖的時候放大看", page.locator("curio-palette .zoom").is_visible())
    page.mouse.move(box["x"] + box["width"] * 0.92, box["y"] + box["height"] * 0.5, steps=4)
    page.mouse.up()
    after = value(page)
    check("配色跟著更新", after["accent"] != before["accent"], (before, after))
    check("送出 change", len(page.evaluate("got")) >= 1)
    x = float(m.evaluate("e => parseFloat(e.style.left)"))
    m.focus()
    for _ in range(3):
        page.keyboard.press("Shift+ArrowLeft")
    for _ in range(40):
        page.keyboard.press("ArrowLeft")
    now = float(m.evaluate("e => parseFloat(e.style.left)"))
    assert now == pytest.approx(x - 55, abs=0.6)
    check("回到紅色", value(page)["accent"] == before["accent"], value(page))
    page.locator("curio-palette [data-a=again]").click()
    check("重新找回到原本的點", value(page) == before)


def test_photo_never_leaves_the_computer(pal):
    page = pal()
    sent = []
    page.on(
        "request",
        lambda r: sent.append((r.method, r.url[:80])) if not r.url.startswith("blob:") else None,
    )
    raw = base64.b64decode(photo("亮黃").split(",")[1])
    before = value(page)
    page.locator("curio-palette input[type=file]").set_input_files(
        {"name": "假日.png", "mimeType": "image/png", "buffer": raw}
    )
    check("換成新的照片", lambda: value(page)["accent"] != before["accent"])
    check("沒有任何連線", sent == [], sent)
    page.locator("curio-palette input[type=file]").set_input_files(
        {"name": "清單.txt", "mimeType": "text/plain", "buffer": b"abc"}
    )
    check("不是圖片就說清楚", lambda: "圖片" in page.locator("curio-palette [role=status]").inner_text())  # fmt: skip


def test_keeps_the_photo_when_moved(pal):
    page = pal()
    page.locator("curio-palette input[type=file]").set_input_files(
        {
            "name": "a.png",
            "mimeType": "image/png",
            "buffer": base64.b64decode(photo("亮黃").split(",")[1]),
        }
    )
    page.wait_for_timeout(300)
    page.locator("curio-palette .mk").nth(1).focus()
    for _ in range(4):
        page.keyboard.press("Shift+ArrowRight")
    before = value(page)
    page.evaluate("const e = document.querySelector('curio-palette'), b = document.createElement('div'); document.body.append(b); b.append(e)")  # fmt: skip
    page.wait_for_timeout(200)
    check("照片與取樣點都還在", value(page) == before, value(page))
    page.locator("curio-palette [data-a=again]").click()
    page.locator("curio-palette .mk").nth(1).focus()
    page.keyboard.press("ArrowLeft")
    check("還能操作", page.locator("curio-palette .zoom").is_visible())


def test_copies_the_same_format(pal, node_palette):
    page = pal(photo("傍晚"), permissions=["clipboard-read", "clipboard-write"])
    page.locator("curio-palette [data-a=js]").click()
    line = page.evaluate("navigator.clipboard.readText()")
    got = node_palette(line)
    check("貼進 palettes.js 就能用", got["same"] and "--curio-accent" in got["css"], got)
    page.locator("curio-palette [data-a=css]").click()
    css = page.evaluate("navigator.clipboard.readText()")
    assert "--curio-accent" in css and "light-dark(" in css


@pytest.fixture
def node_palette():
    import subprocess

    from conftest import ROOT

    def run(line):
        code = f"globalThis.window=globalThis;require('./styles/palettes.js');const p={line.strip().rstrip(',')};console.log(JSON.stringify({{ same: Object.keys(PALETTES[0]).every(k => k in p), css: paletteCss(p) }}))"
        r = subprocess.run(["node", "-e", code], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True)  # fmt: skip
        return json.loads(r.stdout)

    return run


@pytest.mark.parametrize("width", [320, 390])
def test_fits_a_phone(pal, width):
    page = pal(photo("傍晚"), width=width)
    assert page.evaluate("document.documentElement.scrollWidth") <= width


def test_apply_to_the_gallery(open_page, site):
    page = open_page(viewport={"width": 1280, "height": 900})
    page.goto(f"{site}#styles")
    e = page.locator("#tints curio-palette")
    e.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('#tints curio-palette').value?.accent")
    ac = "getComputedStyle(document.body).getPropertyValue('--curio-accent')"
    before = page.evaluate(ac)
    e.locator("[data-a=apply]").click()
    want = value_of(page)
    check("整頁換成照片的主色", lambda: want["accent"][1] in page.evaluate(ac))
    page.reload()
    check("重新打開還在", lambda: want["accent"][1] in page.evaluate(ac))
    page.locator("#tints curio-palette").scroll_into_view_if_needed()
    page.locator("#tints curio-palette [data-a=apply]").click()
    check("再按一次還原", lambda: page.evaluate(ac) == before)


def value_of(page):
    return page.evaluate("document.querySelector('#tints curio-palette').value")
