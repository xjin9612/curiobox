"""手機：輸入框不會放大整頁、鍵盤的確認鍵說得準、貼底的東西讓開手勢區。"""

import pytest
from conftest import ROOT, files_of
from support import check
from test_data import blank as blank

PHONE = {"viewport": {"width": 390, "height": 844}, "has_touch": True, "is_mobile": True}
NAMES = sorted(
    p.stem
    for p in (ROOT / "components").glob("*.js")
    if p.stem != "ui"
    and any(k in p.read_text(encoding="utf-8") for k in ("<input", "<textarea", "<select"))
)
SMALL = """e => [...e.root.querySelectorAll('input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=hidden]),textarea,select')]
  .filter(x => parseFloat(getComputedStyle(x).fontSize) < 16).map(x => x.localName + '.' + x.className + ' ' + getComputedStyle(x).fontSize)"""


@pytest.fixture
def phone(open_page, site):
    def open_(body, *names):
        page = open_page(**PHONE)
        files = ["effects/core.js", "components/ui.js"]
        files += files_of(*names)
        html = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            + "".join(f'<script src="{f}"></script>' for f in files)
            + f'<body style="margin:0;height:3000px">{body}'
        )
        page.route("**/_phone.html", lambda r: r.fulfill(body=html, content_type="text/html"))
        page.goto(f"{site}/_phone.html")
        page.wait_for_timeout(200)
        return page

    return open_


def test_inputs_do_not_zoom(phone):
    page = phone("".join(f"<curio-{n}></curio-{n}>" for n in NAMES), *NAMES)
    small = {n: page.locator(f"curio-{n}").first.evaluate(SMALL) for n in NAMES}
    check("字級至少 16px", not {k: v for k, v in small.items() if v}, small)


@pytest.mark.parametrize(
    "name, key",
    [
        ("searchbox", "search"),
        ("datatable", "search"),
        ("treeselect", "search"),
        ("prompt", "send"),
        ("tags", "enter"),
        ("field", "done"),
    ],
)
def test_return_key(phone, name, key):
    page = phone(f"<curio-{name}></curio-{name}>", name)
    got = page.locator(f"curio-{name}").evaluate(
        "e => { const i = e.root.querySelector('input:not([type=file],[type=checkbox]),textarea'); i.closest('[popover]')?.showPopover(); i.focus(); return i.enterKeyHint; }"
    )
    check("確認鍵", got == key, got)


def test_next_moves_on(phone):
    page = phone(
        "<form onsubmit='event.preventDefault();window.sent=(window.sent||0)+1'><curio-field name='a' type='text'></curio-field><input name='b'><curio-field name='c' type='text' enterkeyhint='go'></curio-field></form>",
        "field",
    )
    first = page.locator("curio-field").first
    first.locator("input").focus()
    check("第一欄是下一個", first.locator("input").evaluate("i => i.enterKeyHint") == "next")
    page.keyboard.press("Enter")
    check("跳到第二欄", page.evaluate("document.activeElement.name") == "b")
    check("沒有送出", page.evaluate("window.sent") is None)
    last = page.locator("curio-field").last.locator("input")
    last.focus()
    check("照標籤寫的", last.evaluate("i => i.enterKeyHint") == "go")
    page.keyboard.press("Enter")
    check("最後一欄送出", lambda: page.evaluate("window.sent") == 1)


def test_desktop_enter_still_submits(blank):
    page, _ = blank(
        "field",
        "<form onsubmit='event.preventDefault();window.sent=1'><curio-field name='a' type='text'></curio-field><curio-field name='b' type='text'></curio-field></form>",
    )
    page.locator("curio-field").first.locator("input").focus()
    page.keyboard.press("Enter")
    check("電腦上直接送出", lambda: page.evaluate("window.sent") == 1)


# 貼著螢幕邊緣的東西：元件、怎麼打開、量哪一塊、離哪一邊
STUCK = [
    ("tabbar", "fixed", None, ".n", "bottom"),
    ("speeddial", "fixed", None, ".fab", "bottom"),
    ("speeddial", "fixed direction='down'", None, ".fab", "top"),
    ("toasts", "fixed", None, ".s", "top"),
    ("sheet", "", ".go", ".ft .ok", "bottom"),
    ("sheet", "side='left'", ".go", ".hd h3", "top"),
]


@pytest.mark.parametrize("name, attrs, go, part, edge", STUCK)
def test_keeps_clear_of_notch(phone, name, attrs, go, part, edge):
    page = phone(f"<curio-{name} {attrs}></curio-{name}>", name)
    page.context.new_cdp_session(page).send(
        "Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34}}
    )
    host = page.locator(f"curio-{name}")
    if go:
        host.locator(go).first.click()
        page.wait_for_timeout(700)
    page.wait_for_timeout(200)
    r = host.locator(part).first.evaluate("e => e.getBoundingClientRect().toJSON()")
    gap = 844 - r["bottom"] if edge == "bottom" else r["top"]
    check("讓開", gap >= (34 if edge == "bottom" else 59) and r["height"] > 20, r)


def test_fixed_bars_follow_page(phone):
    page = phone(
        "<curio-tabbar fixed></curio-tabbar><curio-dirtybar fixed></curio-dirtybar>",
        "tabbar",
        "dirtybar",
    )
    page.context.new_cdp_session(page).send(
        "Emulation.setSafeAreaInsetsOverride", {"insets": {"bottom": 34}}
    )
    page.evaluate("scrollTo(0, 400)")
    check("往下捲就縮小", lambda: "sm" in page.locator("curio-tabbar .n").get_attribute("class"))
    page.evaluate("scrollTo(0, 100)")
    check(
        "往上捲就放大", lambda: "sm" not in page.locator("curio-tabbar .n").get_attribute("class")
    )
    page.locator("curio-dirtybar input").first.fill("新的名稱")
    bar = page.locator("curio-dirtybar .bar")
    check(
        "操作列在螢幕底部",
        lambda: 34 <= 844 - bar.evaluate("e => e.getBoundingClientRect().bottom") <= 36,
        lambda: bar.evaluate("e => e.getBoundingClientRect().bottom"),
    )


@pytest.mark.parametrize("name", ["dock", "beam"])
def test_glow_does_not_scroll_the_page(blank, name):
    """光暈與放大可以超出外框，貼齊螢幕邊緣也不能多出橫向捲動。"""
    page, errors = blank(name)
    page.set_viewport_size({"width": 320, "height": 640})
    page.evaluate(
        "n => { document.body.style.cssText = 'margin:0;padding:0'; document.body.innerHTML = `<curio-${n}></curio-${n}>`; }", name
    )  # fmt: skip
    page.mouse.move(160, 60)
    page.wait_for_timeout(500)
    wide = page.evaluate("document.documentElement.scrollWidth")
    check("沒有橫向捲動", wide <= 320 and not errors, (wide, errors))
