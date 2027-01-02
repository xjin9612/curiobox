"""自動檢查：把每個元件與每款外觀畫出來量，看有沒有照 rules/rules.js 寫的數字。"""

import json
import re
import subprocess

import pytest
from conftest import ROOT, files_of
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from support import check

DATA = json.loads(
    subprocess.run(
        [
            "node",
            "-e",
            "const b={};b.window=b;const vm=require('vm');vm.createContext(b);"
            "for(const f of ['catalog.js','looks/index.js'])vm.runInContext(require('fs').readFileSync(f,'utf8'),b);"
            "console.log(JSON.stringify({parts:b.CATALOG.map(c=>[c.id,c.dir||'effects',c.params.map(p=>[p[0],p[2],p[3]])]),zones:b.ZONES.map(z=>[z.id,z.looks,z.demo])}))",
        ],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout
)  # fmt: skip


def attrs(params):
    return " ".join(
        (name if value else "") if kind == "bool" else f'{name}="{value}"'
        for name, kind, value in params
    )


# [名稱, HTML, 要載入的檔案]
PARTS = [
    [id_, f"<curio-{id_} {attrs(params)}></curio-{id_}>", files_of(id_)]
    for id_, _, params in DATA["parts"]
]
SKINS = [
    [
        f"{zone}:{look}",
        "".join(f"<div>{row}</div>" for row in demo).replace(
            f"<curio-{zone}", f'<curio-{zone} look="{look}"'
        ),
        [f"components/{zone}.js", f"looks/{zone}/{look}.js"],
    ]
    for zone, looks, demo in DATA["zones"]
    for look in looks
]
BASE = ["effects/core.js", "components/ui.js"]
TOOLS = ["rules/rules.js", "rules/exempt.js", "rules/check.js"]


def groups(rows, size):
    return [
        pytest.param(rows[i : i + size], id=f"{rows[i][0]}..{rows[i : i + size][-1][0]}")
        for i in range(0, len(rows), size)
    ]


@pytest.fixture(scope="session")
def digits(tmp_path_factory):
    """只有數字的字型：平常 1 比較窄，寫了 tabular-nums 才一樣寬。電腦上的字型多半本來就等寬，量不出差別。"""
    names = [
        ".notdef",
        *["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"],
        "one.wide",
    ]
    wide = {n: 300 if n == "one" else 600 for n in names}

    def block(width):
        pen = TTGlyphPen(None)
        pen.moveTo((50, 0))
        for point in ((50, 600), (width - 50, 600), (width - 50, 0)):
            pen.lineTo(point)
        pen.closePath()
        return pen.glyph()

    font = FontBuilder(1000, isTTF=True)
    font.setupGlyphOrder(names)
    font.setupCharacterMap({48 + i: n for i, n in enumerate(names[1:11])})
    font.setupGlyf({n: block(wide[n]) for n in names})
    font.setupHorizontalMetrics({n: (wide[n], 50) for n in names})
    font.setupHorizontalHeader(ascent=800, descent=-200)
    font.setupNameTable({"familyName": "Digits", "styleName": "Regular"})
    font.setupOS2(sTypoAscender=800)
    font.setupPost()
    font.addOpenTypeFeatures("feature tnum { sub one by one.wide; } tnum;")
    path = tmp_path_factory.mktemp("font") / "digits.ttf"
    font.save(path)
    return path


@pytest.fixture
def show(open_page, site, digits):
    """show(rows) 把好幾個元件放在同一頁，各自一塊，回傳頁面。"""

    def open_(rows, extra="", **options):
        page = open_page(viewport={"width": 1000, "height": 900}, **options)
        files = list(dict.fromkeys([*BASE, *(f for row in rows for f in row[2]), *TOOLS]))
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{margin:40px;background:#15171d;color:#fff}"
            ".spot{width:380px;margin-bottom:60px}</style>"
            + "".join(f'<div class=spot data-who="{n}">{html}</div>' for n, html, _ in rows)
            + extra
            + "".join(f'<script src="{f}"></script>' for f in files)
        )
        page.route("**/_check.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.route("**/digits.ttf", lambda r: r.fulfill(path=digits))
        page.goto(f"{site}/_check.html")
        page.wait_for_timeout(700)
        return page

    return open_


RUN = "o => [...document.querySelectorAll('.spot')].flatMap(e => ruleCheck(e, { who: e.dataset.who, ...o })).map(({ e, ...x }) => x)"
STEADY = "o => Promise.all([...document.querySelectorAll('.spot')].map(e => ruleSteady(e, { who: e.dataset.who, ...o }))).then(l => l.flat().map(({ e, ...x }) => x))"
# 把每一層的字型換成測試用的，再量數字
SWAP = """async () => { const f = new FontFace('Digits', 'url(digits.ttf)'); await f.load(); document.fonts.add(f); const s = new CSSStyleSheet();
  s.replaceSync('*{font-family:Digits,sans-serif!important}'); (function go(r) { r.adoptedStyleSheets = [...r.adoptedStyleSheets, s]; for (const e of r.querySelectorAll('*')) if (e.shadowRoot) go(e.shadowRoot); })(document); }"""


def measure(page, **options):
    found = page.evaluate(
        RUN, {"only": ["concentric", "four", "touch", "cjk", "flow", "group"], **options}
    )
    page.evaluate(SWAP)
    page.wait_for_timeout(60)
    return found + page.evaluate(RUN, {"only": ["tabular"], **options})


def told(found):
    return "\n" + "\n".join(
        f"{x['rule']}：{x['at']} 是 {x['got']}，應該 {x['want']}（{x['note']}）" for x in found
    )


@pytest.mark.parametrize("rows", groups(PARTS, 8))
def test_components(show, rows):
    found = measure(show(rows))
    check("圓角、間距、觸控區、數字", not found, told(found))


@pytest.mark.parametrize("rows", groups(SKINS, 5))
def test_looks(show, rows):
    found = measure(show(rows))
    check("圓角、間距、觸控區、數字", not found, told(found))


@pytest.mark.parametrize("rows", groups([r for r in PARTS if "components/" in r[2][0]], 12))
def test_buttons_keep_their_width(show, rows):
    found = show(rows).evaluate(STEADY, {})
    check("按鈕換字時寬度不變", not found, told(found))


LAYERS = [
    r
    for r in PARTS
    if re.search(r" popover[ >]|<dialog", (ROOT / r[2][0]).read_text(encoding="utf-8"))
]
# 依序按下會打開浮層的按鈕，等它停住，再量裡面
OPENED = """async () => { const out = [], all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]), wait = ms => new Promise(r => setTimeout(r, ms)); let seen = 0;
  for (const spot of document.querySelectorAll('.spot')) { spot.scrollIntoView({ block: 'center' });
    const now = () => all(spot).filter(e => e.matches(':popover-open,dialog[open]')), able = all(spot).filter(e => e.matches('button,input,[role=combobox]') && !e.disabled && e.checkVisibility());
    for (const b of [...able.filter(e => e.matches('[aria-haspopup],[aria-expanded],.go')), ...able].slice(0, 3)) {
      b.focus(); b.click(); await wait(60); if (!now().length) continue; seen++;
      // 等它停住：連續幾格位置都一樣才量
      for (let was = '', same = 0, k = 0; same < 6 && k < 300; k++) { await new Promise(requestAnimationFrame); const at = now().map(p => JSON.stringify(p.getBoundingClientRect()) + getComputedStyle(p).clipPath).join(); same = at === was ? same + 1 : 0; was = at; }
      for (const p of now()) { out.push(...ruleCheck(p.getRootNode(), { only: ['concentric', 'four', 'touch'], who: spot.dataset.who }).filter(x => p.contains(x.e))); }
      for (const p of now()) p.localName === 'dialog' ? p.close() : p.hidePopover(); break; } }
  return [seen, out.map(({ e, ...x }) => x)]; }"""


def test_inside_opened_layers(show):
    """浮層與對話框打開後，裡面也要照規則。"""
    page = show(LAYERS)
    seen, found = page.evaluate(OPENED)
    check("大部分都打得開", seen > len(LAYERS) * 0.7, (seen, len(LAYERS)))
    check("圓角、間距、觸控區", not found, told(found))


BAD = """<div class=spot data-who=bad style="font-variant-numeric:normal"><div style="padding:13px;border-radius:24px;background:#333;width:300px">
  <div style="height:60px;border-radius:24px;background:#777"></div>
  <button style="display:block;margin-top:7px;width:30px;height:30px;padding:0;border:0" onclick="this.style.width='90px';this.textContent='已儲存 1'">存</button>
  <h3 style="font-style:italic">每月報表,已更新</h3><p style="margin:12px 0 0">共 111 筆</p><p contenteditable style="margin:12px 0 0;text-wrap-style:pretty">正在寫的字</p>
  <label for="n1">姓名</label><input id="n1" style="display:block;height:44px;margin-top:12px"><label for="n2" style="display:block;margin-top:12px">電話</label><input id="n2" style="display:block;height:44px;margin-top:12px"></div></div>"""
GOOD = """<div class=spot data-who=good style="font-variant-numeric:tabular-nums;line-break:strict"><div style="padding:12px;border-radius:24px;background:#333;width:300px">
  <div style="height:60px;border-radius:12px;background:#777"></div>
  <button style="display:block;margin-top:8px;width:90px;height:44px;padding:0;border:0;font:inherit" onclick="this.textContent='已儲存 1'">存</button>
  <h3 style="margin:12px 0 0;text-wrap:balance">每月報表，已更新</h3><p style="margin:12px 0 0">共 111 筆</p><p contenteditable style="margin:12px 0 0;line-break:strict;text-wrap-style:stable">正在寫的字</p>
  <label for="n1" style="display:block;margin-top:24px">姓名</label><input id="n1" style="display:block;height:44px;margin-top:8px;border-radius:12px"><label for="n2" style="display:block;margin-top:24px">電話</label><input id="n2" style="display:block;height:44px;margin-top:8px;border-radius:12px"></div></div>"""


def test_a_planted_mistake_is_caught(show):
    """故意放一個每條都違規的元件，八條都要抓到；照規則改好後就不能再報。"""
    page = show([], BAD)
    caught = {x["rule"] for x in page.evaluate(STEADY, {}) + measure(page)}
    check(
        "八條都抓到",
        caught == {"concentric", "four", "touch", "tabular", "cjk", "flow", "steady", "group"},
        caught,
    )
    page = show([], GOOD)
    left = page.evaluate(STEADY, {}) + measure(page)
    check("改好就不報", not left, told(left))


def test_measures_what_is_on_screen(show):
    """樣式寫的數字對，縮小之後看到的不對，也要抓到。"""
    page = show([], GOOD.replace("width:300px", "width:300px;transform:scale(.7)"))
    small = [x["at"] for x in measure(page) if x["rule"] == "touch" and "button" in x["at"]]
    check("縮小後的按鈕不到 44px", len(small) == 1, small)


def test_every_exemption_is_explained_and_still_needed(show):
    page = show(
        [
            r
            for r in PARTS
            if r[0]
            in (
                "share",
                "stackbar",
                "audio",
                "video",
                "json",
                "avatars",
                "uptime",
                "range",
                "seats",
                "contextmap",
                "agenda",
                "panzoom",
            )
        ]
    )
    found = measure(page, strict=True)
    rows = page.evaluate("RULE_EXEMPT.map(x => ({ rule: x.rule, at: x.at.source, why: x.why }))")
    for row in rows:
        check(f"{row['at']} 有寫理由", len(row["why"]) > 10)
        check(
            f"{row['at']} 還用得到",
            any(x["rule"] == row["rule"] and re.search(row["at"], x["at"]) for x in found),
        )


def test_dense_rows_grow_for_fingers(show):
    page = show([r for r in PARTS if r[0] == "json"], has_touch=True, is_mobile=True)
    found = page.evaluate(RUN, {"only": ["touch"], "strict": True})
    check("用手指操作時每列都有 44px", not found, told(found))


@pytest.mark.parametrize("path", ["", "#components", "#styles", "#rules", "examples/dashboard.html", "examples/widgets.html", "examples/today.html"])  # fmt: skip
def test_pages_follow_chinese_typesetting(open_page, site, path):
    """收藏頁與整頁範例的中文排版也照同一條規則。"""
    page = open_page(viewport={"width": 1280, "height": 900})
    page.goto(f"{site}/{path}")
    page.wait_for_timeout(900)
    for tool in TOOLS:
        page.add_script_tag(url=f"{site}/{tool}")
    found = page.evaluate("ruleCheck(document.body, { only: ['cjk'] }).map(({ e, ...x }) => x)")
    # 規範頁的「沒做」示範故意寫錯
    found = [x for x in found if "rule" not in x["at"]]
    check("中文排版", not found, told(found[:12]))
