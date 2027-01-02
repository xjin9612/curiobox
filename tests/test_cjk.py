"""中文排版：一行幾個字、中英文之間的空隙、置中標題的句號、標題字距。"""

import re

import pytest
from conftest import ROOT
from support import check

LONG = (
    "河岸的風從下游吹上來時帶著一點鹹味因為再過去就是海了每天傍晚有人沿著堤防慢慢走到舊鐵橋再走回來"
    * 6
)
PAGE = "<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>:root{{--curio-scheme:light}}body{{margin:16px;background:#fff}}</style><script src=effects/core.js></script><script src=components/ui.js></script>{}<script>{}</script>"
# 每一行有幾個字：同一個高度的字算同一行，最後一行不算
LINES = """() => { const n = document.querySelector('curio-prose').shadowRoot.querySelector('.body p').firstChild, r = document.createRange(), L = new Map();
  for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const y = Math.round(r.getBoundingClientRect().top); L.set(y, (L.get(y) || 0) + 1); } return [...L.values()].slice(0, -1); }"""


@pytest.fixture
def sheet(open_page, site):
    def open_(body, js="", width=1280, **options):
        page = open_page(viewport={"width": width, "height": 800}, **options)
        names = dict.fromkeys(re.findall(r"<curio-(\w+)", body))
        html = PAGE.format("".join(f"<script src=components/{n}.js></script>" for n in names) + body, js)  # fmt: skip
        page.route("**/_c.html", lambda r: r.fulfill(body=html, content_type="text/html"))
        page.goto(f"{site}/_c.html")
        page.wait_for_timeout(300)
        return page

    return open_


@pytest.mark.parametrize("size", [14, 16, 20])
def test_mid_measure_is_34_to_40_characters(sheet, size):
    page = sheet(f"<curio-prose size={size}></curio-prose>", f"document.querySelector('curio-prose').text = '{LONG}'")  # fmt: skip
    lines = page.evaluate(LINES)
    check("每行 34 到 40 個字", len(lines) > 3 and all(34 <= n <= 40 for n in lines), lines)


def test_narrow_screen_does_not_spill(sheet):
    page = sheet("<curio-prose size=20></curio-prose>", f"document.querySelector('curio-prose').text = '{LONG}'", width=320)  # fmt: skip
    assert page.evaluate("document.documentElement.scrollWidth") <= 320
    assert page.locator("curio-prose .doc").evaluate("e => e.scrollWidth <= e.clientWidth")


WIDE = """([css, text]) => { const h = document.querySelector('curio-prose').shadowRoot.querySelector('.body p'), e = document.createElement('span'); e.style.cssText = 'white-space:nowrap;' + css; e.textContent = text; h.append(e); const w = e.getBoundingClientRect().width; e.remove(); return w; }"""


def test_gap_between_chinese_and_latin(sheet):
    page = sheet("<curio-prose></curio-prose>")

    def w(text, css=""):
        return page.evaluate(WIDE, [css, text])

    off = "text-autospace:no-autospace;"
    check("看得到空隙", w("用AI做3張圖") - w("用AI做3張圖", off) > 4)
    check(
        "打過空格的不會變兩倍",
        w("用 AI 做 3 張圖") == pytest.approx(w("用 AI 做 3 張圖", off), abs=0.1),
    )


def test_copied_text_has_no_extra_spaces(sheet):
    page = sheet(
        "<curio-prose></curio-prose>",
        "document.querySelector('curio-prose').text = '用AI做3張圖'",
        permissions=["clipboard-read", "clipboard-write"],
    )
    page.evaluate(
        "const p = document.querySelector('curio-prose').shadowRoot.querySelector('.body p'); getSelection().setBaseAndExtent(p.firstChild, 0, p.firstChild, p.firstChild.length)"
    )
    page.keyboard.press("ControlOrMeta+c")
    assert page.evaluate("navigator.clipboard.readText()").strip() == "用AI做3張圖"


def test_code_and_inputs_keep_their_spacing(sheet):
    page = sheet("<curio-field label=名稱 value=用AI做></curio-field><curio-code></curio-code>")
    assert page.locator("curio-field input").evaluate("e => getComputedStyle(e).textAutospace") == "no-autospace"  # fmt: skip
    assert page.locator("curio-code pre, curio-code code").first.evaluate("e => getComputedStyle(e).textAutospace") == "no-autospace"  # fmt: skip


def test_changing_numbers_keep_their_width(sheet):
    """數字從純文字換成滾動中的樣子時，兩旁的空隙不能出現又消失。"""
    page = sheet("<curio-prose></curio-prose>")
    plain = page.evaluate(WIDE, ["", "剩"])
    for cls in ("num", "dg"):
        got = page.evaluate(
            f"""() => {{ const r = document.querySelector('curio-prose').shadowRoot, e = document.createElement('span'); e.className = '{cls}'; e.style.whiteSpace = 'nowrap'; r.querySelector('.body p').append(e);
              e.textContent = '剩3天'; const a = e.getBoundingClientRect().width; e.innerHTML = '剩<i style="display:inline-block;font-style:normal">3</i>天'; const b = e.getBoundingClientRect().width; e.remove(); return [a, b]; }}"""
        )
        check(f".{cls} 寬度不變", got[0] == pytest.approx(got[1], abs=0.1), (got, plain))


HEAD = "<h1 style='text-align:{}'>{}</h1><p>內文。</p>"


@pytest.mark.parametrize(
    ("align", "text", "hit"),
    [("center", "把時間還給你。", 1), ("center", "把時間還給你", 0), ("left", "把時間還給你。", 0), ("center", "把時間還給你？", 0)],
)  # fmt: skip
def test_centered_heading_without_a_full_stop(sheet, site, align, text, hit):
    page = sheet(HEAD.format(align, text))
    page.add_script_tag(url=f"{site}/rules/page.js")
    found = page.evaluate("pageCheck()")
    check("只抓置中又有句號的", [x["rule"] for x in found] == ["標題句號"] * hit, found)


def test_chinese_headings_are_not_squeezed():
    """標題字距縮到 -0.01em 以下，只留給數字與英文。"""
    for f in [*(ROOT / "styles").glob("*.js"), *(ROOT / "examples").glob("*.html"), ROOT / "index.html"]:  # fmt: skip
        for rule in re.findall(r"([^{}]*\bh[1-4]\b[^{}]*)\{([^{}]*)\}", f.read_text("utf-8")):
            m = re.search(r"letter-spacing:-([\d.]+)em", rule[1])
            check(f"{f.name} 的 {rule[0][-20:]}", not m or float(m[1]) == 0, m and m[0])
