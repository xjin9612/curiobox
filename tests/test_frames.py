"""會動寬高或位置的元件，動畫不能拖慢旁邊的內容：放慢 6 倍、下面放 400 段文字，按下去量每一格的成本。

毫秒數會跟著電腦忙不忙變，所以跟同一頁、同一時間「把下面 400 段文字推一格」的成本比，只看比例。
新元件的樣式裡只要動了寬高或位置，就會自動量到。實際的毫秒數用 tools/frames.py 量；原則寫在 motion/principles.md。
"""

import re
from pathlib import Path

import pytest
from conftest import ROOT
from support import check
from test_rule_check import BASE, PARTS

GEOMETRY = r"(?<![-\w])(?:width|height|top|left|bottom|right|max-height|margin|padding|grid-template-(?:rows|columns)|flex-basis)(?![-\w])"
MOVES = re.compile(rf"transition:[^;}}]*{GEOMETRY}|@keyframes[^@]*?\{{[^@]*?{GEOMETRY}\s*:")
SOURCE = {f.stem: f for d in ("components", "effects") for f in (ROOT / d).glob("*.js")}
MOVING = [r for r in PARTS if MOVES.search(SOURCE[r[0]].read_text("utf-8"))]
TEXT = "".join(
    f"<p>第 {i} 段。這是旁邊的文字，長度跟一般文章的一段差不多，用來看動畫時整頁要不要一起重新排版。</p>"
    for i in range(400)
)
SETUP = """() => { const h = document.querySelector('#w > *'), all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]);
  window.B = all(h.shadowRoot).filter(e => e.matches('button,[role=button],[role=switch],[role=tab],[role=radio],summary') && !e.disabled && e.checkVisibility());
  // 同一種按鈕按一顆就好
  const kind = e => e.localName + e.className; B = B.filter((e, i) => B.findIndex(x => kind(x) === kind(e)) === i).slice(0, 4);
  // 每一格主執行緒花多久：從這一格開始，到樣式、排版、畫完為止。取第二慢的
  window.cost = (start, each) => new Promise(done => { const C = [], ch = new MessageChannel(); let t0 = 0, n = 0; ch.port1.onmessage = () => C.push(performance.now() - t0);
    requestAnimationFrame(() => { start?.(); requestAnimationFrame(function go() { t0 = performance.now(); each?.(n); ch.port2.postMessage(0); if (n++ < 16) requestAnimationFrame(go); else setTimeout(() => done(C.sort((a, b) => b - a)[1])); }); }); });
  const s = document.querySelector('#s'); window.push = () => cost(null, n => { s.style.height = n % 2 + 1 + 'px'; }); return B.length; }"""
# 一次在標準內就不用再量；超過才再量，最多三次，取最小
MEASURE = """async ([i, limit]) => { let low = Infinity; for (let k = 0; k < 3 && low > limit; k++) { if (k) await new Promise(f => setTimeout(f, 450)); const base = await push(); low = Math.min(low, await cost(() => B[i].dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }))) / base); } return low; }"""
# 推一格 400 段文字，在標準條件下實測約 12ms；34ms 那條線就是 2.8 倍
LIMIT = 2.8


def stage(page, site, row, css=""):
    body = (
        "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>:root{--curio-scheme:light}body{margin:20px;font:16px/1.6 system-ui;width:720px}"
        + css
        + f"</style><div id=w>{row[1]}</div><div id=s></div><div id=t>{TEXT}</div>"
        + "".join(f"<script src='/{f}'></script>" for f in dict.fromkeys([*BASE, *row[2]]))
    )
    page.route("**/_f.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_f.html")
    page.wait_for_timeout(500)
    page.context.new_cdp_session(page).send("Emulation.setCPUThrottlingRate", {"rate": 6})
    return page.evaluate(SETUP)


@pytest.mark.parametrize("row", [pytest.param(r, id=r[0]) for r in MOVING])
def test_animation_does_not_drag_the_page(open_page, site, row):
    page = open_page(viewport={"width": 900, "height": 900})
    ratios = [round(page.evaluate(MEASURE, [i, LIMIT]), 2) for i in range(stage(page, site, row))]
    check(f"每一格不超過推一次文字的 {LIMIT} 倍", all(r <= LIMIT for r in ratios), ratios)


def test_a_heavy_animation_is_caught(open_page, site):
    """故意讓旁邊 400 段文字的字級跟著動：要抓得到。"""
    page = open_page(viewport={"width": 900, "height": 900})
    row = next(r for r in PARTS if r[0] == "accordion")
    stage(page, site, row, "#t{font-size:16px;transition:font-size .4s}#t.go{font-size:21px}")
    page.evaluate(
        "() => { const b = document.createElement('button'); b.onclick = () => document.querySelector('#t').classList.toggle('go'); document.body.append(b); B[0] = b; }"
    )
    # 每次只量一輪、取最大：量基準時被別的程式打斷，比例會偏低
    ratio = max(page.evaluate(MEASURE, [0, 1e9]) for _ in range(3))
    check("抓得到", ratio > LIMIT, ratio)


def test_blur_animations_stay_small():
    """會動的模糊最多 8px。"""
    for f in SOURCE.values():
        text = Path(f).read_text("utf-8")
        moving = re.findall(r"@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\}|\{[^{}]*filter: ?'blur[^{}]*\}", text)  # fmt: skip
        moving += [m for m in re.findall(r"\{[^{}]*\}", text) if re.search(r"transition:[^;}]*(?<!-)filter", m)]  # fmt: skip
        px = [float(n) for m in moving for n in re.findall(r"blur\(([\d.]+)px", m)]
        check(f"{f.stem} 的模糊動畫", all(n <= 8 for n in px), px)
