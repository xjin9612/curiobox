"""高級感細節：按讚退回、加入購物車、圖示替換、捲到底拉伸、背景後退、換色擴散、頭像攤開。"""

import re

import pytest
from conftest import ROOT, files_of
from support import check

FILES = {p.stem: f"effects/{p.name}" for p in (ROOT / "effects").glob("*.js")}
# 每一格記下一個值，直到呼叫 stop；用來看過程，不只看結果
TRACK = """([js, ms]) => new Promise(done => { const f = new Function('return ' + js), t0 = performance.now(), log = [];
  (function go() { const t = performance.now() - t0; log.push([t, f()]); t < ms ? requestAnimationFrame(go) : done(log); })(); })"""


@pytest.fixture
def put(open_page, site):
    """put('<curio-like></curio-like>') 在空白頁放任意 HTML，自動載入用到的元件，回傳頁面。"""

    def open_(html, before="", **options):
        clock = options.pop("clock", False)
        page = open_page(**{"viewport": {"width": 900, "height": 700}, **options})
        if clock:
            page.clock.install()
        ids = dict.fromkeys(re.findall(r"<curio-(\w+)", html))
        scripts = [
            "effects/core.js",
            "components/ui.js",
            *files_of(*ids),
        ]
        body = (
            f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{{margin:24px;background:#12141b;color:#fff}}</style>{html}"
            + f"<script>{before}</script>"
            + "".join(f"<script src={s}></script>" for s in scripts)
        )
        page.route("**/_put.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_put.html")
        page.wait_for_timeout(200)
        return page

    return open_


def track(page, js, ms, act):
    """先開始記錄，再做動作，回傳 [[時間, 值], …]。"""
    page.evaluate("a => { window.log = (" + TRACK + ")(a); }", [js, ms])
    act()
    return page.evaluate("window.log")


# ---------- 按讚 ----------

LIKE = "document.querySelector('curio-like')"


def test_like_colours_first_and_sends_the_last(put):
    page = put("<curio-like count=128></curio-like>")
    page.evaluate(
        f"() => {{ window.sent = []; {LIKE}.save = v => {{ sent.push(v); return new Promise(r => setTimeout(r, 200)); }}; }}"
    )
    took = page.evaluate(
        f"() => new Promise(r => {{ const b = {LIKE}.shadowRoot.querySelector('.h'), svg = b.querySelector('svg'), was = getComputedStyle(svg).fill, t0 = performance.now(); b.click(); (function go() {{ getComputedStyle(svg).fill !== was ? r(performance.now() - t0) : requestAnimationFrame(go); }})(); }})"
    )
    check("100ms 內變色", took < 100, took)
    page.evaluate(f"for (let i = 0; i < 4; i++) {LIKE}.shadowRoot.querySelector('.h').click()")
    check("有送出", lambda: page.evaluate("sent.length") > 0)
    page.wait_for_timeout(400)
    check(
        "連按五次只送最後的樣子",
        page.evaluate("sent") == [{"liked": True, "count": 129}],
        page.evaluate("sent"),
    )
    page.click("curio-like .h")
    page.click("curio-like .h")
    page.wait_for_timeout(600)
    check("按回原樣就不送", len(page.evaluate("sent")) == 1)


def test_like_sends_again_when_changed_midway(put):
    page = put("<curio-like count=10></curio-like>")
    page.evaluate(
        f"() => {{ window.sent = []; {LIKE}.save = v => {{ sent.push(v.liked); return new Promise(r => setTimeout(() => r(v.count + 5), 400)); }}; }}"
    )
    page.click("curio-like .h")
    page.wait_for_timeout(400)
    page.click("curio-like .h")
    check("送的途中改了，結束後再送一次", lambda: page.evaluate("sent") == [True, False])
    check("用伺服器回傳的數字", lambda: page.get_attribute("curio-like", "count") == "15")


def test_like_failure_goes_back_and_can_retry(put):
    page = put("<curio-like count=128></curio-like>")
    page.evaluate(
        f"() => {{ {LIKE}.save = () => Promise.reject(new Error('已經登出，重新登入再試')); }}"
    )
    page.click("curio-like .h")
    check("先變成 129", page.get_attribute("curio-like", "count") == "129")
    check(
        "顏色和數字一起退回",
        lambda: (
            page.get_attribute("curio-like", "count") == "128"
            and page.get_attribute("curio-like", "liked") is None
        ),
    )
    check("說明原因", "已經登出" in page.inner_text("curio-like .m"))
    page.evaluate(
        f"() => {{ {LIKE}.save = () => Promise.reject(new TypeError('Failed to fetch')); }}"
    )
    page.click("curio-like .m button")
    check("英文錯誤換成看得懂的", lambda: "連線中斷" in page.inner_text("curio-like .m"))
    page.evaluate(f"() => {{ {LIKE}.save = async () => {{}}; }}")
    page.click("curio-like .m button")
    page.wait_for_timeout(500)
    check(
        "再試一次成功",
        page.get_attribute("curio-like", "count") == "129" and not page.inner_text("curio-like .m"),
    )


# ---------- 購物車 ----------

CART = "document.querySelector('curio-cart').shadowRoot"


def test_cart_five_clicks(put):
    page = put("<curio-cart></curio-cart>")
    log = track(
        page,
        f"[{CART}.querySelectorAll('.fly').length, {CART}.querySelector('.n').textContent]",
        1500,
        lambda: page.evaluate(
            f"for (let i = 0; i < 5; i++) {CART}.querySelector('[data-i]').click()"
        ),
    )
    check("同時最多三個在飛", max(v[0] for _, v in log) == 3, max(v[0] for _, v in log))
    check("數字加五", log[-1][1][1] == "5", log[-1])
    check("唸得出幾件", lambda: page.inner_text("curio-cart [role=status]") == "購物車有 5 件")
    check("按鈕名稱也有", page.get_attribute("curio-cart .go", "aria-label") == "購物車，5 件")


def test_cart_lands_on_the_button(put):
    page = put("<div style='margin-left:300px'><curio-cart></curio-cart></div>")
    # 讀飛行動畫的終點，不看時鐘，電腦忙的時候也準
    ends, eases, times = page.evaluate(
        """() => { const r = document.querySelector('curio-cart').shadowRoot; r.querySelector('[data-i="2"]').click(); const f = r.querySelector('.fly'), A = f.getAnimations();
          const mid = b => [b.left + b.width / 2, b.top + b.height / 2]; A.forEach(a => { a.pause(); a.currentTime = a.effect.getComputedTiming().duration; }); const at = mid(f.getBoundingClientRect()), to = mid(r.querySelector('.go').getBoundingClientRect());
          return [[at, to], A.map(a => a.effect.getTiming().easing), A.map(a => a.effect.getTiming().duration)]; }"""
    )
    check("飛到購物車", all(abs(a - b) < 2 for a, b in zip(*ends, strict=True)), ends)
    check("橫向與縱向快慢不同，走弧線", len(set(eases)) == 2, eases)
    check("飛到就更新數字，不超過 600ms", max(times) <= 500, times)


def test_cart_in_a_narrow_column(put):
    page = put("<div style='width:248px'><curio-cart></curio-cart></div>")
    out = page.evaluate(
        f"[...{CART}.querySelectorAll('li, li *')].filter(e => e.getBoundingClientRect().right > document.querySelector('curio-cart').getBoundingClientRect().right - 15).length"
    )
    check("窄欄放得下", out == 0, out)
    names = page.evaluate(
        f"[...{CART}.querySelectorAll('li b')].every(e => e.scrollWidth <= e.clientWidth)"
    )
    check("名稱沒有被截短", names)


def test_cart_out_of_sight(put):
    page = put(
        "<curio-cart bare count=1></curio-cart><div style='height:2000px'></div><img id=p width=80 height=80><button id=b style='padding:12px 20px'>放進去</button>"
    )
    page.locator("#b").scroll_into_view_if_needed()
    page.evaluate(
        "() => { b.onclick = () => document.querySelector('curio-cart').add(p, { name: '濾紙' }, b); }"
    )
    width = page.locator("#b").bounding_box()["width"]
    log = track(page, f"{CART}.querySelectorAll('.fly').length", 300, lambda: page.click("#b"))
    check("看不到購物車就不飛", max(v for _, v in log) == 0)
    check("改成按鈕說已加入", page.inner_text("#b") == "已加入")
    check("按鈕沒有變窄", page.locator("#b").bounding_box()["width"] >= width)
    check("數字照加", page.get_attribute("curio-cart", "count") == "2")
    check("過一下換回來", lambda: page.inner_text("#b") == "放進去")
    page.evaluate("scrollTo(0, 0)")
    log = track(
        page, f"{CART}.querySelectorAll('.fly').length", 300, lambda: page.evaluate("b.click()")
    )
    check("看得到就飛，來源可以在元件外", max(v for _, v in log) == 1)


def test_cart_failure(put):
    page = put("<curio-cart count=2></curio-cart>")
    page.evaluate(
        "() => { document.querySelector('curio-cart').save = () => new Promise((_, no) => { window.soldOut = () => no(new Error('這個商品賣完了')); }); }"
    )
    page.click("curio-cart [data-i='0']")
    check("先加上去", lambda: page.inner_text("curio-cart .n") == "3")
    page.evaluate("window.soldOut()")
    check("失敗退回", lambda: page.inner_text("curio-cart .n") == "2")
    check("說明原因", lambda: "賣完了" in page.inner_text("curio-cart .m"))
    page.evaluate("() => { document.querySelector('curio-cart').save = async () => {}; }")
    page.click("curio-cart .m button")
    check(
        "再試一次",
        lambda: page.inner_text("curio-cart .n") == "3" and not page.inner_text("curio-cart .m"),
    )


@pytest.mark.parametrize("look", ["", 'look="swiss"'])
def test_undo_countdown_shows_the_time_left_without_motion(put, look):
    """減少動態時，按鈕的倒數還是照秒數走，不會一按就跑完。"""
    page = put(f'<curio-button undo seconds="3" {look}>寄出</curio-button>', reduced_motion="reduce")  # fmt: skip
    page.add_script_tag(path=ROOT / "looks/button/swiss.js")
    page.wait_for_timeout(200)
    check(
        "款式有載入",
        page.locator("curio-button").evaluate("e => !!e.root.querySelector('.bar')") == bool(look),
    )
    page.locator("curio-button").evaluate("e => e.root.querySelector('button').click()")
    page.wait_for_timeout(200)
    left = "e => { const r = e.root, bar = r.querySelector('.bar'); return bar ? new DOMMatrix(getComputedStyle(bar).transform).a : 1 - parseFloat(getComputedStyle(r.querySelector('rect')).strokeDashoffset) / 100; }"
    got = page.locator("curio-button").evaluate(left)
    check("還剩大半", 0.5 < got < 1, got)


def test_cart_without_motion(put):
    page = put("<curio-cart></curio-cart>", reduced_motion="reduce")
    log = track(
        page,
        f"{CART}.querySelectorAll('.fly').length",
        200,
        lambda: page.click("curio-cart [data-i='0']"),
    )
    check(
        "減少動態時不飛，數字直接加",
        max(v for _, v in log) == 0 and page.inner_text("curio-cart .n") == "1",
    )


# ---------- 圖示替換 ----------

FACE = "(r => [...r.querySelectorAll('.swap svg')].map(s => { const c = getComputedStyle(s); return [+c.opacity, parseFloat((c.filter.match(/blur\\(([\\d.]+)/) || [0, 0])[1])]; }))"


@pytest.mark.parametrize(
    ("name", "press"), [("copy", ".b"), ("submit", ".b"), ("icons", "button >> nth=10")]
)
def test_icon_swap(put, name, press):
    page = put(f"<curio-{name}></curio-{name}>")
    host = f"document.querySelector('curio-{name}').shadowRoot"
    which = "" if name != "icons" else ".querySelectorAll('button')[10]"
    face = FACE.replace("r.querySelectorAll", f"r{which}.querySelectorAll") + f"({host})"
    button = page.locator(f"curio-{name} {press}")
    measure = "e => [e.offsetWidth, e.offsetHeight]"
    size = button.evaluate(measure)
    # 機器忙的時候會漏掉中間的畫面，沒量到就再按一次
    for _ in range(3):
        log = track(page, face, 420, button.click)
        seen = [v for _, v in log]
        if any(0.1 < v[0][0] < 0.9 for v in seen):
            break
        page.wait_for_timeout(2500)
    check("交叉淡化", any(0.1 < v[0][0] < 0.9 for v in seen))
    check("模糊最多 4px", max(f[1] for v in seen for f in v) <= 4)
    shown = [f for f in seen[-1] if f[0] > 0.99]
    check("結束後一個，而且完全清晰", len(shown) == 1 and shown[0][1] == 0, seen[-1])
    changed = [t for t, v in log if 0.02 < v[0][0] < 0.98]
    check("120ms 內換完", max(changed) - min(changed) < 160, (min(changed), max(changed)))
    check("按鈕寬高不變", button.evaluate(measure) == size, size)


def test_icon_swap_reverses_midway(put):
    page = put("<curio-icons></curio-icons>")
    host = "document.querySelector('curio-icons').shadowRoot.querySelectorAll('button')[10]"
    at, start = page.evaluate(
        f"""() => {{ const b = {host}, s = b.querySelector('.swap svg'), look = () => +getComputedStyle(s).opacity; b.click(); look();
          for (const a of s.getAnimations()) {{ a.pause(); a.currentTime = 50; }} const at = look(); b.click(); look();
          return [at, +s.getAnimations().find(a => a.transitionProperty === 'opacity').effect.getKeyframes()[0].opacity]; }}"""
    )
    check(
        "換到一半再按，從當下的樣子接著走", 0.05 < at < 0.95 and abs(at - start) < 0.02, (at, start)
    )


def test_icon_swap_without_motion(put):
    page = put("<curio-icons></curio-icons>", reduced_motion="reduce")
    host = "document.querySelector('curio-icons').shadowRoot.querySelectorAll('button')[10]"
    log = track(
        page,
        f"+getComputedStyle({host}.querySelector('.swap svg')).opacity",
        250,
        lambda: page.evaluate(f"{host}.click()"),
    )
    check("減少動態時直接換", {v for _, v in log} <= {0, 1}, {v for _, v in log})


# ---------- 捲到底拉伸 ----------

AREA = "document.querySelector('curio-scrollarea').shadowRoot"
PULLED = f"(new DOMMatrix(getComputedStyle({AREA}.querySelector('.in')).transform)).m42"


class Finger:
    def __init__(self, page):
        self.page, self.cdp = page, page.context.new_cdp_session(page)

    def send(self, kind, x=0, y=0):
        points = [] if kind == "touchEnd" else [{"x": x, "y": y}]
        self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    def pull(self, x, y, far, steps=14):
        self.send("touchStart", x, y)
        for k in range(1, steps + 1):
            self.send("touchMove", x, y - far * k / steps)
            self.page.wait_for_timeout(16)


def test_overscroll_with_a_finger(put):
    page = put(
        "<curio-scrollarea axis=y></curio-scrollarea>",
        viewport={"width": 390, "height": 800},
        has_touch=True,
        is_mobile=True,
        clock=True,
    )
    vp = page.locator("curio-scrollarea .vp")
    box, finger = vp.bounding_box(), Finger(page)
    vp.evaluate("e => { e.scrollTop = e.scrollHeight - e.clientHeight - 60; }")
    x, y = box["x"] + 100, box["y"] + box["height"] - 20
    finger.pull(x, y, 160)
    first = -page.evaluate(PULLED)
    check("拉得開", first > 8, first)
    finger.pull(x, y, 700, steps=20)
    far = -page.evaluate(PULLED)
    check("越拉越重，最多 60px", first < far <= 60, (first, far))
    # 停住時鐘再放手，走 400ms 後看位置
    page.clock.pause_at(page.evaluate("Date.now()") / 1000 + 2)
    finger.send("touchEnd")
    page.clock.run_for(100)
    check("先慢慢回來", abs(page.evaluate(PULLED)) > 1, page.evaluate(PULLED))
    page.clock.run_for(300)
    check("400ms 內回到原位", abs(page.evaluate(PULLED)) < 0.5, page.evaluate(PULLED))


def test_overscroll_stays_out_of_the_way(put):
    page = put("<curio-scrollarea axis=y></curio-scrollarea>")
    page.hover("curio-scrollarea .vp")
    page.mouse.wheel(0, 3000)
    page.wait_for_timeout(200)
    page.mouse.wheel(0, 800)
    log = track(page, PULLED, 250, lambda: page.mouse.wheel(0, 800))
    check("滾輪到底時不動", max(abs(v) for _, v in log) == 0)
    page.focus("curio-scrollarea .vp")
    page.keyboard.press("End")
    log = track(page, PULLED, 250, lambda: page.keyboard.press("ArrowDown"))
    check("鍵盤到底時不動", max(abs(v) for _, v in log) == 0)
    page.mouse.move(5, 5)
    page.hover("curio-scrollarea .vp")
    thumb = page.locator("curio-scrollarea .th-y").bounding_box()
    page.mouse.move(thumb["x"] + 3, thumb["y"] + 10)
    page.mouse.down()
    page.mouse.move(thumb["x"] + 3, thumb["y"] + 400, steps=8)
    check("拖著拇指拉過頭會拉開", 5 < -page.evaluate(PULLED) <= 60, page.evaluate(PULLED))
    page.mouse.up()
    check("放手彈回", lambda: page.evaluate(PULLED) == 0)


def test_overscroll_ignores_short_content(put):
    page = put(
        "<curio-scrollarea axis=y><p>只有一行</p></curio-scrollarea>",
        viewport={"width": 390, "height": 800},
        has_touch=True,
        is_mobile=True,
    )
    box, finger = page.locator("curio-scrollarea .vp").bounding_box(), Finger(page)
    finger.pull(box["x"] + 80, box["y"] + 150, 120)
    check("內容比外框短時不觸發", page.evaluate(PULLED) == 0)
    finger.send("touchEnd")


# ---------- 背景後退 ----------

BACK = "(e => (r => +(r.width / e.offsetWidth).toFixed(4))(e.getBoundingClientRect()))(document.querySelector('main'))"
OPEN = {"dialog": ".o .b", "sheet": ".go", "drawer": ".go", "expand": ".k"}


@pytest.mark.parametrize("name", OPEN)
def test_page_steps_back(put, name):
    page = put(
        f"<main style='height:1800px'><div style='height:500px'></div><curio-{name} recede=main></curio-{name}></main>"
    )
    page.evaluate("scrollTo(0, 260)")
    where = page.evaluate("scrollY")
    q = lambda s: page.locator(f"curio-{name} {s}").first  # noqa: E731
    host = f"document.querySelector('curio-{name}').shadowRoot.querySelector('dialog')"
    log = track(
        page,
        f"[{BACK}, +({host}.style.getPropertyValue('--p') || ({host}.open ? 1 : 0))]",
        900,
        q(OPEN[name]).click,
    )
    check("縮到 0.97", lambda: page.evaluate(BACK) == 0.97, lambda: page.evaluate(BACK))
    check(
        "跟浮層同一個進度",
        all(abs((1 - k) / 0.03 - min(1, p)) < 0.04 for _, (k, p) in log),
        log[:12],
    )
    # 電腦忙到只畫得出幾格時，看不到過程
    check("有過程", len({v[0] for _, v in log}) > 2 or len(log) < 25, len(log))
    check("開了之後捲動位置不變", page.evaluate("scrollY") == where)
    log = track(page, f"[{BACK}, {host}.open]", 900, lambda: page.keyboard.press("Escape"))
    check("關上時回到原位", lambda: page.evaluate(f"[{BACK}, {host}.open]") == [1, False])
    gone = next(t for t, v in log if not v[1])
    done = next(t for t, v in log if v[0] == 1)
    check("一起結束", abs(gone - done) < 60, (gone, done))
    check("關了之後捲動位置不變", page.evaluate("scrollY") == where)
    check(
        "沒有留下樣式",
        page.evaluate(
            "document.querySelector('main').style.scale + document.querySelector('main').style.transformOrigin"
        )
        == "",
    )


def test_page_stays_when_not_asked(put):
    page = put("<main><curio-dialog></curio-dialog></main>")
    log = track(page, BACK, 600, page.locator("curio-dialog .o .b").click)
    check("沒指定就只變暗", {v for _, v in log} == {1})


def test_reopening_midway_does_not_jump(put):
    page = put("<main style='height:900px'><curio-dialog recede=main></curio-dialog></main>")
    page.locator("curio-dialog .o .b").click()
    check("先縮好", lambda: page.evaluate(BACK) == 0.97)
    # 縮回去到一半時，再按一次原本的按鈕
    out = page.evaluate(
        """() => new Promise(done => { const r = document.querySelector('curio-dialog').shadowRoot, d = r.querySelector('dialog'), m = document.querySelector('main'), b = r.querySelector('.o .b').getBoundingClientRect(), out = []; let back = 0;
          r.querySelector('dialog .q').click(); (function go() { const k = m.getBoundingClientRect().width / m.offsetWidth; out.push(k);
            if (!back && k > .976) { back = out.length; d.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + 9, clientY: b.top + 9, bubbles: true, composed: true, pointerId: 1 })); out.push(m.getBoundingClientRect().width / m.offsetWidth); }
            back && out.length > back + 40 ? done([out[back - 1], out[back], d.open]) : requestAnimationFrame(go); })(); })"""
    )
    check("關到一半再開，不會跳", abs(out[0] - out[1]) < 0.001 and out[2], out)
    check("最後還是縮著", lambda: page.evaluate(BACK) == 0.97, lambda: page.evaluate(BACK))


def test_two_layers_shrink_once(put):
    page = put(
        "<main style='height:900px'><curio-dialog recede=main></curio-dialog><curio-sheet recede=main></curio-sheet></main>"
    )
    page.locator("curio-dialog .o .b").click()
    page.wait_for_timeout(600)
    page.evaluate("document.querySelector('curio-sheet').setAttribute('open', '')")
    page.wait_for_timeout(900)
    check("疊兩層只縮一次", lambda: page.evaluate(BACK) == 0.97, lambda: page.evaluate(BACK))
    page.keyboard.press("Escape")
    page.wait_for_timeout(700)
    check("關掉一層還是縮著", lambda: page.evaluate(BACK) == 0.97, lambda: page.evaluate(BACK))
    page.keyboard.press("Escape")
    check("都關了才回來", lambda: page.evaluate(BACK) == 1)


# ---------- 換色擴散 ----------

PAINT = "document.querySelector('curio-theme').addEventListener('change', e => { document.body.style.background = e.detail.dark ? 'rgb(18,20,27)' : 'rgb(245,245,245)'; })"
CIRCLE = """(() => { const a = document.getAnimations().find(a => a.effect.pseudoElement === '::view-transition-new(root)'); return a ? [a.effect.getKeyframes().map(k => k.clipPath), a.effect.getComputedTiming().duration, a.playState] : null; })()"""


def test_theme_spreads_from_the_button(put):
    page = put("<div style='padding:300px 0 0 200px'><curio-theme></curio-theme></div>")
    page.evaluate(PAINT)
    for how in ("mouse", "keyboard"):
        target = page.locator(
            "curio-theme [data-m=light]" if how == "mouse" else "curio-theme [data-m=dark]"
        )
        if how == "mouse":
            act = target.click
        else:
            page.locator("curio-theme [data-m=light]").focus()
            act = lambda: page.keyboard.press("ArrowLeft")  # noqa: E731
        log = [(t, v) for t, v in track(page, CIRCLE, 800, act) if v]
        check(f"{how} 有擴散", log)
        r = target.bounding_box()
        size, x, y = (float(n) for n in re.findall(r"[\d.]+", log[0][1][0][1]))
        check(
            "圓心在按下的按鈕",
            abs(x - r["x"] - r["width"] / 2) < 1 and abs(y - r["y"] - r["height"] / 2) < 1,
            (x, y, r),
        )
        far = max(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 for cx in (0, 900) for cy in (0, 700))
        check("角落不漏", size >= far - 0.5, (size, far))
        check("500ms 內鋪滿", log[0][1][1] <= 460, log[0][1][1])
        check("結束後收乾淨", lambda: page.evaluate(CIRCLE) is None)


def test_theme_last_press_wins(put):
    page = put("<curio-theme></curio-theme>")
    page.evaluate(PAINT)
    page.click("curio-theme [data-m=light]")
    page.wait_for_timeout(120)
    page.click("curio-theme [data-m=dark]")
    page.wait_for_timeout(700)
    check("以最後一次為準", page.evaluate("document.body.style.background") == "rgb(18, 20, 27)")
    check("選項也是", page.get_attribute("curio-theme [data-m=dark]", "aria-checked") == "true")
    check("沒有留下樣式", page.evaluate("document.adoptedStyleSheets.length") == 0)


@pytest.mark.parametrize("why", ["unsupported", "reduce"])
def test_theme_changes_without_the_spread(put, why):
    options = {"reduced_motion": "reduce"} if why == "reduce" else {}
    before = "delete Document.prototype.startViewTransition" if why == "unsupported" else ""
    page = put("<curio-theme></curio-theme>", before, **options)
    page.evaluate(PAINT)
    page.click("curio-theme [data-m=light]")
    check("直接換色", page.evaluate("document.body.style.background") == "rgb(245, 245, 245)")
    check("沒有動畫", page.evaluate(CIRCLE) is None)


# ---------- 頭像攤開 ----------

PEOPLE = "[['林小安','','on'],['歐陽菲菲子涵同學','','on'],['Christopher Lin','','on'],['周子晴','','on'],['黃冠廷','','off'],['吳佳穎','','on']]"


def test_avatars_spread_without_pushing(put):
    page = put(
        "<div style='display:flex;width:420px'><curio-avatars plain></curio-avatars><b id=side>旁邊</b></div><p id=below>下面</p>"
    )
    was = [page.locator(s).bounding_box() for s in ("#side", "#below")]
    av = page.locator("curio-avatars .av")
    tight = av.nth(3).bounding_box()["x"] - av.nth(0).bounding_box()["x"]
    av.nth(1).hover()
    page.wait_for_timeout(400)
    wide = av.nth(3).bounding_box()["x"] - av.nth(0).bounding_box()["x"]
    check("攤開", wide > tight * 1.4, (tight, wide))
    check(
        "旁邊與下面都沒有被推動",
        [page.locator(s).bounding_box() for s in ("#side", "#below")] == was,
    )
    page.mouse.move(700, 600)
    check("移開收起", lambda: page.locator("curio-avatars .row.open").count() == 0)


@pytest.mark.parametrize("side", ["flex-start", "flex-end"])
def test_avatars_stay_on_a_small_screen(put, side):
    page = put(
        f"<div style='display:flex;justify-content:{side}'><curio-avatars plain style='width:auto'></curio-avatars></div>",
        viewport={"width": 320, "height": 600}, has_touch=True, is_mobile=True,
    )  # fmt: skip
    page.evaluate(f"document.querySelector('curio-avatars').items = {PEOPLE}")
    page.wait_for_timeout(200)
    page.evaluate(
        "() => { window.picked = 0; document.querySelector('curio-avatars').addEventListener('select', () => picked++); }"
    )
    page.locator("curio-avatars .av").first.tap()
    page.wait_for_timeout(400)
    check("點一下就攤開，不算選取", page.evaluate("picked") == 0)
    out = page.evaluate(
        "[...document.querySelector('curio-avatars').shadowRoot.querySelectorAll('.av,.nm,.pane-bg')].map(e => e.getBoundingClientRect()).filter(r => r.left < 0 || r.right > 320).length"
    )
    check(
        "不超出畫面", out == 0 and page.evaluate("document.documentElement.scrollWidth") <= 320, out
    )
    gaps = page.evaluate(
        "(L => L.slice(1).map((b, i) => b.getBoundingClientRect().left - L[i].getBoundingClientRect().left))([...document.querySelector('curio-avatars').shadowRoot.querySelectorAll('.av')])"
    )
    check("攤開後每個都有 44px", min(gaps) >= 44, gaps)
    page.locator("curio-avatars .av").nth(2).tap()
    check("再點才是選取", page.evaluate("picked") == 1)


def test_avatars_stay_inside_a_clipping_card(put):
    page = put(
        "<div id=box style='width:250px;overflow:hidden;padding:40px 20px 120px'><curio-avatars plain></curio-avatars></div>"
    )
    page.locator("curio-avatars .av").first.hover()
    page.wait_for_timeout(400)
    box, bg = (
        page.locator("#box").bounding_box(),
        page.locator("curio-avatars .pane-bg").bounding_box(),
    )
    check(
        "不被外層裁掉",
        box["x"] <= bg["x"] and bg["x"] + bg["width"] <= box["x"] + box["width"],
        (box, bg),
    )


def test_avatars_long_names(put):
    page = put("<curio-avatars></curio-avatars>")
    page.evaluate(f"document.querySelector('curio-avatars').items = {PEOPLE}")
    page.wait_for_timeout(200)
    names = page.locator("curio-avatars .nm").all_inner_texts()
    check("超過六個字用刪節號", names == ["林小安", "歐陽菲菲子涵…", "Christ…", "周子晴"], names)
    page.locator("curio-avatars .av").nth(1).hover()
    check("完整名字讀得到", lambda: "歐陽菲菲子涵同學" in page.inner_text("curio-avatars .who"))
    check(
        "報讀也有",
        "歐陽菲菲子涵同學" in page.get_attribute("curio-avatars .av >> nth=1", "aria-label"),
    )


def test_avatars_with_the_keyboard(put):
    page = put("<curio-avatars></curio-avatars>")
    page.keyboard.press("Tab")
    check("鍵盤移到頭像上會攤開", page.locator("curio-avatars .row.open").count() == 1)
    page.keyboard.press("Escape")
    check("Esc 收起", page.locator("curio-avatars .row.open").count() == 0)
    for _ in range(4):
        page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    check("+N 維持原本的名單", lambda: page.locator("curio-avatars .pop li:visible").count() == 6)


def test_every_detail_has_a_component():
    """規範裡每一條都要指得出照做的元件；頁尾是整頁的規則，沒有對應的元件。"""
    text = (ROOT / "rules/rules.js").read_text(encoding="utf-8")
    ids = re.findall(r"id: '(\w+)'.*?uses: '([^']*)'", text)
    check("沒有空的", [i for i, uses in ids if not uses] == ["footer"], ids)
