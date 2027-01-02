"""每個元件的每顆按鈕：按下去、滑過去，自己的大小不變，外框要變高變矮也要滑過去，不能突然跳。"""

import pytest
from conftest import ROOT, files_of
from support import check
from test_rule_check import PARTS, SKINS, groups

# 大小本來就代表內容的，不算跳
OK = {
    "charts": "長條的長度就是數值，換圖表時同一根會變形過去",
    "strip": "橫向的手風琴，展開的那一格變寬、其他變窄",
    "thread": "左邊那條線跟著回覆的高度走",
    "swipe": "整列是可以滑開的內容，封存後收掉",
}

SWEEP = """async only => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), painted = () => new Promise(r => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));
  const seen = x => x.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && x.offsetWidth > 0, name = x => (x.getAttribute('aria-label') || x.textContent || x.className).trim().replace(/\\s+/g, ' ').slice(0, 14);
  const GROWS = /height|grid|padding|margin|flex|^all$/, moving = e => [...e.root.getAnimations(), ...e.getAnimations()].some(a => a.id === 'soften' || (a.transitionProperty ? GROWS.test(a.transitionProperty) : a.effect?.getKeyframes().some(k => Object.keys(k).some(n => GROWS.test(n)))));
  // 畫格很慢時，短的動畫會在兩次取樣之間播完，所以開始播的那一刻就記下來
  const grew = new Set(), play = Element.prototype.animate; Element.prototype.animate = function (...a) { const run = play.apply(this, a), at = this.getRootNode().host || this; if (run.effect?.getKeyframes().some(k => Object.keys(k).some(n => GROWS.test(n)))) grew.add(at); return run; };
  await wait(900);
  const one = async spot => {
    const e = spot.querySelector('[look]') || spot.firstElementChild, who = spot.dataset.who, out = []; if (!e?.root) return out;
    const list = () => [...e.root.querySelectorAll('button,[role=button],[role=tab],[role=switch],[role=radio],[role=checkbox],[role=option],summary,label')].filter(x => !x.closest('[popover],dialog') && !x.disabled && seen(x));
    for (let i = 0; i < 6; i++) {
      const b = list()[i]; if (!b) break; const what = name(b), was = new Map(list().map(x => [x, [x.offsetWidth, x.offsetHeight]])), h0 = e.offsetHeight; let glide = moving(e); const big = new Map(); grew.delete(e);
      b.click(); const t0 = performance.now();
      while (performance.now() - t0 < 420) { await painted(); glide ||= grew.has(e) || moving(e); for (const [x, [w, h]] of was) if (x.isConnected && seen(x)) { const [p, q] = big.get(x) || [0, 0]; big.set(x, [Math.max(p, Math.abs(x.offsetWidth - w)), Math.max(q, Math.abs(x.offsetHeight - h))]); } }
      // 剛好在量的這一刻才變高變矮的，等下一格看有沒有開始滑
      const h = e.offsetHeight; if (Math.abs(h - h0) >= 6 && !glide) { await painted(); glide = grew.has(e) || moving(e); } if (Math.abs(h - h0) >= 6 && !glide) out.push(`${who} 按「${what}」外框突然從 ${h0} 變 ${h}`);
      for (const [x, [w, k]] of big) if (w > 1.5 || k > 1.5) out.push(`${who} 按「${what}」讓「${name(x)}」寬變 ${w} 高變 ${k}`);
      e.root.querySelectorAll('dialog[open]').forEach(d => d.close()); e.root.querySelectorAll(':popover-open').forEach(d => { try { d.hidePopover(); } catch {} });
    }
    return out;
  };
  return (await Promise.all([...document.querySelectorAll('.spot')].map(one))).flat();
}"""

# 行程檢視會把新增的行程放在現在；時間固定，才不會跟示範的行程重疊而並排變窄。
# 只換掉 Date：Playwright 的 clock 會連畫格的計時一起換掉，動畫就量不準。
# 每台電腦接的相機與麥克風不同，一律當作都沒接，權限元件才會走同一條路
PAGE = (
    "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
    "<script>{ const at = +new Date('2027-01-06T15:00'); window.Date = class extends Date { constructor(...a) { a.length ? super(...a) : super(at); } static now() { return at; } }; Object.assign(navigator.mediaDevices, { enumerateDevices: async () => [], getUserMedia: async () => { throw new DOMException('', 'NotFoundError'); } }); }</script><style>body{margin:0;position:relative;height:9000px}"
    ".spot{position:absolute;width:380px}</style>"
)


@pytest.fixture
def lay(open_page, site):
    """每個元件各放一塊，互相不推擠。"""

    def open_(rows, width=380):
        page = open_page(viewport={"width": 1300, "height": 900})
        files = dict.fromkeys(
            ["effects/core.js", "components/ui.js", *(f for r in rows for f in r[2])]
        )
        body = (
            PAGE
            + "".join(
                f'<div class=spot data-who="{n}" style="width:{width}px;left:{i % 3 * 420}px;top:{i // 3 * 900}px">{html}</div>'
                for i, (n, html, _) in enumerate(rows)
            )
            + "".join(f'<script src="{f}"></script>' for f in files)
        )
        page.route("**/_jump.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_jump.html")
        return page

    return open_


@pytest.mark.parametrize("rows", groups(PARTS, 9))
def test_pressing_never_makes_things_jump(lay, rows):
    found = lay(rows).evaluate(SWEEP)
    found = [x for x in found if x.split()[0] not in OK or "外框" in x]
    check("沒有突然變大變小", not found, "\n" + "\n".join(found))


@pytest.mark.parametrize("rows", groups([r for r in PARTS if "components/" in r[2][0]], 46))
def test_nothing_grows_by_itself(lay, rows):
    """沒人碰的時候，示範自己播放、一段一段出現，外框的大小都不變。"""
    page = lay(rows)
    page.wait_for_timeout(700)
    seen = {}
    size = "[...document.querySelectorAll('.spot')].map(s => [s.dataset.who, `${s.firstElementChild.offsetWidth}×${s.firstElementChild.offsetHeight}`])"
    for _ in range(14):
        for who, now in page.evaluate(size):
            seen.setdefault(who, set()).add(now)
        page.wait_for_timeout(400)
    moved = {who: sorted(v) for who, v in seen.items() if len(v) > 1}
    check("大小不變", not moved, moved)


@pytest.mark.parametrize("rows", groups(SKINS, 12))
def test_every_look_stays_put(lay, rows):
    found = lay(rows).evaluate(SWEEP)
    check("沒有突然變大變小", not found, "\n" + "\n".join(found))


@pytest.mark.parametrize("rows", groups([r for r in PARTS if "components/" in r[2][0]], 12))
def test_hovering_never_resizes(lay, rows):
    page = lay(rows)
    page.wait_for_timeout(900)
    found = []
    for spot in page.locator(".spot").all():
        who = spot.get_attribute("data-who")
        spot.scroll_into_view_if_needed()
        host = spot.locator("> *").first
        for i in range(min(3, spot.locator("button:visible").count())):
            b = spot.locator("button:visible").nth(i)
            box = b.bounding_box()
            if not box or box["y"] < 0 or box["y"] > 880:
                continue
            was = (
                host.evaluate("e => [e.offsetHeight, e.offsetWidth]"),
                b.evaluate("b => [b.offsetWidth, b.offsetHeight]"),
            )
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.wait_for_timeout(120)
            now = (
                host.evaluate("e => [e.offsetHeight, e.offsetWidth]"),
                b.evaluate("b => [b.offsetWidth, b.offsetHeight]"),
            )
            if any(
                abs(x - y) > 1
                for p, q in zip(was, now, strict=True)
                for x, y in zip(p, q, strict=True)
            ):
                found.append(f"{who} 滑過第 {i + 1} 顆：{was} → {now}")
    check("滑過不改大小", not found, "\n" + "\n".join(found))


@pytest.mark.parametrize(
    "tag, pick",
    [
        ("tabs options='Overview,Activity,Members' value='Overview'", "[role=tab]"),
        ("segment options='Day,Week,Month' value='Day'", "[role=radio]"),
        ("select options='Small,Medium,Large' value='Small'", "[role=radio],button"),
        ("toggles options='Left,Center,Right' value='Left'", "button"),
        ("cron", ".pre button"),
        ("viewswitch", ".seg button"),
        ("theme", ".seg button"),
    ],
)
def test_selected_label_keeps_its_width(lay, tag, pick):
    """選中時變粗，寬度不能跟著變；英文與數字最容易看出來。"""
    name = tag.split()[0]
    page = lay([[name, f"<curio-{tag}></curio-{name}>", [f"components/{name}.js"]]], 460)
    host = page.locator(f"curio-{name}")
    page.wait_for_timeout(300)
    wide = f"e => [...e.root.querySelectorAll({pick!r})].filter(b => b.offsetWidth).map(b => +b.getBoundingClientRect().width.toFixed(1))"
    was = host.evaluate(wide)
    check("至少兩顆", len(was) >= 2, was)
    for i in range(min(3, len(was))):
        host.locator(f"{pick} >> visible=true").nth(i).click()
        page.wait_for_timeout(260)
        now = host.evaluate(wide)
        check("寬度不變", all(abs(a - b) < 0.6 for a, b in zip(was, now, strict=True)), (was, now))


def test_softening_is_smooth_and_ends_clean(lay):
    """收起來時中間經過好幾種高度；停下後不留下樣式。"""
    page = lay([["callout", "<curio-callout></curio-callout>", ["components/callout.js"]]])
    page.wait_for_timeout(800)
    seen = page.locator("curio-callout").evaluate(
        """async e => { const H = new Set(); e.root.querySelector('[aria-expanded]')?.click(); const t0 = performance.now(); while (performance.now() - t0 < 500) { await new Promise(requestAnimationFrame); H.add(Math.round(e.getBoundingClientRect().height)); } return [H.size, e.getAttribute('style'), e.getAnimations().length]; }"""
    )
    check("有中間的高度", seen[0] > 3, seen)
    check("收乾淨", seen[2] == 0 and "height" not in (seen[1] or ""), seen)


def test_a_glide_between_two_samples_still_counts(lay):
    """取樣慢到整段滑動都沒看到，也不能說成突然變高。"""
    page = lay([["permission", "<curio-permission></curio-permission>", files_of("permission")]])
    page.evaluate(
        "{ const post = MessagePort.prototype.postMessage; MessagePort.prototype.postMessage = function (x) { setTimeout(() => post.call(this, x), 200); }; } null"
    )
    found = page.evaluate(SWEEP)
    check("有照著變高", page.locator("curio-permission .o.none").count() == 1)
    check("沒有突然變大變小", not found, found)


def test_a_real_jump_is_caught(lay):
    """外框沒有滑過去、直接變高時要抓得到。"""
    page = lay([["permission", "<curio-permission></curio-permission>", files_of("permission")]])
    page.evaluate(
        "{ const play = Element.prototype.animate; Element.prototype.animate = function (k, o) { return k[0]?.height ? {} : play.call(this, k, o); }; } null"
    )
    found = page.evaluate(SWEEP)
    check("抓得到", any("外框突然從" in x for x in found), found)


def test_reasons_still_apply():
    ids = {r[0] for r in PARTS}
    check("例外都還在", set(OK) <= ids and all(OK.values()), set(OK) - ids)
    check("用法寫在元件裡", (ROOT / "components/ui.js").read_text(encoding="utf-8").count("soften"))
