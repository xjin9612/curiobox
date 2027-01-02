"""平移縮放檢視：以游標與手指為中心、拖不出邊界、不攔住捲頁、鍵盤與焦點。"""

import pytest
from conftest import files_of
from support import check

BOX = "e => { const v = e.root.querySelector('.v').getBoundingClientRect(), c = e.root.querySelector('.c').getBoundingClientRect(); return [c.left - v.left, c.top - v.top, v.right - c.right, v.bottom - c.bottom].map(n => Math.round(n * 10) / 10); }"
SCALE = "e => new DOMMatrix(getComputedStyle(e.root.querySelector('.c')).transform).a"
# 畫面上的一點，落在內容裡的哪個位置
UNDER = "(e, [x, y]) => { const c = e.root.querySelector('.c').getBoundingClientRect(), k = new DOMMatrix(getComputedStyle(e.root.querySelector('.c')).transform).a; return [(x - c.left) / k, (y - c.top) / k]; }"
# 縮放有過渡，走完再量
STILL = "async e => { const c = e.root.querySelector('.c'); do await new Promise(requestAnimationFrame); while (c.getAnimations().length); }"
PLAN = '<div style="width:1200px;height:800px;background:#cde"><button id=a style="position:absolute;left:20px;top:20px">左上</button><button id=z style="position:absolute;right:20px;bottom:20px">右下</button></div>'


@pytest.fixture
def map_(open_page, site):
    def open_(inner=PLAN, attrs='label="平面圖" height="400"', **options):
        page = open_page(**{"viewport": {"width": 700, "height": 700}, **options})
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{{margin:20px;height:3000px}}</style><curio-panzoom {attrs}>{inner}</curio-panzoom>"
        body += "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of("panzoom"))
        )
        page.route("**/_pz.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_pz.html")
        page.wait_for_timeout(300)
        page.evaluate("window.hits = []; document.addEventListener('click', e => e.target.id && hits.push(e.target.id))")  # fmt: skip
        return page, page.locator("curio-panzoom")

    return open_


def near(a, b, off=1.5):
    return all(abs(x - y) <= off for x, y in zip(a, b, strict=True))


def test_starts_with_everything_in_view(map_):
    _, e = map_()
    left, top, right, bottom = e.evaluate(BOX)
    check("整張都看得到", min(left, top, right, bottom) >= 0, (left, top, right, bottom))
    check("放在中間", abs(left - right) < 1 and abs(top - bottom) < 1)


def test_wheel_leaves_the_page_alone_until_asked(map_):
    page, e = map_()
    page.mouse.move(200, 200)
    was = e.evaluate(SCALE)
    page.mouse.wheel(0, 200)
    check("頁面照常往下捲", lambda: page.evaluate("scrollY") > 100)
    check("沒有縮放", e.evaluate(SCALE) == was)
    check("說怎麼縮放", "Ctrl" in e.locator("small").inner_text())
    page.evaluate("scrollTo(0, 0)")
    page.wait_for_timeout(100)
    page.keyboard.down("Control")
    page.mouse.wheel(0, -200)
    page.keyboard.up("Control")
    check("按住 Ctrl 就縮放", lambda: e.evaluate(SCALE) > was * 1.1)
    page.mouse.click(200, 300)
    now = e.evaluate(SCALE)
    page.mouse.wheel(0, -200)
    check("點進去之後滾輪就縮放", lambda: e.evaluate(SCALE) > now * 1.1)
    check("頁面沒有跟著捲", page.evaluate("scrollY") == 0)
    page.keyboard.press("Escape")
    page.mouse.wheel(0, 200)
    check("離開後又回到捲頁", lambda: page.evaluate("scrollY") > 100)


@pytest.mark.parametrize("at", [(120, 120), (340, 220), (560, 330)])
def test_zoom_keeps_the_point_under_the_cursor(map_, at):
    page, e = map_()
    page.mouse.click(*at)
    page.mouse.wheel(0, -400)
    page.wait_for_timeout(80)
    was = e.evaluate(UNDER, list(at))
    page.mouse.wheel(0, -300)
    page.wait_for_timeout(80)
    now = e.evaluate(UNDER, list(at))
    check("同一點還在游標底下", near(was, now), (was, now))


def test_dragging_stops_at_the_edge(map_):
    page, e = map_()
    e.evaluate("e => e.zoom(2)")
    e.evaluate(STILL)
    for x, y, side in ((680, 680, (0, 1)), (-600, -600, (2, 3))):
        for _ in range(5):
            page.mouse.move(340, 220)
            page.mouse.down()
            page.mouse.move(x, y, steps=5)
            page.mouse.up()
        got = e.evaluate(BOX)
        check("邊緣剛好貼齊", all(abs(got[i]) <= 1 for i in side), got)


@pytest.mark.parametrize(("start", "steps"), [(140, 14), (140, 1), (8, 10)])
def test_drag_keeps_going_outside_the_box(map_, start, steps):
    """慢慢拖出去、一下甩出去、從框邊開始拖，圖都要跟著走完。"""
    page, e = map_(attrs='label="平面圖" height="400" style="margin-left:180px"')
    e.evaluate("e => e.zoom(3)")
    e.evaluate(STILL)
    b = e.locator(".v").bounding_box()
    x, y, far = b["x"] + start, b["y"] + 200, start + 140
    was = e.evaluate(BOX)[0]
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - far, y, steps=steps)
    check("拖到框外 140px，圖跟著走完", lambda: abs(was - e.evaluate(BOX)[0] - far) < 2, lambda: (was, e.evaluate(BOX)))  # fmt: skip
    page.mouse.up()
    now = e.evaluate(BOX)
    page.mouse.move(x, y)
    check("放開後不再跟", near(e.evaluate(BOX), now), (now, e.evaluate(BOX)))


def test_drag_works_when_the_page_stops_the_events(map_):
    page, e = map_()
    e.evaluate(
        "e => { e.zoom(3); for (const t of ['pointermove', 'pointerup']) document.body.addEventListener(t, v => v.stopPropagation()); }"
    )
    e.evaluate(STILL)
    was = e.evaluate(BOX)[0]
    page.mouse.move(340, 220)
    page.mouse.down()
    page.mouse.move(250, 220, steps=4)
    page.mouse.up()
    page.mouse.move(150, 220)
    check("跟著走，放開就停", lambda: abs(was - e.evaluate(BOX)[0] - 90) < 2, lambda: (was, e.evaluate(BOX)))  # fmt: skip


def test_first_enter_works_after_a_cut_off_pinch(map_):
    page, e = map_(has_touch=True)
    b = e.locator(".v").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + 200
    finger = page.context.new_cdp_session(page)
    for kind, gap in (("Start", 20), ("Move", 50), ("Cancel", None)):
        spots = [] if gap is None else [{"x": x - gap, "y": y, "id": 0}, {"x": x + gap, "y": y, "id": 1}]  # fmt: skip
        finger.send("Input.dispatchTouchEvent", {"type": f"touch{kind}", "touchPoints": spots})
    page.wait_for_timeout(50)
    page.locator("#a").press("Enter")
    check("第一次就按得到", page.evaluate("hits") == ["a"], page.evaluate("hits"))


def test_a_drag_is_not_a_click(map_):
    page, e = map_()
    b = page.locator("#a").bounding_box()
    x, y = b["x"] + 8, b["y"] + 5
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("#a").bounding_box()
    e.evaluate("e => e.fit()")
    e.evaluate(STILL)
    page.mouse.click(x, y)
    check("點得到裡面的按鈕", page.evaluate("hits") == ["a"])
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 60, y + 40, steps=4)
    page.mouse.up()
    check("拖過去不算按", page.evaluate("hits") == ["a"], page.evaluate("hits"))


def test_keyboard_does_everything(map_):
    page, e = map_()
    e.locator(".v").focus()
    small = e.evaluate(SCALE)
    for _ in range(4):
        page.keyboard.press("+")
    e.evaluate(STILL)
    check("加號放大", e.evaluate(SCALE) > small * 2)
    was = e.evaluate(BOX)
    page.keyboard.press("ArrowRight")
    e.evaluate(STILL)
    check("往右看，內容往左移", e.evaluate(BOX)[0] < was[0] - 20, (was, e.evaluate(BOX)))
    page.keyboard.press("-")
    page.keyboard.press("0")
    e.evaluate(STILL)
    check("0 看全部", abs(e.evaluate(SCALE) - small) < 0.001)
    check("頁面沒有跟著捲", page.evaluate("scrollY") == 0)


def test_tab_brings_things_into_view(map_):
    page, e = map_()
    e.evaluate("e => e.zoom(3)")
    e.evaluate(STILL)
    e.locator(".v").focus()
    for name in ("a", "z"):
        page.keyboard.press("Tab")
        e.evaluate(STILL)
        inside = page.evaluate(
            "n => { const b = document.getElementById(n).getBoundingClientRect(), v = document.querySelector('curio-panzoom').root.querySelector('.v').getBoundingClientRect(); return document.activeElement.id === n && b.left >= v.left && b.right <= v.right && b.top >= v.top && b.bottom <= v.bottom; }",
            name,
        )
        check(f"{name} 在畫面裡", inside)


@pytest.mark.parametrize("hidden", [False, True])
def test_zoom_right_after_it_is_added(map_, hidden):
    """剛放上頁面或藏著的時候就縮放，顯示後照樣是那個倍數。"""
    page, _ = map_("<i></i>")
    page.evaluate(
        """([html, hidden]) => { const d = document.createElement('div'); d.hidden = hidden; d.innerHTML = `<curio-panzoom id=late height="400">${html}</curio-panzoom>`; document.body.prepend(d); late.zoom(1); }""",
        [PLAN, hidden],
    )
    page.wait_for_timeout(150)
    page.evaluate("late.parentNode.hidden = false")
    e = page.locator("#late")
    check("是原尺寸", lambda: abs(e.evaluate(SCALE) - 1) < 0.01, lambda: e.evaluate(SCALE))
    e.evaluate("e => e.fit()")
    e.evaluate(STILL)
    check("之後照常看全部", e.evaluate(SCALE) < 1, e.evaluate(SCALE))


def test_zoom_holds_when_a_picture_arrives_late(map_):
    """圖片還沒載入就指定倍率，載入後照樣是那個倍數、停在正中央；動手之後就不再套用。"""
    page, e = map_('<img style="display:block;width:100%">', 'size="480" height="400"')
    page.evaluate(
        "() => { window.log = []; const z = document.querySelector('curio-panzoom'); z.addEventListener('change', e => log.push(e.detail.scale)); z.zoom(1); }"
    )
    page.wait_for_timeout(100)
    page.evaluate(
        """() => { document.querySelector('img').src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="1000"><rect width="480" height="1000" fill="gold"/></svg>'); }"""
    )
    high = "e => e.root.querySelector('.c').offsetHeight"
    check("圖載入了", lambda: e.evaluate(high) == 1000, lambda: e.evaluate(high))
    e.evaluate(STILL)
    check("還是原尺寸", e.evaluate(SCALE) == 1, e.evaluate(SCALE))
    _, top, _, bottom = e.evaluate(BOX)
    check("停在正中央", abs(top - bottom) < 2, (top, bottom))
    check("沒有多報", page.evaluate("log") == [1], page.evaluate("log"))
    page.set_viewport_size({"width": 500, "height": 700})
    page.wait_for_timeout(100)
    check("改寬度不變", e.evaluate(SCALE) == 1, e.evaluate(SCALE))
    check("還是沒有多報", page.evaluate("log") == [1], page.evaluate("log"))
    e.evaluate("e => e.root.querySelector('.mi').click()")
    e.evaluate(STILL)
    now = e.evaluate(SCALE)
    page.set_viewport_size({"width": 520, "height": 700})
    page.wait_for_timeout(100)
    check("動手後照自己的", now < 1 and abs(e.evaluate(SCALE) - now) < 0.01, e.evaluate(SCALE))


def test_last_zoom_wins(map_):
    """藏著時指定一次、顯示後馬上再指定一次，之後改寬度也維持最後那次。"""
    page, e = map_()
    e.evaluate("e => { e.style.display = 'none'; e.zoom(2); e.style.display = ''; e.zoom(1.5); }")
    e.evaluate(STILL)
    for w in (700, 600):
        page.set_viewport_size({"width": w, "height": 700})
        page.wait_for_timeout(100)
        check("是 1.5 倍", e.evaluate(SCALE) == 1.5, e.evaluate(SCALE))


def test_zoom_while_hidden_within_a_frame(map_):
    """同一格裡藏起來、指定倍率、再顯示，不用等改寬度就會套用。"""
    _, e = map_()
    e.evaluate("e => { e.style.display = 'none'; e.zoom(2); e.style.display = ''; }")
    check("是 2 倍", lambda: e.evaluate(SCALE) == 2, lambda: e.evaluate(SCALE))


def test_swapping_the_picture_keeps_the_zoom(map_):
    """換圖還在載入時，倍率不會先掉下去；這時按放大，是從原本的倍率往上。"""
    page, e = map_('<img style="display:block">')
    svg = """k => { const i = document.querySelector('img'); i.src = k ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="gold"/></svg>') : ''; if (!k) i.removeAttribute('src'); }"""
    wide = "e => e.root.querySelector('.c').offsetWidth"
    page.evaluate(svg, True)
    check("圖載入了", lambda: e.evaluate(wide) == 1200, lambda: e.evaluate(wide))
    e.evaluate("e => e.zoom(2)")
    e.evaluate(STILL)
    page.evaluate(svg, False)
    check("圖拿掉了", lambda: e.evaluate(wide) < 100, lambda: e.evaluate(wide))
    page.wait_for_timeout(50)
    shown = e.locator("output").inner_text()
    check("還是 2 倍", shown == "200%", shown)
    e.evaluate("e => e.root.querySelector('.pl').click()")
    page.evaluate(svg, True)
    check("圖又載入了", lambda: e.evaluate(wide) == 1200, lambda: e.evaluate(wide))
    e.evaluate(STILL)
    check("從 2 倍往上", abs(e.evaluate(SCALE) - 2.8) < 0.01, e.evaluate(SCALE))
    left, top, right, bottom = e.evaluate(BOX)
    check("還在正中央", abs(left - right) < 2 and abs(top - bottom) < 2, (left, top, right, bottom))


def test_swapping_the_picture_keeps_the_place(map_):
    """自己放大、拖到別處後換圖，載入完還在原來的地方。"""
    block = '<div id=b style="width:1200px;height:800px;background:#cde"></div>'
    page, e = map_(block)
    e.evaluate("e => e.root.querySelector('.pl').click()")
    e.evaluate("e => e.root.querySelector('.pl').click()")
    e.evaluate(STILL)
    e.locator(".v").focus()
    page.keyboard.press("ArrowLeft")
    e.evaluate(STILL)
    was = e.evaluate(BOX)
    for shown in ("none", ""):
        page.evaluate("v => { b.style.display = v; }", shown)
        page.wait_for_timeout(60)
    check("沒有跳走", near(e.evaluate(BOX), was), (was, e.evaluate(BOX)))


# 依序做完這些操作，回傳最後的倍率、畫面中央是內容的哪一點、按鈕狀態與每一次事件。
# gaps 寫每一步之前要不要先讓內容量不到：swap 是內容變成空的，flat 是只剩寬度，stay 是只剩寬度而且全部做完才恢復，hide 是整個藏起來，flash 是同一格裡藏了又顯示，blink 是同一格裡內容空了又回來
STEPS = """async ([ops, gaps]) => {
  const two = async () => { for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); }, z = document.querySelector('curio-panzoom'), b = z.firstElementChild, $ = s => z.root.querySelector(s);
  const log = []; z.addEventListener('change', e => { log.push(e.detail.scale); });
  const tall = b.style.height, back = () => { b.style.display = z.style.display = ''; b.style.height = tall; };
  for (const [i, op] of ops.entries()) {
    const gap = gaps[i], brief = gap === 'flash' || gap === 'blink'; if (gap === 'swap' || gap === 'blink') b.style.display = 'none'; else if (gap === 'flat' || gap === 'stay') b.style.height = 0; else if (gap) z.style.display = 'none'; if (!brief) await two();
    if (op.startsWith('Arrow')) $('.v').dispatchEvent(new KeyboardEvent('keydown', { key: op, bubbles: true, cancelable: true })); else if (op === 'fit') z.fit(); else if (op === '+') $('.pl').click(); else if (op === '-') $('.mi').click(); else if (op[0] === 'w') z.style.width = op.slice(1) + 'px'; else z.zoom(+op);
    if (!brief) await two(); if (gap !== 'stay') back(); await two();
  }
  back(); await two(); const m = new DOMMatrix($('.c').style.transform), v = $('.v');
  return [m.a, (v.clientWidth / 2 - m.e) / m.a, (v.clientHeight / 2 - m.f) / m.a, $('.mi').ariaDisabled === 'true', $('.pl').ariaDisabled === 'true', log.length, ...log];
}"""


@pytest.mark.parametrize(
    "ops",
    [
        "2 ArrowRight ArrowDown +",
        "+ + +",
        "+ + ArrowLeft -",
        "2 fit +",
        "+ -",
        "4 - +",
        "0.5 - - - +",
        "2 fit 1.5 w500",
        "2 ArrowRight 1.5 w500 w640",
        "0.6 + w640 w500",
        "0.3 w500 w640 ArrowUp 9 w500",
    ],
)
@pytest.mark.parametrize("gap", ["swap", "flat", "stay", "hide", "flash", "blink"])
def test_gaps_change_nothing(map_, ops, gap):
    """換圖載入中或藏起來時照樣操作，結果和一直看得到時完全一樣。"""
    ops, got = ops.split(), []
    for gaps in ([""] * len(ops), [gap] * len(ops)):
        page, _ = map_(reduced_motion="reduce")
        got.append(page.evaluate(STEPS, [ops, gaps]))
    check("事件一樣多", len(got[0]) == len(got[1]), got)
    check("倍率、位置、按鈕與事件都一樣", near(*got, off=0.01), got)


@pytest.mark.parametrize("loading", ["eager", "lazy"])
@pytest.mark.parametrize("attrs", ['size="1200" height="400"', 'height="400"'])
def test_swapping_a_plain_picture(map_, attrs, loading):
    """一般的圖直接放進來，捲到長圖下方時換一張；等載入時不跳走，延遲載入的圖也會開始下載。"""
    page, e = map_("<img>", attrs)
    svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='4000'><rect width='1200' height='4000' fill='gold'/></svg>"
    held = []
    page.route("**/next*", lambda r: held.append(r))
    swap = "([src, loading]) => { const i = new Image(); i.loading = loading; i.src = src; document.querySelector('curio-panzoom').replaceChildren(i); }"
    high = "e => e.root.querySelector('.c').offsetHeight"
    page.evaluate(swap, [f"data:image/svg+xml,{svg}", "eager"])
    check("圖載入了", lambda: e.evaluate(high) == 4000, lambda: e.evaluate(high))
    e.evaluate("e => e.zoom(2)")
    e.locator(".v").focus()
    page.keyboard.press("ArrowDown")
    e.evaluate(STILL)
    was = e.evaluate(BOX)
    page.evaluate(swap, ["/next", loading])
    check("開始下載", lambda: page.wait_for_timeout(20) or held, held)
    page.wait_for_timeout(50)
    held[0].fulfill(content_type="image/svg+xml", body=svg)
    check("新圖載入了", lambda: e.evaluate(high) == 4000, lambda: e.evaluate(high))
    check("沒有跳走", lambda: near(e.evaluate(BOX), was), lambda: (was, e.evaluate(BOX)))


def test_content_that_shrinks_for_a_moment(map_):
    """同一格裡內容變小、指定倍率、又變回原樣，之後還是照真正的大小拖到底。"""
    page, e = map_(PLAN, reduced_motion="reduce")
    e.evaluate(
        "e => { const b = e.firstElementChild; b.style.width = '300px'; e.zoom(2); b.style.width = '1200px'; }"
    )
    off = lambda: (lambda b: abs(b[0] - b[2]))(e.evaluate(BOX))  # noqa: E731
    check("停在正中央", lambda: off() < 2, off)
    e.locator(".v").focus()
    for _ in range(60):
        page.keyboard.press("ArrowRight")
    check("拖得到右緣", abs(e.evaluate(BOX)[2]) < 2, e.evaluate(BOX))


@pytest.mark.parametrize("back", ["b.style.display = ''", "requestAnimationFrame(() => { b.style.display = ''; })"])  # fmt: skip
def test_content_back_before_the_frame(map_, back):
    """內容空了就指定倍率，畫面更新前又回來：那一格就真的放大，不會只有讀數變。"""
    _, e = map_(PLAN, reduced_motion="reduce")
    got = e.evaluate(
        f"async e => {{ const b = e.firstElementChild, frame = () => new Promise(requestAnimationFrame); b.style.display = 'none'; e.zoom(2); {back}; await frame(); await frame(); return e.root.querySelector('.c').style.transform; }}"
    )
    check("下一格開始時已經是 2 倍", "scale(2)" in got, got)


@pytest.mark.parametrize("call", ["z.zoom(x.contentRect.width / 1000)", "z.fit()"])
def test_zoom_from_a_resize_observer(map_, call):
    """在內容的尺寸通知裡指定倍率，不會讓瀏覽器丟出繞圈的錯誤。"""
    page, e = map_(PLAN, reduced_motion="reduce")
    page.evaluate(
        f"() => {{ window.bad = []; addEventListener('error', e => bad.push(e.message)); const z = document.querySelector('curio-panzoom'); z.zoom(2); new ResizeObserver(([x]) => {{ {call}; }}).observe(z.firstElementChild); }}"
    )
    for w in (1400, 1500):
        page.evaluate(
            "w => { document.querySelector('curio-panzoom').firstElementChild.style.width = w + 'px'; }",
            w,
        )
        page.wait_for_timeout(80)
    check("沒有錯誤", page.evaluate("bad") == [], page.evaluate("bad"))
    want = 1.5 if "zoom" in call else 628 / 1500
    check("倍率對", lambda: abs(e.evaluate(SCALE) - want) < 0.01, lambda: e.evaluate(SCALE))


def test_same_size_is_not_drawn_twice(map_):
    """大小沒變時只畫一次，縮放的過渡不會被打斷。"""
    page, e = map_()
    page.wait_for_timeout(50)
    got = e.evaluate(
        "async e => { const out = e.root.querySelector('output'); let n = 0; new MutationObserver(L => { n += L.length; }).observe(out, { childList: true }); e.zoom(2); for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); return [n, e.root.querySelector('.c').getAnimations().length]; }"
    )
    check("只畫一次，過渡正在播", got == [1, 1], got)


def test_checks_again_once_and_stops_when_removed(map_):
    """同一格裡連叫三次只再核對一次；叫完就移除的，不再核對。"""
    page, _ = map_(PLAN, reduced_motion="reduce")
    got = page.evaluate(
        """async () => { const z = document.querySelector('curio-panzoom'), v = z.root.querySelector('.v'), P = ResizeObserver.prototype, was = P.observe; let n = 0; P.observe = function (t, o) { if (t === v) n++; return was.call(this, t, o); };
  const run = async f => { n = 0; f(); for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); return n; };
  const out = [await run(() => { z.zoom(2); z.fit(); z.zoom(3); }), await run(() => { z.zoom(1); z.remove(); })]; P.observe = was; return out; }"""
    )
    check("一次、零次", got == [1, 0], got)


def test_picture_can_be_hidden(map_):
    """直接放進來的圖加上 hidden 就看不到，拿掉又回來。"""
    page, e = map_("<img id=i width=1200 height=800>")
    shown = "() => i.getClientRects().length"
    check("看得到", page.evaluate(shown) == 1)
    page.evaluate("i.hidden = true")
    check("藏起來了", page.evaluate(shown) == 0)
    page.evaluate("i.hidden = false")
    check("又回來了", page.evaluate(shown) == 1)
    check("大小照舊", lambda: abs(e.evaluate(SCALE) - 0.475) < 0.05, lambda: e.evaluate(SCALE))


def test_hidden_spare_picture_does_not_hold_it_up(map_):
    """旁邊放一張藏起來、還沒下載的備用圖，顯示中的圖變矮時照樣重排。"""
    page, e = map_('<img id=a style="display:block"><img hidden loading=lazy src="/spare">')
    swap = "h => { a.src = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='${h}'/>`; }"
    for h in (800, 200):
        page.evaluate(swap, h)
        if h == 800:
            page.wait_for_timeout(100)
            e.evaluate("e => e.zoom(1)")
    gap = lambda: (lambda b: abs(b[1] - b[3]))(e.evaluate(BOX))  # noqa: E731
    tall = "e => e.root.querySelector('.c').offsetHeight"
    check("變矮了", lambda: e.evaluate(tall) == 200, lambda: e.evaluate(tall))
    check("停在正中央", lambda: gap() < 2, gap)


# 改寬度，等它重排完
WIDE = "async (e, w) => { e.style.width = w + 'px'; for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); }"


def test_fit_waits_for_the_first_look(map_):
    """還沒量到過內容時，按看全部或 0 不會取消先指定的倍率。"""
    page, e = map_('<div id=late style="width:1200px;height:0"></div>')
    e.evaluate("e => e.zoom(2)")
    e.locator(".al").click()
    e.locator(".v").press("0")
    page.evaluate("late.style.height = '800px'")
    check("是 2 倍", lambda: e.evaluate(SCALE) == 2, lambda: e.evaluate(SCALE))


def test_resizing_through_fit_remembers_you_moved(map_):
    """拖到最左邊後，變寬到暫時看得到全部、再變窄，不會跳回正中央。"""
    page, e = map_('<div style="width:1000px;height:400px"></div>', reduced_motion="reduce")
    e.evaluate(WIDE, 560)
    e.evaluate("e => e.zoom(.6)")
    e.locator(".v").focus()
    for _ in range(3):
        page.keyboard.press("ArrowLeft")
    check("靠在左緣", e.evaluate(BOX)[0] == 0, e.evaluate(BOX))
    for w in (640, 660, 560):
        e.evaluate(WIDE, w)
    check("還靠在左緣", e.evaluate(BOX)[0] == 0, e.evaluate(BOX))


def test_wheel_at_the_limit_moves_nothing(map_):
    """已經放到最大再往上滾，不算移動過，改寬度時還是停在正中央。"""
    _, e = map_(reduced_motion="reduce")
    e.evaluate(
        "e => { e.zoom(4); const v = e.root.querySelector('.v'), r = v.getBoundingClientRect(); v.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, clientX: r.left + 60, clientY: r.top + 60, bubbles: true, cancelable: true })); }"
    )
    e.evaluate(WIDE, 460)
    left, _, right, _ = e.evaluate(BOX)
    check("停在正中央", abs(left - right) < 2, (left, right))


def test_focus_does_not_forget_the_zoom(map_):
    """焦點把欄位帶進畫面後，程式指定的倍率還在：變窄再變寬會回到那個倍率。"""
    page, e = map_('<div style="width:1000px;height:400px;background:#cde"><input id=f style="position:absolute;left:0;top:20px"></div>', 'height="400"', viewport={"width": 560, "height": 700})  # fmt: skip
    e.evaluate("e => e.zoom(.6)")
    e.evaluate(STILL)
    page.locator("#f").focus()
    page.set_viewport_size({"width": 760, "height": 700})
    page.wait_for_timeout(100)
    check("太寬時放大到剛好", e.evaluate(SCALE) > 0.65, e.evaluate(SCALE))
    page.set_viewport_size({"width": 560, "height": 700})
    page.wait_for_timeout(100)
    check("回到 0.6 倍", abs(e.evaluate(SCALE) - 0.6) < 0.001, e.evaluate(SCALE))


def test_resizing_keeps_the_place_you_moved_to(map_):
    """拖到別處之後才由程式縮放，改寬度不會跳回正中央。"""
    page, e = map_()
    e.evaluate("e => e.zoom(1.5)")
    e.evaluate(STILL)
    e.locator(".v").focus()
    for _ in range(4):
        page.keyboard.press("ArrowRight")
    b = e.locator(".v").bounding_box()
    mid = [b["x"] + b["width"] / 2, b["y"] + b["height"] / 2]
    e.evaluate(STILL)
    seen = e.evaluate(UNDER, mid)
    e.evaluate("e => e.zoom(2)")
    e.evaluate(STILL)
    check("縮放當下也留在原地", near(e.evaluate(UNDER, mid), seen), (seen, e.evaluate(UNDER, mid)))
    was = e.evaluate(BOX)
    page.set_viewport_size({"width": 690, "height": 700})
    page.wait_for_timeout(100)
    now = e.evaluate(BOX)
    check("左緣沒有跳", abs(now[0] - was[0]) < 12, (was, now))


def test_buttons_and_limits(map_):
    page, e = map_()
    pl, mi = e.locator(".pl"), e.locator(".mi")
    check("看全部時不能再縮小", mi.get_attribute("aria-disabled") == "true")
    pl.focus()
    for _ in range(12):
        page.keyboard.press("Enter")
    check("最多四倍", lambda: abs(e.evaluate(SCALE) - 4) < 0.01, lambda: e.evaluate(SCALE))
    check("到頂了就說", pl.get_attribute("aria-disabled") == "true")
    check("焦點還在放大鈕", e.evaluate("e => e.root.activeElement.matches('.pl')"))
    check("寫出倍率", e.locator("output").inner_text() == "400%")
    e.locator(".al").click()
    check("回到看全部", lambda: mi.get_attribute("aria-disabled") == "true")


def touch(cdp, kind, *points):
    cdp.send(
        "Input.dispatchTouchEvent",
        {
            "type": kind,
            "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(points)],
        },
    )


def test_pinch_zooms_around_the_fingers(map_):
    page, e = map_(viewport={"width": 390, "height": 700}, has_touch=True, is_mobile=True)
    cdp = page.context.new_cdp_session(page)
    small = e.evaluate(SCALE)
    box = e.locator(".v").bounding_box()
    y = round(box["y"] + box["height"] / 2)
    was = e.evaluate(UNDER, [195, y])
    touch(cdp, "touchStart", (175, y), (215, y))
    for i in range(1, 9):
        touch(cdp, "touchMove", (175 - i * 10, y), (215 + i * 10, y))
    now = e.evaluate(UNDER, [195, y])
    touch(cdp, "touchEnd")
    check("放大了", e.evaluate(SCALE) > small * 3, (small, e.evaluate(SCALE)))
    check("兩指中間那一點沒跑掉", near(was, now, 12), (was, now))
    check("頁面沒有被放大", page.evaluate("visualViewport.scale") == 1)


@pytest.fixture
def swipe():
    def go(page):
        cdp = page.context.new_cdp_session(page)
        touch(cdp, "touchStart", (195, 330))
        for i in range(1, 10):
            touch(cdp, "touchMove", (195, 330 - i * 20))
        touch(cdp, "touchEnd")
        page.wait_for_timeout(300)

    return go


PHONE = {"viewport": {"width": 390, "height": 700}, "has_touch": True, "is_mobile": True}


def test_one_finger_scrolls_the_page(map_, swipe):
    page, _ = map_(**PHONE)
    swipe(page)
    check("一根手指照常捲頁", page.evaluate("scrollY") > 60, page.evaluate("scrollY"))


def test_default_is_a_flow_and_fits_a_phone(map_):
    page, e = map_("", "", viewport={"width": 320, "height": 700})
    check("示範是關係圖", e.locator("curio-flow .n").count() == 8)
    check("不撐寬", page.evaluate("document.documentElement.scrollWidth") <= 320)
    check("整張看得到", min(e.evaluate(BOX)) >= -0.5, e.evaluate(BOX))


def test_reduced_motion_jumps(map_):
    _page, e = map_(reduced_motion="reduce")
    e.locator(".pl").click()
    moving = e.evaluate("e => e.root.querySelector('.c').getAnimations().length")
    check("直接到位", moving == 0, moving)


def test_a_tap_does_not_trap_the_page(map_, swipe):
    """整張都看得到時沒有東西可以拖，點過也照常捲頁。"""
    page, _ = map_(**PHONE)
    page.touchscreen.tap(195, 200)
    swipe(page)
    check("照常捲頁", page.evaluate("scrollY") > 60, page.evaluate("scrollY"))


def test_one_finger_drags_once_zoomed_in(map_, swipe):
    """放大之後不用先點，單指就能拖圖。"""
    page, e = map_(**PHONE)
    e.evaluate("e => e.zoom(1.5)")
    e.evaluate(STILL)
    was = e.evaluate(BOX)
    swipe(page)
    now = e.evaluate(BOX)
    check("拖的是圖，頁面不動", page.evaluate("scrollY") == 0 and now[1] < was[1] - 60, (page.evaluate("scrollY"), was, now))  # fmt: skip


INNER = {
    "清單": '<div id=i style="position:absolute;left:40px;top:250px;width:260px;height:200px;overflow:auto"><div style="height:900px">長清單</div></div>',
    "多行文字": '<textarea id=i style="position:absolute;left:40px;top:250px;width:260px;height:200px">' + "一行\n" * 60 + "</textarea>",
    "滑桿": '<input id=i type=range value=50 style="position:absolute;left:40px;top:330px;width:260px;height:44px">',
}  # fmt: skip


@pytest.mark.parametrize("what", INNER)
def test_things_inside_keep_their_own_gesture(map_, what):
    """圖裡可以捲的、可以拖的東西，單指照樣用得到，圖不跟著動。"""
    page, e = map_(f'<div style="position:relative;width:360px;height:700px">{INNER[what]}</div>', **PHONE)  # fmt: skip
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("#i").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    was, cdp = e.evaluate(BOX), page.context.new_cdp_session(page)
    dx, dy = (8, 0) if what == "滑桿" else (0, -10)
    touch(cdp, "touchStart", (x, y))
    for i in range(1, 10):
        touch(cdp, "touchMove", (x + dx * i, y + dy * i))
        page.wait_for_timeout(16)
    touch(cdp, "touchEnd")
    used = "document.getElementById('i').type === 'range' ? +document.getElementById('i').value - 50 : document.getElementById('i').scrollTop"
    check("裡面的有反應", lambda: page.evaluate(used) > 10, lambda: page.evaluate(used))
    check("圖沒動", near(e.evaluate(BOX), was), (was, e.evaluate(BOX)))


def test_second_finger_still_zooms_from_inside(map_):
    """第一指按在清單上，第二指放上來照樣縮放。"""
    page, e = map_(f'<div style="position:relative;width:360px;height:700px">{INNER["清單"]}</div>', **PHONE)  # fmt: skip
    b = page.locator("#i").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    was, cdp = e.evaluate(SCALE), page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x - 20, y))
    touch(cdp, "touchStart", (x - 20, y), (x + 20, y))
    for i in range(1, 8):
        touch(cdp, "touchMove", (x - 20 - i * 6, y), (x + 20 + i * 6, y))
    touch(cdp, "touchEnd")
    check("放大了", e.evaluate(SCALE) > was * 1.5, (was, e.evaluate(SCALE)))


def test_mouse_drags_from_a_link(map_):
    """連結寫了 touch-action 也一樣：用滑鼠從上面拖是拖圖，不會點下去。"""
    page, e = map_(PLAN.replace("<button id=a", "<button id=a class=t").replace("left:20px;top:20px", "left:500px;top:350px;width:200px;height:90px;touch-action:pan-y"))  # fmt: skip
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("#a").bounding_box()
    x, y = b["x"] + 100, b["y"] + 45
    was = e.evaluate(BOX)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 70, y, steps=6)
    page.mouse.up()
    check("圖跟著動", abs(e.evaluate(BOX)[0] - was[0] - 70) < 2, (was, e.evaluate(BOX)))
    check("沒有點下去", page.evaluate("hits") == [], page.evaluate("hits"))


@pytest.mark.parametrize("first", ["滑桿", "空白處"])
def test_zooming_with_a_finger_on_a_slider(map_, site, first):
    """一指按著裡面的滑桿、一指在別處，不管誰先放上來都只縮放，滑桿不變。"""
    page, e = map_('<div style="width:360px;height:380px;padding:150px 30px 0;box-sizing:border-box"><curio-slider value=50></curio-slider></div>', **PHONE)  # fmt: skip
    page.add_script_tag(url=f"{site}/components/slider.js")
    page.wait_for_timeout(300)
    b = page.locator("curio-slider [role=slider]").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    page.evaluate(
        "() => { window.told = []; document.querySelector('curio-slider').addEventListener('change', e => told.push(e.detail.value)); }"
    )
    was, cdp = e.evaluate(SCALE), page.context.new_cdp_session(page)
    way = 1 if first == "滑桿" else -1

    def two(i):
        return [(x - i * 7, y), (x + 60 + i * 7, y + 70)][::way]

    touch(cdp, "touchStart", two(0)[0])
    touch(cdp, "touchStart", *two(0))
    for i in range(1, 9):
        touch(cdp, "touchMove", *two(i))
    touch(cdp, "touchEnd")
    check("放大了", e.evaluate(SCALE) > was * 1.2, (was, e.evaluate(SCALE)))
    check("滑桿沒變", page.evaluate("told") == [], page.evaluate("told"))


def test_a_pin_made_with_drag_moves_alone(map_):
    """圖裡用 Curio.drag 做的標記，拖它時底圖不跟著動。"""
    page, e = map_('<div style="position:relative;width:1200px;height:800px;background:#cde"><button id=pin style="position:absolute;left:560px;top:360px;width:80px;height:80px">標記</button></div>')  # fmt: skip
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    page.evaluate(
        "() => Curio.drag(pin, { move: (e, dx, dy) => { pin.style.transform = `translate(${dx}px,${dy}px)`; } })"
    )
    x, y = (lambda b: (b["x"] + 40, b["y"] + 40))(page.locator("#pin").bounding_box())
    was = e.evaluate(BOX)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 80, y, steps=8)
    page.mouse.up()
    check("底圖沒動", near(e.evaluate(BOX), was), (was, e.evaluate(BOX)))
    check("標記動了", "translate(80px" in page.locator("#pin").get_attribute("style"))


PIN = '<div style="position:relative;width:1200px;height:800px;background:#cde"><button id=pin style="position:absolute;left:560px;top:360px;width:80px;height:80px;touch-action:none">標記</button><button id=next style="position:absolute;left:700px;top:360px">下一個</button></div>'
MOVE = "() => Curio.drag(pin, { move: (e, dx, dy) => { pin.style.transform = `translate(${dx}px,${dy}px)`; } })"


@pytest.mark.parametrize("inside", ["", "overflow:auto;"])
@pytest.mark.parametrize("how", ["mouse", "touch"])
def test_dragging_a_pin_is_not_a_click(map_, how, inside):
    """拖完標記放手，不會打開它，手指只拖一小段、標記放在可以捲的區塊裡也一樣；原地點一下、拖完再點，都打得開。"""
    inner = PIN.replace("position:relative;", f"position:relative;{inside}").replace(
        "</button></div>",
        "</button><i style='position:absolute;top:1200px;width:1px;height:1px'></i></div>",
    )
    page, e = map_(inner, **(PHONE if how == "touch" else {}))
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    page.evaluate(MOVE)
    x, y = (lambda b: (b["x"] + 40, b["y"] + 40))(page.locator("#pin").bounding_box())
    cdp = page.context.new_cdp_session(page)

    def tap(x, y):
        if how == "touch":
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)

    def drag(dx):
        if how == "mouse":
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + dx, y, steps=4)
            page.mouse.up()
            return
        touch(cdp, "touchStart", (x, y))
        touch(cdp, "touchMove", (x + dx / 2, y))
        touch(cdp, "touchMove", (x + dx, y))
        page.wait_for_timeout(90)
        # 手指的點擊比放手晚，晚多少不一定；自己在 40 毫秒後送一次，結果才固定
        page.evaluate(
            "() => addEventListener('pointerup', () => setTimeout(() => pin.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 })), 40), { once: true, capture: true })"
        )
        touch(cdp, "touchEnd")

    hits = lambda: page.evaluate("hits")  # noqa: E731
    tap(x, y)
    check("點一下打得開", lambda: hits() == ["pin"], hits)
    drag(10)
    check("標記動了", "translate(10px" in page.locator("#pin").get_attribute("style"))
    page.wait_for_timeout(500)
    check("拖完不算點", hits() == ["pin"], hits())
    page.locator("#pin").press("Enter")
    tap(x + 10, y)
    check("之後照常", lambda: hits() == ["pin"] * 3, hits)


def test_dragging_a_pin_inside_a_closed_shadow(map_):
    """整張圖放在外人的封閉 Shadow DOM 裡，拖完標記一樣不算點擊。"""
    page, _ = map_("<i></i>")
    page.evaluate(
        """html => { const box = document.createElement('div'); document.body.prepend(box); const r = box.attachShadow({ mode: 'closed' }); r.innerHTML = `<curio-panzoom height="400">${html}</curio-panzoom>`; window.pz = r.firstChild; window.pin = pz.querySelector('#pin'); window.hits = []; pin.onclick = () => hits.push('pin'); }""",
        PIN,
    )
    page.wait_for_function("pz.root?.querySelector('.c').getBoundingClientRect().width > 0")
    page.evaluate("pz.zoom(1)")
    page.evaluate(f"({STILL})(pz)")
    page.evaluate(MOVE)
    x, y = page.evaluate("() => { const b = pin.getBoundingClientRect(); return [b.left + 40, b.top + 40]; }")  # fmt: skip
    page.mouse.click(x, y)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 60, y, steps=4)
    page.mouse.up()
    check("標記動了", "translate(60px" in page.evaluate("pin.style.transform"))
    check("只有點的那一下", page.evaluate("hits") == ["pin"], page.evaluate("hits"))


def test_turned_off_while_dragging_a_pin(map_):
    """拖標記到一半整張圖停用，恢復後第一次按鍵就有反應。"""
    page, e = map_(PIN)
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    page.evaluate(MOVE)
    x, y = (lambda b: (b["x"] + 40, b["y"] + 40))(page.locator("#pin").bounding_box())
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 60, y, steps=4)
    e.evaluate("e => e.toggleAttribute('disabled', true)")
    page.mouse.up()
    e.evaluate("e => e.toggleAttribute('disabled', false)")
    page.locator("#next").press("Enter")
    check("第一次就有反應", page.evaluate("hits") == ["next"], page.evaluate("hits"))


def test_brief_lock_does_not_hand_over(map_, site):
    """拖裡面的滑桿時它停用一下又恢復，這一指不會改成拖圖。"""
    page, e = map_('<div style="width:360px;height:700px;padding:330px 30px 0;box-sizing:border-box"><curio-slider value=50></curio-slider></div>', **PHONE)  # fmt: skip
    page.add_script_tag(url=f"{site}/components/slider.js")
    page.wait_for_timeout(300)
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("curio-slider [role=slider]").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    was, cdp = e.evaluate(BOX), page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x, y))
    for i in range(1, 5):
        touch(cdp, "touchMove", (x + i * 8, y))
    page.evaluate("document.querySelector('curio-slider').toggleAttribute('disabled', true)")
    page.evaluate("document.querySelector('curio-slider').toggleAttribute('disabled', false)")
    for i in range(5, 14):
        touch(cdp, "touchMove", (x + i * 8, y - i * 8))
    touch(cdp, "touchEnd")
    check("圖沒動", near(e.evaluate(BOX), was), (was, e.evaluate(BOX)))


def test_disabling_it_while_a_slider_inside_is_dragged(map_, site):
    """拖裡面的滑桿時停用整張圖：滑桿停住，圖也不接手。"""
    page, e = map_('<div style="width:360px;height:700px;padding:330px 30px 0;box-sizing:border-box"><curio-slider value=50></curio-slider></div>', **PHONE)  # fmt: skip
    page.add_script_tag(url=f"{site}/components/slider.js")
    page.wait_for_timeout(300)
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("curio-slider [role=slider]").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    cdp = page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x, y))
    for i in range(1, 5):
        touch(cdp, "touchMove", (x + i * 8, y))
    e.evaluate(
        "e => { window.told = 0; e.addEventListener('change', () => told++); e.setAttribute('disabled', ''); }"
    )
    was = e.evaluate(BOX)
    for i in range(5, 14):
        touch(cdp, "touchMove", (x + i * 8, y - i * 8))
    touch(cdp, "touchEnd")
    check("都停住了", near(e.evaluate(BOX), was) and page.evaluate("told") == 0, (was, e.evaluate(BOX), page.evaluate("told")))  # fmt: skip


@pytest.mark.parametrize("step", [4, 10, 14])
@pytest.mark.parametrize("scrolls", [True, False], ids=["可以捲", "不用捲"])
def test_swiping_over_a_list_that_needs_a_long_press(map_, site, scrolls, step):
    """要長按才能拖的清單，直接滑過去：清單能捲就捲清單，不能捲就拖圖。"""
    box = "height:150px;overflow:auto" if scrolls else ""
    page, e = map_(f'<div style="position:relative;width:360px;height:900px"><div id=i style="position:absolute;left:30px;top:330px;width:300px;{box}"><curio-sortable></curio-sortable></div></div>', **PHONE)  # fmt: skip
    page.add_script_tag(url=f"{site}/components/sortable.js")
    page.wait_for_timeout(300)
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("curio-sortable li").first.bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    was, cdp = e.evaluate(BOX), page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x, y))
    for i in range(1, 80 // step + 1):
        touch(cdp, "touchMove", (x, y - step * i))
        page.wait_for_timeout(16)
    touch(cdp, "touchEnd")
    top = "document.getElementById('i').scrollTop"
    if scrolls:
        check("捲的是清單", lambda: page.evaluate(top) > 10, lambda: page.evaluate(top))
        check("圖沒動", near(e.evaluate(BOX), was), (was, e.evaluate(BOX)))
    else:
        check("拖的是圖", e.evaluate(BOX)[1] < was[1] - 30, (was, e.evaluate(BOX)))


def test_list_that_keeps_its_own_events_still_scrolls(map_):
    """清單自己攔下 pointerdown 時，照樣捲得動。"""
    page, e = map_(f'<div style="position:relative;width:360px;height:700px">{INNER["清單"]}</div>', **PHONE)  # fmt: skip
    page.evaluate(
        "document.getElementById('i').addEventListener('pointerdown', e => e.stopPropagation())"
    )
    e.evaluate("e => e.zoom(1)")
    e.evaluate(STILL)
    b = page.locator("#i").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    cdp = page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x, y))
    for i in range(1, 10):
        touch(cdp, "touchMove", (x, y - 10 * i))
        page.wait_for_timeout(16)
    touch(cdp, "touchEnd")
    top = "document.getElementById('i').scrollTop"
    check("捲得動", lambda: page.evaluate(top) > 10, lambda: page.evaluate(top))


def test_disabled_stops_the_finger_that_began_inside(map_):
    """從清單開始、加入縮放的那一指，停用時也要停。"""
    page, e = map_(f'<div style="position:relative;width:360px;height:700px">{INNER["清單"]}</div>', **PHONE)  # fmt: skip
    b = page.locator("#i").bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    cdp = page.context.new_cdp_session(page)
    touch(cdp, "touchStart", (x - 20, y))
    touch(cdp, "touchStart", (x - 20, y), (x + 20, y))
    for i in range(1, 8):
        touch(cdp, "touchMove", (x - 20 - i * 6, y), (x + 20 + i * 6, y))
    # 只放開第二指
    up = {"type": "touchEnd", "touchPoints": [{"x": x + 62, "y": y, "id": 1}]}
    cdp.send("Input.dispatchTouchEvent", up)
    e.evaluate(
        "e => { window.told = 0; e.addEventListener('change', () => told++); e.setAttribute('disabled', ''); }"
    )
    was = e.evaluate(BOX)
    for i in range(1, 7):
        touch(cdp, "touchMove", (x - 62 + i * 10, y + i * 10))
    touch(cdp, "touchEnd")
    check("停在當下", near(e.evaluate(BOX), was) and page.evaluate("told") == 0, (was, e.evaluate(BOX), page.evaluate("told")))  # fmt: skip


def test_small_picture_never_blocks_the_page(map_, swipe):
    """放大後上下仍然整張看得到，單指照常捲頁。"""
    page, e = map_('<div style="width:180px;height:140px;background:#cde"></div>', **PHONE)
    e.locator(".pl").click()
    e.evaluate(STILL)
    swipe(page)
    check("照常捲頁", page.evaluate("scrollY") > 60, page.evaluate("scrollY"))


def test_takes_the_gesture_from_safari(map_):
    """iOS 的 Safari 要擋下 touch 與 gesture 事件，才不會把手勢拿去捲頁或縮放整頁。"""
    _, e = map_(**PHONE)
    taken = """e => { const v = e.root.querySelector('.v'), out = {}, finger = type => v.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 9, pointerType: 'touch', clientX: 50, clientY: 50 }));
      finger('pointerdown');
      const touch = (type, n) => { const t = new TouchEvent(type, { bubbles: true, cancelable: true, touches: Array.from({ length: n }, (_, i) => new Touch({ identifier: i, target: v, clientX: 50 + i * 40, clientY: 50 })) }); v.dispatchEvent(t); return t.defaultPrevented; };
      for (const type of ['touchstart', 'touchmove']) for (const n of [1, 2]) out[type + n] = touch(type, n);
      for (const type of ['gesturestart', 'gesturechange']) { const g = new Event(type, { bubbles: true, cancelable: true }); v.dispatchEvent(g); out[type] = g.defaultPrevented; }
      finger('pointercancel'); return out; }"""
    both = {"touchstart2": True, "touchmove2": True, "gesturestart": True, "gesturechange": True}
    got = e.evaluate(taken)
    check("整張看得到時只接兩指", got == both | {"touchstart1": False, "touchmove1": False}, got)
    e.evaluate("e => e.zoom(1.5)")
    got = e.evaluate(taken)
    check("放大後單指移動也接，按下不擋，裡面的按鈕才點得到", got == both | {"touchstart1": False, "touchmove1": True}, got)  # fmt: skip
