"""照片加一圈很淡的內框：全白的照片在淺色頁、全黑的照片在深色頁，邊緣都看得出來。"""

import base64
import io

import pytest
from conftest import files_of
from PIL import Image
from support import check


def flat(color):
    out = io.BytesIO()
    Image.new("RGB", (320, 240), color).save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


# 元件 → 放照片的寫法；U 是照片網址
USE = {
    "avatars": "e.items = [['林書安', '設計', 'on', '#336699', U]]",
    "card": "e.setAttribute('image', U)",
    "cart": "e.items = [['濾杯', 680, U]]",
    "deck": "e.items = [['一', U]]",
    "editor": "e.markdown = `![圖](${U})\\n\\n下一段`",
    "lightbox": "e.items = [['一', U], ['二', U]]",
    "masonry": "e.items = [[U, .8, ''], [U, 1.2, '']]",
    "story": "e.items = [['一', '說明', U], ['二', '說明', U]]",
    "topbar": "e.setAttribute('avatar', U)",
}


@pytest.fixture
def show(open_page, site):
    def open_(name, js, scheme="light"):
        page = open_page(viewport={"width": 460, "height": 700}, color_scheme=scheme)
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>:root{{--curio-scheme:{scheme}}}body{{margin:20px}}</style><curio-{name}></curio-{name}>"
        body += "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of(name))
        )
        body += f"<script>const e = document.querySelector('curio-{name}'); {js}</script>"
        page.route("**/_p.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_p.html")
        page.wait_for_timeout(900)
        return page, page.locator(f"curio-{name} img").first

    return open_


@pytest.mark.parametrize("scheme, color", [("light", "#fff"), ("dark", "#000")])
@pytest.mark.parametrize("name", USE)
def test_photo_edge_is_visible(show, name, scheme, color):
    _, img = show(name, f"const U = '{flat(color)}'; {USE[name]}", scheme)
    got = img.evaluate(
        "i => { const s = getComputedStyle(i); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, i.naturalWidth]; }"
    )
    check("一圈 1px 的內框，照片有載到", got == ["solid", "1px", "-1px", 320], got)
    shot = Image.open(io.BytesIO(img.screenshot())).convert("L")
    w, h = shot.size
    # 上緣中間：邊上那一點和照片裡面差大約 10%
    inside = shot.getpixel((w // 2, h // 4))
    edge = max(abs(shot.getpixel((w // 2, y)) - inside) for y in range(3))
    check("邊緣看得出來，但很淡", 12 <= edge <= 90, (edge, inside))


def test_the_ring_follows_the_rounded_corner(show):
    page, _ = show("masonry", f"const U = '{flat('#fff')}'; {USE['masonry']}")
    same = page.evaluate(
        "() => [...e.root.querySelectorAll('img')].map(i => [getComputedStyle(i).borderRadius, getComputedStyle(i.parentNode).borderRadius])"
    )
    check("跟外框一樣圓", same and all(a == b for a, b in same), same)


def test_logo_has_no_ring(show):
    url = flat("#fff")
    _, img = show("cart", f"e.items = [['標誌', 100, {{ src: '{url}', clear: true }}]]")
    check("去背圖不加", img.evaluate("i => getComputedStyle(i).outlineStyle") == "none")


def test_frames_and_melting_photos_have_no_ring(show):
    url = flat("#fff")
    for name, js in (
        (
            "trim",
            "e.setAttribute('kind', 'film'); e.items = ['/brand/social.png', '/brand/social.png']",
        ),
        ("dissolve", f"e.setAttribute('src', '{url}')"),
    ):
        _, img = show(name, js)
        check(f"{name} 不加", img.evaluate("i => getComputedStyle(i).outlineStyle") == "none")
