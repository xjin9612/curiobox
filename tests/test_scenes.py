"""側欄即時資訊、照片融成漸層、繳帳單的皮夾、玻璃折射。"""

import io
import itertools

import pytest
from conftest import ROOT
from PIL import Image
from support import check
from test_data import blank as blank


def host(page, name):
    return page.locator(f"curio-{name}").first


def pixels(page, box):
    clip = {k: box[k] for k in ("x", "y", "width", "height")}
    return Image.open(io.BytesIO(page.screenshot(clip=clip))).convert("RGB")


def lum(c):
    f = [v / 255 / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]


def ratio(a, b):
    hi, lo = max(lum(a), lum(b)), min(lum(a), lum(b))
    return (hi + 0.05) / (lo + 0.05)


# ---------- 側欄 ----------

LIVE = """n => { const e = document.querySelector('curio-sidebar'), t = Date.now(); window.due = []; e.addEventListener('due', v => due.push(v.detail.name));
  e.data = { live: [{ name: '乙', at: t + 90e3, from: t }, { name: '甲', at: t + 30e3, from: t }, { name: '丙', at: t + 7200e3 }, { name: '丁', at: t + 9000e3 }], level: { name: '水塔', value: 40, max: 80, unit: ' 公分' } }; }"""


@pytest.fixture
def sidebar(blank):
    page, errors = blank("sidebar")
    page.clock.install()
    page.evaluate("document.body.innerHTML = '<curio-sidebar live></curio-sidebar>'")
    page.evaluate(LIVE, None)
    page.clock.run_for(50)
    yield page, host(page, "sidebar")
    assert not errors


def test_sidebar_live_counts_on_the_real_clock(sidebar):
    page, e = sidebar
    row = e.locator(".lv li")
    names = lambda: row.locator("strong").all_inner_texts()  # noqa: E731
    check("最快的排前面，只列三個", names() == ["甲", "乙", "丙"], names())
    page.clock.run_for(9_000)
    left = row.first.locator("time").inner_text().replace("\n", "")
    check("差不超過一秒", (left.endswith("秒") and "21" in left) or "20" in left, left)
    row.first.hover()
    page.clock.run_for(25_000)
    check("滑鼠停著就不移走", names()[0] == "甲" and page.evaluate("due") == [])
    page.mouse.move(5, 690)
    page.clock.run_for(2_000)
    check("離開後才收掉，下面補上來", names() == ["乙", "丙", "丁"], names())
    check("通知外面", page.evaluate("due") == ["甲"])
    page.clock.fast_forward(3_600_000)
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    page.clock.run_for(1_000)
    left = row.filter(has_text="丙").locator("time").get_attribute("data-t")
    check("一小時後還是準", left in ("59 分", "60 分"), left)


def test_sidebar_live_collapsed_and_level(sidebar):
    page, e = sidebar
    e.evaluate("e => e.toggleAttribute('collapsed', true)")
    page.clock.run_for(500)
    check("收合後圓圈裡有數字與單位", e.locator(".lv em").all_inner_texts() == ["30s", "2m", "2h"])
    check("水位照比例", e.locator(".wl").evaluate("w => w.style.getPropertyValue('--v')") == "0.5")
    e.evaluate("e => e.level(200)")
    check("超過就到頂", "80 公分" in e.locator(".wl").get_attribute("aria-label"))
    top = e.evaluate(
        "e => { const a = e.root.querySelector('.hl').getBoundingClientRect(), b = e.root.querySelector('[aria-current]').getBoundingClientRect(); return Math.abs(a.top - b.top); }"
    )
    check("目前頁的底對齊", top < 1, top)


def test_sidebar_water_rests_out_of_sight(blank):
    page, _ = blank(
        "sidebar", "<curio-sidebar live></curio-sidebar><div style='height:3000px'></div>"
    )
    state = "e => getComputedStyle(e.root.querySelector('.wl path')).animationPlayState"
    e = host(page, "sidebar")
    check("看得到時在動", lambda: e.evaluate(state) == "running")
    page.evaluate("scrollTo(0, 2500)")
    check("看不到就停", lambda: e.evaluate(state) == "paused")


# ---------- 融成漸層 ----------


def art(w, h, paint):
    im = Image.new("RGB", (w, h))
    im.putdata([paint(x / w, y / h) for y in range(h) for x in range(w)])
    out = io.BytesIO()
    im.save(out, "PNG")
    return out.getvalue()


PHOTOS = {
    "全白": lambda x, y: (250, 250, 250),
    "純黑": lambda x, y: (4, 4, 4),
    "鮮豔": lambda x, y: (255, 40, 60) if x < 0.5 else (30, 200, 255),
    "黃綠": lambda x, y: (250, 240, 60) if y < 0.5 else (120, 230, 90),
    "灰階": lambda x, y: (int(255 * x),) * 3,
    "條紋": lambda x, y: (255, 255, 255) if int(x * 30) % 2 else (0, 0, 0),
}


@pytest.mark.parametrize("name", PHOTOS)
def test_dissolve_title_is_readable(blank, name):
    page, _ = blank("dissolve")
    page.route(
        "**/p.png",
        lambda r: r.fulfill(body=art(60, 60, PHOTOS[name]), content_type="image/png"),
    )
    page.evaluate(
        "() => { document.body.innerHTML = `<div style='width:360px'><curio-dissolve src='/p.png' heading='很長的標題會往上長到第三行也要讀得清楚才行' note='說明'></curio-dissolve></div>`; window.c = new Promise(r => document.querySelector('curio-dissolve').addEventListener('tones', e => r(e.detail.colors))); }"
    )
    colors = page.evaluate("c")
    page.wait_for_timeout(600)
    e = host(page, "dissolve")
    text = e.locator("h3")
    ink = text.evaluate("h => getComputedStyle(h).color.match(/\\d+/g).slice(0, 3).map(Number)")
    areas = [e.locator(s).bounding_box() for s in ("h3", "p")]
    e.evaluate("e => { e.root.querySelector('.t').style.color = 'transparent'; }")
    page.wait_for_timeout(80)
    worst = min(ratio(ink, c) for area in areas for _, c in pixels(page, area).getcolors(9999999))
    check("任何照片都到 4.5:1", worst >= 4.5, (worst, ink, colors))
    if name in ("灰階", "全白", "純黑", "條紋"):
        rgb = [tuple(int(c[i : i + 2], 16) for i in (1, 3, 5)) for c in colors]
        check("灰階不長出顏色", all(max(c) - min(c) <= 3 for c in rgb), rgb)


def test_dissolve_has_no_seam(blank):
    """從照片往下，每一列的平均亮度慢慢變，沒有一條橫線。"""
    page, _ = blank(
        "dissolve",
        "<div style='width:360px'><curio-dissolve heading='' note=''></curio-dissolve></div>",
    )
    page.route(
        "**/flat.png",
        lambda r: r.fulfill(
            body=art(40, 40, lambda x, y: (150, 170, 200)), content_type="image/png"
        ),
    )
    e = host(page, "dissolve")
    e.evaluate("e => e.setAttribute('src', '/flat.png')")
    page.wait_for_timeout(900)
    im = pixels(page, e.bounding_box()).convert("L").resize((1, 400), Image.BOX)
    rows = list(im.getdata())[20:380]
    step = max(abs(a - b) for a, b in itertools.pairwise(rows))
    check("相鄰兩列差不到 4 階", step < 4, step)


def test_dissolve_uses_given_tones_when_pixels_are_blocked(blank):
    page, _ = blank("dissolve")
    got = page.evaluate(
        """async () => { const e = document.createElement('curio-dissolve'); e.setAttribute('src', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>'); e.setAttribute('tones', '#ffeecc,#cc7744,#446688,#112233');
          const p = new Promise(r => e.addEventListener('tones', v => r(v.detail.colors))); document.body.append(e); return p; }"""
    )
    check("用給的四個色", got == ["#ffeecc", "#cc7744", "#446688", "#112233"], got)


# ---------- 繳帳單 ----------


@pytest.fixture
def bills(blank, site):
    def open_(pay="async () => {}"):
        page, _ = blank("wallet")
        page.add_script_tag(url=f"{site}/components/slide.js")
        page.evaluate(
            """pay => { document.body.innerHTML = '<div style="width:380px"><curio-wallet bills></curio-wallet></div>'; const e = document.querySelector('curio-wallet'), d = n => Date.now() + n * 864e5; window.asked = []; window.log = [];
              for (const n of ['pay', 'paid', 'pay-fail']) e.addEventListener(n, v => log.push(n)); const real = eval(pay); e.pay = async x => { asked.push(x.key); return real(x); };
              e.items = [{ name: '晚到期', amount: 300, due: d(9) }, { name: '先到期', amount: 1000, due: d(2) }, { name: '中間', amount: 200, due: d(5) }]; }""",
            pay,
        )
        page.wait_for_timeout(200)
        return page, host(page, "wallet")

    return open_


def slide(page, e):
    k = e.locator("curio-slide .k").bounding_box()
    page.mouse.move(k["x"] + 20, k["y"] + 20)
    page.mouse.down()
    page.mouse.move(k["x"] + 400, k["y"] + 20, steps=8)
    page.mouse.up()


def test_bills_pay_flow(bills):
    page, e = bills()
    first = e.locator(".bill").first
    check(
        "最快到期的在最前面", "先到期" in first.inner_text() and first.locator(".amt").is_visible()
    )
    check("總額", e.locator(".sum b").inner_text() == "NT$ 1,500")
    first.click()
    page.wait_for_timeout(500)
    e.locator("curio-slide .k").click()
    page.wait_for_timeout(500)
    check("點一下不會扣款", page.evaluate("asked") == [])
    slide(page, e)
    check("真的付款", lambda: page.evaluate("log") == ["pay", "paid"], lambda: page.evaluate("log"))
    check("總額跟著變", lambda: e.locator(".sum b").inner_text() == "NT$ 500")
    check("蓋章", lambda: e.locator(".bill.paid .seal").count() == 1)
    last = e.locator(".bill").last
    check("繳完退到最後", lambda: "先到期" in last.inner_text() and "已繳" in last.inner_text())
    last.click(position={"x": 60, "y": 16})
    page.wait_for_timeout(300)
    check("繳過的沒有滑桿", e.locator("curio-slide").count() == 0)


def test_bills_put_back_midway_charges_once(bills):
    page, e = bills("() => new Promise(r => { window.done = r; })")
    e.locator(".bill").first.click()
    page.wait_for_timeout(500)
    slide(page, e)
    check("送出一次", lambda: len(page.evaluate("asked")) == 1)
    check("還沒回覆不蓋章", e.locator(".bill.paid").count() == 0)
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    e.locator(".bill").first.click()
    page.wait_for_timeout(300)
    check("再抽出來沒有滑桿", e.locator("curio-slide").count() == 0)
    check("說明處理中", "處理中" in e.locator(".note").inner_text())
    page.evaluate("done()")
    check(
        "只扣一次",
        lambda: page.evaluate("log") == ["pay", "paid"] and len(page.evaluate("asked")) == 1,
    )


def test_bills_failure_keeps_the_card_out(bills):
    page, e = bills("async () => { throw new Error('餘額不足，沒有扣款'); }")
    e.locator(".bill").first.click()
    page.wait_for_timeout(500)
    slide(page, e)
    check("寫出原因", lambda: "餘額不足" in e.locator(".note").inner_text())
    check(
        "卡片還在外面，可以再試",
        e.locator(".bill.up").count() == 1 and e.locator("curio-slide").count() == 1,
    )
    check("沒有蓋章", e.locator(".bill.paid").count() == 0)


def test_bills_with_the_keyboard(bills):
    page, e = bills()
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    page.wait_for_timeout(300)
    focus = "e => e.root.activeElement?.localName"
    check("焦點到滑桿", lambda: e.evaluate(focus) == "curio-slide")
    page.keyboard.down("Enter")
    check("按住付款", lambda: page.evaluate("log") == ["pay", "paid"], timeout=4)
    page.keyboard.up("Enter")
    check(
        "收回後停在下一張",
        lambda: "中間" in (e.evaluate("e => e.root.activeElement?.textContent || ''")),
        timeout=4,
    )


# ---------- 折射 ----------

STRIPES = "repeating-linear-gradient(90deg,#000 0 14px,#fff 14px 28px)"
UNDER = {
    "條紋": STRIPES,
    "全白": "#fff",
    "照片": "linear-gradient(120deg,#ffe08a,#ff7aa2 45%,#7ad0ff)",
}


def bar(blank, under, agent=None):
    page, _ = blank("tabbar")
    page.evaluate(
        "bg => { document.body.innerHTML = `<curio-tabbar><div style='height:900px;grid-column:1/-1;background:${bg}'></div></curio-tabbar>`; }",
        under,
    )
    page.wait_for_timeout(500)
    return page, host(page, "tabbar")


def test_refraction_really_bends(blank):
    page, e = bar(blank, STRIPES)
    glass = e.locator(".nb")
    check("有開", glass.evaluate("g => g.classList.contains('bends')"))
    e.evaluate(
        "e => { e.root.querySelectorAll('.r,.g').forEach(x => { x.style.visibility = 'hidden'; }); }"
    )
    box = glass.bounding_box()
    edge = {**box, "x": box["x"] + 4, "width": 24, "y": box["y"] + 30, "height": 4}
    middle = {**edge, "x": box["x"] + 150}
    on = [pixels(page, edge), pixels(page, middle)]
    glass.evaluate("g => { g.style.backdropFilter = 'blur(3px) saturate(160%)'; }")
    page.wait_for_timeout(80)
    off = [pixels(page, edge), pixels(page, middle)]
    diff = [
        max(
            abs(a - b)
            for p, q in zip(x.getdata(), y.getdata(), strict=True)
            for a, b in zip(p, q, strict=True)
        )
        for x, y in zip(on, off, strict=True)
    ]
    check("邊緣的畫面真的不一樣，中間不變", diff[0] > 25 and diff[1] < 8, diff)


@pytest.mark.parametrize("name", UNDER)
def test_tabbar_text_stays_readable(blank, name):
    page, e = bar(blank, UNDER[name])
    areas = e.evaluate(
        "e => [...e.root.querySelectorAll('.r:not(.up) svg,.r:not(.up) span')].map(x => x.getBoundingClientRect().toJSON())"
    )
    e.evaluate(
        "e => { e.root.querySelectorAll('.r').forEach(x => { x.style.visibility = 'hidden'; }); }"
    )
    page.wait_for_timeout(80)
    worst = min(
        ratio((238, 241, 247), c)
        for area in areas
        for _, c in pixels(page, area).getcolors(9999999)
    )
    check("圖示與文字 4.5:1", worst >= 4.5, worst)


@pytest.mark.parametrize("agent", ["Version/18.0 Safari/605.1.15", "Gecko/20100101 Firefox/140.0"])
def test_other_browsers_get_plain_glass(open_page, site, agent):
    """說自己支援但畫不出來的瀏覽器，一律用模糊玻璃。"""
    page = open_page(user_agent=f"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {agent}")
    page.goto(f"{site}/?only=tabbar")
    glass = page.locator("curio-tabbar .nb")
    glass.wait_for()
    got = glass.evaluate("g => [g.classList.contains('bends'), getComputedStyle(g).backdropFilter]")
    check("沒有開折射，模糊還在", got[0] is False and "blur(18px)" in got[1], got)


def test_refraction_backs_off_when_slow(blank):
    page, _ = blank("tabbar")
    left = page.evaluate(
        """async () => { const real = window.requestAnimationFrame; window.requestAnimationFrame = f => real(() => setTimeout(() => f(performance.now()), 30)); document.body.innerHTML = '<curio-tabbar></curio-tabbar>'; const e = document.querySelector('curio-tabbar'), s = e.root.querySelector('.s'), nb = e.root.querySelector('.nb'), was = nb.classList.contains('bends');
          for (let i = 0; i < 90 && nb.classList.contains('bends'); i++) { s.scrollTop = i % 2 ? 40 : 0; s.dispatchEvent(new Event('scroll')); await new Promise(r => setTimeout(r, 40)); } return [was, nb.classList.contains('bends')]; }"""
    )
    check("跟不上就退回模糊", left == [True, False], left)


@pytest.mark.parametrize("zone", ["card", "field", "notice"])
def test_liquid_looks_share_the_lens(blank, site, zone):
    page, errors = blank(zone, f"<curio-{zone} look=liquidglass></curio-{zone}>")
    page.add_script_tag(url=f"{site}/looks/{zone}/liquidglass.js")
    check("同一個共用函式", lambda: host(page, zone).locator(".bends").count() == 1)
    check("沒有錯誤", not errors, errors)
    check(
        "寫在款式裡",
        "glass:" in (ROOT / f"looks/{zone}/liquidglass.js").read_text(encoding="utf-8"),
    )
