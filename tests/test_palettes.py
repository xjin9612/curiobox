"""配色與色階：每一套深淺都看得清楚，套用與還原正常，主色算出來的階梯由淺到深。"""

import json
import subprocess

import pytest
from conftest import ROOT
from support import check

PALETTES = json.loads(
    subprocess.run(
        ["node", "-e", "globalThis.window=globalThis;require('./styles/palettes.js');console.log(JSON.stringify(PALETTES))"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout
)  # fmt: skip


def light(hex_):
    v = [int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    a, b = sorted((light(a), light(b)), reverse=True)
    return (a + 0.05) / (b + 0.05)


def blend(top, under, part):
    return "#" + "".join(
        f"{round(int(top[i : i + 2], 16) * part + int(under[i : i + 2], 16) * (1 - part)):02x}"
        for i in (1, 3, 5)
    )


@pytest.mark.parametrize("mode", [0, 1], ids=["light", "dark"])
@pytest.mark.parametrize("p", PALETTES, ids=[p["id"] for p in PALETTES])
def test_colours_are_readable(p, mode):
    # 光最亮的地方，和平的底色，都要看得清楚
    for where, back in (("底色", p["bg"][mode]), ("光上", blend(p["glow"][mode], p["bg"][mode], 0.4))):  # fmt: skip
        got = {k: round(ratio(p[k][mode], back), 1) for k in ("ink", "muted", "accent", "danger")}
        check(f"文字在{where}", got["ink"] >= 7 and got["muted"] >= 4.5, got)
        check(f"主色與錯誤色在{where}", got["accent"] >= 3 and got["danger"] >= 3, got)
    flat = {k: round(ratio(p[k][mode], p["bg"][mode]), 1) for k in ("accent", "danger")}
    check("主色與錯誤色能當文字", min(flat.values()) >= 4.5, flat)
    check("主色上的字", ratio(p["on"][mode], p["accent"][mode]) >= 4.5)


def test_apply_and_undo(open_page, site):
    page = open_page(viewport={"width": 1280, "height": 900}, permissions=["clipboard-read", "clipboard-write"])  # fmt: skip
    page.goto(f"{site}#styles")
    ac = "getComputedStyle(document.body).getPropertyValue('--curio-accent')"
    before = page.evaluate(ac)
    b = page.locator("[data-on=pine]")
    b.click()
    check("整頁換成這套主色", lambda: "#6fd3a8" in page.evaluate(ac))
    check("按鈕變成還原", b.inner_text() == "還原" and b.get_attribute("aria-pressed") == "true")
    page.reload()
    check("重新打開還在", lambda: "#6fd3a8" in page.evaluate(ac))
    page.locator("[data-css=cobalt]").click()
    css = page.evaluate("navigator.clipboard.readText()")
    check("複製的是整頁可以貼的 CSS", "--curio-accent" in css and "body::before" in css, css[:200])
    page.locator("[data-on=pine]").click()
    check("還原", lambda: page.evaluate(ac) == before)


def test_copied_css_works_alone(open_page, site):
    css = subprocess.run(
        ["node", "-e", "globalThis.window=globalThis;require('./styles/palettes.js');console.log(paletteCss(PALETTES[0]))"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout  # fmt: skip
    page = open_page(viewport={"width": 1000, "height": 700})
    page.route(
        "**/_tint.html",
        lambda r: r.fulfill(
            content_type="text/html",
            body=f"<!doctype html><style>{css}</style><body style='height:2000px'>",
        ),
    )
    page.goto(f"{site}/_tint.html")
    got = page.evaluate(
        "() => { const s = getComputedStyle(document.body, '::before'); return [s.backgroundImage.includes('radial-gradient'), s.backgroundImage.includes('feTurbulence'), s.backgroundColor]; }"
    )
    check("背景有光、有雜訊、有底色", got == [True, True, "rgb(6, 10, 26)"], got)


@pytest.mark.parametrize("hex_", ["#2f6fe4", "#a8431a", "#ffe600", "#777777", "#0a0a0a", "#fdfdfd"])
def test_ramp(hex_):
    out = subprocess.run(
        ["node", "--input-type=module", "-e", f"import {{ ramp }} from './tools/ramp.mjs'; console.log(JSON.stringify(ramp('{hex_}')))"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout  # fmt: skip
    rows = json.loads(out)
    tones = [light(r["color"]) for r in rows]
    check("11 階", len(rows) == 11)
    check("由淺到深", tones == sorted(tones, reverse=True) and len(set(tones)) == 11, tones)
    check("主色原封不動", [r["color"] for r in rows if r["base"]] == [hex_])
    check("對比算得對", all(abs(r["white"] - ratio(r["color"], "#ffffff")) < 0.02 for r in rows))


def test_ramp_command():
    run = lambda *a: subprocess.run(["node", "tools/ramp.mjs", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")  # noqa: E731  # fmt: skip
    ok = run("#2f6fe4", "sea")
    check("印出變數與用途", "--sea-600: #2f6fe4;" in ok.stdout and "白底文字" in ok.stdout)
    bad = run("藍色")
    check("看不懂時說清楚", bad.returncode == 1 and "#rrggbb" in bad.stderr, bad.stderr)


STYLES = json.loads(
    subprocess.run(
        ["node", "-e", "globalThis.window=globalThis;globalThis.HTMLElement=class{};globalThis.customElements={define(){}};require('./styles/styles.js');console.log(JSON.stringify(STYLES.map(s=>({id:s.id,tokens:s.tokens,sets:s.sets,design:styleToDesign(s)}))))"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout
)  # fmt: skip
SETS = [(s, *row) for s in STYLES for row in s.get("sets") or []]


@pytest.mark.parametrize("style, name, one, two", SETS, ids=[x[1] for x in SETS])
def test_text_is_readable_even_on_the_glow(style, name, one, two):
    ink, muted = style["tokens"][2:4]
    got = [round(ratio(c, back), 1) for c in (ink, muted) for back in (one, two)]
    check("色光最濃的地方也有 4.5", min(got) >= 4.5, got)
    check("匯出時寫得出這一組", f"**{name}** {one}、{two}" in style["design"])


def test_switching_the_glow(open_page, site):
    page = open_page(viewport={"width": 460, "height": 520})
    page.route(
        "**/_day.html",
        lambda r: r.fulfill(
            body="<!doctype html><meta charset=utf-8><style>curio-style{width:400px}</style><curio-style name=daylight></curio-style><script src=styles/styles.js></script>",
            content_type="text/html",
        ),
    )
    page.goto(f"{site}/_day.html")
    card = page.locator("curio-style")
    glow = "e => getComputedStyle(e.shadowRoot.querySelector('ellipse')).fill"
    wide = "e => [...e.shadowRoot.querySelectorAll('.sets button')].map(b => b.offsetWidth)"
    before, size = card.evaluate(glow), card.evaluate(wide)
    check("四組", len(size) == 4)
    card.locator(".sets button").nth(3).focus()
    page.keyboard.press("Enter")
    check("換成薄荷", lambda: card.evaluate(glow) == "rgb(191, 236, 217)", card.evaluate(glow))
    check("只有一組是選中的", card.locator(".sets [aria-pressed=true]").inner_text() == "薄荷")
    check("選中不變寬", card.evaluate(wide) == size, card.evaluate(wide))
    check("換過了", before != card.evaluate(glow))
