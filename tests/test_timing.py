"""動效時間：按鈕、選單、對話框照 rules/rules.js 的時間表，鍵盤打開的不播。"""

import json
import subprocess

import pytest
from conftest import ROOT
from support import check
from test_interrupt import FLOAT, NO_BUTTON, OPEN, opener, stage  # noqa: F401
from test_rule_check import BASE, PARTS, SKINS, groups

TIMES = json.loads(
    subprocess.run(
        [
            "node",
            "-e",
            "globalThis.window=globalThis;require('./rules/rules.js');console.log(JSON.stringify(RULES.find(r=>r.id==='timing').times))",
        ],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout
)  # fmt: skip
# 按鈕的回饋：顏色、亮度、陰影、縮放。位置與大小的移動是另一回事，不在這裡
FEEDBACK = ["color", "background", "background-color", "border-color", "box-shadow", "filter", "opacity", "scale", "--la"]  # fmt: skip
SLOW = """([props, most]) => { const out = [], all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]);
  for (const s of document.querySelectorAll('.spot')) for (const e of all(s)) { if (!e.matches('button,[role=button],[role=tab],[role=menuitem],[role=radio]') || e.classList.contains('card')) continue;
    const c = getComputedStyle(e), P = c.transitionProperty.split(', '), D = c.transitionDuration.split(', ').map(parseFloat);
    // 會消失的按鈕，透明度跟著位置一起走
    if (P.includes('visibility')) continue;
    P.forEach((p, i) => { const ms = D[i % D.length] * 1000; if (props.includes(p) && ms > most) out.push(`${s.dataset.who} ${e.className} ${p} ${ms}`); }); }
  return out; }"""


@pytest.fixture
def show(open_page, site):
    def open_(rows):
        page = open_page(viewport={"width": 1000, "height": 900})
        files = dict.fromkeys([*BASE, *(f for r in rows for f in r[2])])
        body = (
            "<!doctype html><meta charset=utf-8><style>.spot{width:380px}</style>"
            + "".join(f'<div class=spot data-who="{n}">{html}</div>' for n, html, _ in rows)
            + "".join(f"<script src={f}></script>" for f in files)
        )
        page.route("**/_t.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_t.html")
        page.wait_for_function("[...document.querySelectorAll('.spot *')].every(e => !e.localName.startsWith('curio-') || e.mounted)")  # fmt: skip
        return page

    return open_


@pytest.mark.parametrize("rows", groups(PARTS + SKINS, 40))
def test_buttons_answer_in_time(show, rows):
    slow = show(rows).evaluate(SLOW, [FEEDBACK, TIMES["button"][1]])
    check("按鈕的回饋在時間表內", not slow, slow)


# 從按下開始，到離最後的樣子只差 2% 為止；彈簧最後那一兩個像素看不出來
SETTLE = r"""() => new Promise(done => { const all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]); const L = all(document).filter(e => e.matches('[popover],dialog'));
  const look = () => L.flatMap(e => { if (!e.matches(':popover-open') && !e.open) return [0, 0, 0, 0, 0]; const r = e.getBoundingClientRect(), m = (e.style.clipPath.match(/inset\(([^r)]*)/)?.[1] || '0').trim().split(/\s+/).map(parseFloat), [t, x = t, b = t, l = x] = m.map(v => Math.max(0, v)); return [r.left + l, r.top + t, r.right - x, r.bottom - b, getComputedStyle(e).opacity * 100]; });
  const log = [[0, look()]], t0 = performance.now(); (function go() { const t = performance.now() - t0; log.push([t, look()]); if (t < 1100) return requestAnimationFrame(go);
    const end = log.at(-1)[1], open = log.filter(([, v]) => v.some(Boolean)).map(([, v]) => v), span = end.map((_, i) => Math.max(...open.map(v => v[i])) - Math.min(...open.map(v => v[i]))), far = v => v.some((n, i) => Math.abs(n - end[i]) > Math.max(1, span[i] * .02)); done(log.findLast(([, v]) => far(v))?.[0] ?? 0); })(); })"""


# 沒有 GPU 時，模糊會讓一格變成六十毫秒，量不出原本的時間
PLAIN = """() => { const s = new CSSStyleSheet(); s.replaceSync('*,*::before,*::after,dialog::backdrop{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;filter:none!important}');
  (function go(r) { r.adoptedStyleSheets = [...r.adoptedStyleSheets, s]; for (const e of r.querySelectorAll('*')) if (e.shadowRoot) go(e.shadowRoot); })(document); }"""


def settle(page, act):
    page.evaluate(f"() => {{ window.took = ({SETTLE})(); }}")
    act()
    return page.evaluate("window.took")


@pytest.mark.parametrize("row", [pytest.param(r, id=r[0]) for r in FLOAT if r[0] not in NO_BUTTON])
def test_layers_open_in_time(stage, row):  # noqa: F811
    page = stage(row)
    page.evaluate(PLAIN)
    spot = opener(page)
    took = settle(page, lambda: page.mouse.click(*spot))
    kind = "dialog" if page.evaluate("() => { const all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]); return all(document).some(e => e.matches('dialog[open]')); }") else "menu"  # fmt: skip
    print(row[0], round(took))
    # 含一兩格的誤差
    check(f"{kind} 打開的時間", took <= TIMES[kind][1] + 80, took)


@pytest.mark.parametrize("name", ["dialog", "drawer", "sheet", "expand"])
def test_leaving_is_faster(stage, name):  # noqa: F811
    page = stage(next(r for r in PARTS if r[0] == name))
    page.evaluate(PLAIN)
    spot = opener(page)
    come, go = [], []
    # 電腦忙的時候會變慢，各量三次取最快的
    for _ in range(3):
        come.append(settle(page, lambda: page.mouse.click(*spot)))
        go.append(settle(page, lambda: page.mouse.click(500, 10)))
        check("關得掉", page.evaluate(OPEN) == 0)
    check("離場比進場快", min(go) < min(come), (come, go))


KEYS = """() => { window.moved = 0; const all = r => [...r.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]);
  (function go() { for (const e of all(document).filter(e => e.matches(':popover-open,dialog[open]'))) if (e.style.clipPath || /translate|scale/.test(e.style.transform.replace(/translateY\\(0(px)?\\)/, '')) && e.localName !== 'dialog' || e.getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().duration > 20)) moved++; requestAnimationFrame(go); })(); }"""


@pytest.mark.parametrize("row", [pytest.param(r, id=r[0]) for r in FLOAT if r[0] not in NO_BUTTON])
def test_keyboard_opens_at_once(stage, row):  # noqa: F811
    page = stage(row)
    x, y = opener(page)
    page.evaluate(
        "([x, y]) => { let e = document.elementFromPoint(x, y); while (e.shadowRoot) e = e.shadowRoot.elementFromPoint(x, y); (e.closest('button,input,[tabindex]') || e).focus(); }",
        [x, y],
    )
    page.keyboard.press("Shift")
    page.evaluate(KEYS)
    page.keyboard.press("Enter")
    page.wait_for_timeout(80)
    if not page.evaluate(OPEN):
        page.keyboard.press("ArrowDown")
    check("鍵盤打得開", lambda: page.evaluate(OPEN))
    page.wait_for_timeout(200)
    check("直接到位，不播動畫", page.evaluate("moved") == 0, page.evaluate("moved"))
