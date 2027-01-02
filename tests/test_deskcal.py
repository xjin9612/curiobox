"""桌曆：掀紙的手勢、連續快翻、日期、農曆，以及不看的時候不耗電。"""

import json
import subprocess

import pytest
from conftest import ROOT
from support import check
from test_details import put as put

NOW = "2026-12-27T10:00:00"
# 用手指從紙的下緣（往上掀）或中間（往下拉）開始，一步一步移動；last 是最後的事件
SWIPE = """async ([steps, ms, last, low]) => { const p = document.querySelector('curio-deskcal').root.querySelector('.p'), r = p.getBoundingClientRect(), x = r.left + r.width / 2; let y = low ? r.bottom - 20 : r.top + 60;
  const o = () => ({ bubbles: true, composed: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }); p.dispatchEvent(new PointerEvent('pointerdown', o()));
  let clock = performance.now(); const real = performance.now.bind(performance); performance.now = () => clock; for (const d of steps) { clock += ms; y += d; dispatchEvent(new PointerEvent('pointermove', o())); await new Promise(r => setTimeout(r, 8)); } dispatchEvent(new PointerEvent(last, o())); performance.now = real; }"""


@pytest.fixture
def desk(put):
    """desk(' value="2027-01-05"') 回傳頁面、目前翻到的日期、收到的事件。"""

    def open_(attrs="", now=NOW, **options):
        page = put(f"<curio-deskcal{attrs}></curio-deskcal>", f"window.NOW = '{now}'; const D = Date; window.Date = class extends D {{ constructor(...a) {{ super(...(a.length ? a : [NOW])); }} }};", **options)  # fmt: skip
        page.add_script_tag(url="effects/festival.js")
        page.evaluate(
            "() => { window.log = []; const e = document.querySelector('curio-deskcal'); e.addEventListener('change', v => log.push(v.detail.date)); e.redraw(); }"
        )
        page.wait_for_timeout(150)
        label = lambda: page.get_attribute("curio-deskcal .p", "aria-label")  # noqa: E731
        return page, label, lambda: page.evaluate("log")

    return open_


@pytest.mark.parametrize(
    ("name", "steps", "ms", "last", "low", "want"),
    [
        ("慢慢掀過一半", [-24] * 12, 30, "pointerup", True, ["2027-01-01"]),
        ("沒掀過一半就放手", [-12] * 6, 60, "pointerup", True, []),
        ("短距離快甩", [-14] * 5, 12, "pointerup", True, ["2027-01-01"]),
        ("最後往回甩", [-24] * 10 + [18] * 5, 12, "pointerup", True, []),
        ("瀏覽器中途接手", [-24] * 12, 16, "pointercancel", True, []),
        ("往下拉翻回去", [24] * 12, 30, "pointerup", False, ["2026-11-01"]),
        ("往下拉一點就放手", [10] * 5, 60, "pointerup", False, []),
    ],
)
def test_gestures(desk, name, steps, ms, last, low, want):
    page, label, log = desk()
    page.evaluate(SWIPE, [steps, ms, last, low])
    check(name, log() == want, log())
    page.wait_for_timeout(1300)
    check(f"{name}之後", ("今天是" in label()) == (not want), label())


def test_three_quick_flips(desk):
    page, label, log = desk()
    page.evaluate("""() => { const e = document.querySelector('curio-deskcal'), c = e.root.querySelector('canvas'), s = document.createElement('canvas'); s.width = s.height = 12; const x = s.getContext('2d', { willReadFrequently: true }); window.L = []; let on = true; window.stop = () => { on = false; };
      const look = () => { x.clearRect(0, 0, 12, 12); x.drawImage(c, c.width * .3, c.height * .75, c.width * .4, c.height * .1, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; let a = 255; for (let i = 3; i < d.length; i += 4) a = Math.min(a, d[i]); L.push(a); if (on) requestAnimationFrame(look); }; look(); }""")
    for _ in range(3):
        page.click("curio-deskcal .nx")
        page.wait_for_timeout(90)
    check("一頁都沒跳過", log() == ["2027-01-01", "2027-02-01", "2027-03-01"], log())
    page.wait_for_timeout(1300)
    check("停在三月", label().startswith("2027 年 3 月"), label())
    page.evaluate("stop()")
    check("過程中沒有閃空白", page.evaluate("Math.min(...L)") == 255, page.evaluate("Math.min(...L)"))  # fmt: skip


def test_button_during_a_drag(desk):
    page, label, log = desk()
    box = page.locator("curio-deskcal .p").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] - 20
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y - box["height"] * 0.6, steps=6)
    page.evaluate("document.querySelector('curio-deskcal').root.querySelector('.nx').click()")
    page.mouse.move(x, y - box["height"] * 0.7, steps=3)
    page.mouse.up()
    page.wait_for_timeout(1300)
    check("只翻一頁", log() == ["2027-01-01"] and "2027 年 1 月" in label(), log())


def test_turns_back_midway(desk):
    page, label, log = desk()
    page.click("curio-deskcal .nx")
    page.wait_for_timeout(120)
    page.click("curio-deskcal .pv")
    page.wait_for_timeout(1300)
    check("翻到一半就翻回來", log() == ["2027-01-01", "2026-12-01"] and "2026 年 12 月" in label())


@pytest.mark.parametrize(
    ("attrs", "key", "want"),
    [
        (' value="2026-12-05"', "ArrowRight", "2027-01-01"),
        (' value="2027-01-05"', "ArrowLeft", "2026-12-01"),
        (' value="2026-12-31" unit="day"', "ArrowRight", "2027-01-01"),
        (' value="2028-02-28" unit="day"', "ArrowDown", "2028-02-29"),
        (' value="2028-02-29" unit="day"', "PageDown", "2028-03-01"),
        (' value="2027-03-01" unit="day"', "ArrowUp", "2027-02-28"),
        (' value="2030-06-01"', "Home", "2026-12-01"),
        (' value="2030-06-01" unit="day"', "Home", "2026-12-27"),
    ],
)
def test_keys_cross_months_and_years(desk, attrs, key, want):
    page, _, log = desk(attrs)
    page.focus("curio-deskcal .p")
    page.keyboard.press(key)
    check(f"{attrs} {key}", log() == [want], log())
    check("屬性跟著更新", page.get_attribute("curio-deskcal", "value") == want)


def test_reads_the_page_aloud(desk):
    _, label, _ = desk()
    check("月份與今天", "2026 年 12 月" in label() and "今天是 12 月 27 日，星期日" in label(), label())  # fmt: skip
    _, label, _ = desk(' value="2027-02-06" unit="day" lunar festival')
    check("一頁一天", all(t in label() for t in ("2027 年 2 月 6 日", "春節", "正月初一")), label())  # fmt: skip


def test_reduced_motion_changes_at_once(desk):
    page, label, log = desk(reduced_motion="reduce")
    page.click("curio-deskcal .nx")
    page.wait_for_timeout(60)
    shot = "document.querySelector('curio-deskcal').root.querySelector('canvas').toDataURL()"
    now = page.evaluate(shot)
    page.wait_for_timeout(300)
    check("直接換頁", now == page.evaluate(shot) and "2027 年 1 月" in label() and len(log()) == 1)


@pytest.mark.parametrize("width", [320, 390, 1440])
def test_fits_every_width(desk, width):
    page, _, _ = desk(viewport={"width": width, "height": 800})
    check("沒有橫向捲動", page.evaluate("document.documentElement.scrollWidth") <= width)
    page.click("curio-deskcal .nx")
    page.wait_for_timeout(200)
    check("翻的時候也沒有", page.evaluate("document.documentElement.scrollWidth") <= width)
    small = page.evaluate(
        "[...document.querySelector('curio-deskcal').root.querySelectorAll('button')].map(b => b.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).length"
    )
    check("按鈕 44px", small == 0)
    check("紙只擋上下滑", page.eval_on_selector("curio-deskcal .p", "e => getComputedStyle(e).touchAction") == "pan-x")  # fmt: skip


def test_rests_when_out_of_sight(desk):
    page, _, _ = desk()
    page.evaluate("""() => { document.body.insertAdjacentHTML('beforeend', '<div style="height:4000px"></div>'); const P = CanvasRenderingContext2D.prototype, f = P.clearRect; window.drawn = 0; P.clearRect = function (...a) { drawn++; return f.apply(this, a); }; }""")  # fmt: skip
    page.wait_for_timeout(300)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(300)
    check("不動就不重畫", page.evaluate("drawn") == 0, page.evaluate("drawn"))
    page.evaluate("() => { document.querySelector('curio-deskcal').go(1); scrollTo(0, 3000); }")
    page.wait_for_timeout(300)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(300)
    check("離開畫面就停", page.evaluate("drawn") == 0, page.evaluate("drawn"))
    page.evaluate("() => { scrollTo(0, 0); }")
    page.wait_for_timeout(200)
    page.evaluate("() => { const e = document.querySelector('curio-deskcal'); e.go(1); e.remove(); }")  # fmt: skip
    page.wait_for_timeout(100)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(300)
    check("拿掉以後也停", page.evaluate("drawn") == 0, page.evaluate("drawn"))


def test_page_falls_flat_when_the_mouse_leaves(desk):
    page, _, log = desk(' value="2027-01-05"')
    shot = "document.querySelector('curio-deskcal').root.querySelector('canvas').toDataURL()"
    page.mouse.move(2, 2)
    page.wait_for_timeout(300)
    flat, r = page.evaluate(shot), page.locator("curio-deskcal .p").bounding_box()
    for _ in range(2):
        page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] - 12)
        check("靠近下緣會掀起一點", lambda: page.evaluate(shot) != flat)
        page.mouse.move(2, 2)
        check("移走就落平", lambda: page.evaluate(shot) == flat)
    check("沒有翻頁", log() == [], log)


def test_own_pictures(desk):
    page, label, _ = desk(' value="2026-12-01"')
    middle = "() => { const e = document.querySelector('curio-deskcal'), c = e.root.querySelector('canvas'), p = e.root.querySelector('.p').getBoundingClientRect(), r = c.getBoundingClientRect(), k = c.width / r.width; return [...c.getContext('2d').getImageData((p.left + p.width * .2 - r.left) * k, (p.top + p.height * .25 - r.top) * k, 1, 1).data].slice(0, 3); }"
    page.evaluate("""() => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; const x = c.getContext('2d'); x.fillStyle = 'rgb(0,200,0)'; x.fillRect(0, 0, 40, 20); document.querySelector('curio-deskcal').items = { 12: [c.toDataURL(), '綠色的牆'], 1: 'javascript:alert(1)' }; }""")  # fmt: skip
    check("擋掉資料網址以外的程式碼，圖照網址規則", page.evaluate("Curio.link('javascript:alert(1)')") == "")  # fmt: skip
    page.evaluate("""() => { const e = document.querySelector('curio-deskcal'); e.items = { 12: ['brand/icon-512.png', '小方塊'] }; }""")  # fmt: skip
    check("念得出圖片說明", lambda: "圖：小方塊" in label(), label)
    before = page.evaluate(middle)
    page.evaluate("document.querySelector('curio-deskcal').items = { 12: 'missing.png' }")
    page.wait_for_timeout(400)
    check("讀不到就用內建的", page.evaluate(middle) != before, (before, page.evaluate(middle)))


def test_lunar_dates():
    """五個瀏覽器會算錯的月份，以及對照表裡一百年的節日。"""
    code = """globalThis.Curio={Effect:class{},define(){}};(0,eval)(require('fs').readFileSync('effects/festival.js','utf8'));const L=d=>Curio.festival.lunar(d).full,bad=[];
      for(let y=2000;y<2100;y++)for(const f of Curio.festival.year(y)){const w={春節:'正月初一',元宵節:'正月十五',端午節:'五月初五',中秋節:'八月十五'}[f.name];if(w&&L(f.date)!==w)bad.push(`${y}${f.name}${L(f.date)}`)}
      console.log(JSON.stringify([bad,['2012-08-17','2018-11-07','2018-11-08','2027-02-06','2030-02-02','2030-02-03','2070-03-12','2025-07-25'].map(L)]))"""
    bad, some = json.loads(
        subprocess.run(["node", "-e", code], cwd=ROOT, check=True, capture_output=True, text=True, encoding="utf-8").stdout
    )  # fmt: skip
    check("節日都對", not bad, bad)
    want = ["七月初一", "九月三十", "十月初一", "正月初一", "十二月三十", "正月初一", "二月初一", "閏六月初一"]  # fmt: skip
    check("初一對得上朔日", some == want, some)


# 紙上有幾種顏色、最暗與最亮差多少；沒畫出來的是 0
SEEN = """() => { const e = document.querySelector('curio-deskcal'), c = e.root.querySelector('canvas'), p = e.root.querySelector('.p').getBoundingClientRect(), r = c.getBoundingClientRect(), k = c.width / r.width; if (!p.width || !r.width) return [0, 0, 1]; const d = c.getContext('2d').getImageData((p.left - r.left) * k, (p.top - r.top) * k, p.width * k, p.height * k).data, L = new Set(); let low = 255, high = 0, clear = 0; for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 250) clear++; const v = d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1; low = Math.min(low, v); high = Math.max(high, v); L.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); } return [L.size, high - low, clear / (d.length / 16)]; }"""
LOOKS = ["", "garden", "tile", "moon", "puppy", "bold", "planner"]


@pytest.fixture
def dressed(desk):
    """換好款式的桌曆；回傳頁面、目前翻到的日期、收到的事件。"""

    def open_(look, attrs="", **options):
        page, label, log = desk(f"{f' look={look}' if look else ''}{attrs}", **options)
        if look:
            page.add_script_tag(url=f"looks/deskcal/{look}.js")
        page.wait_for_function(f"({SEEN})()[0] > 12")
        page.wait_for_timeout(250)
        return page, label, log

    return open_


SHOT = "document.querySelector('curio-deskcal').root.querySelector('canvas').toDataURL()"


@pytest.mark.parametrize("look", LOOKS)
@pytest.mark.parametrize("attrs", ["", ' unit="day" lunar festival', " lunar festival start=1"])
def test_every_look_prints_a_page(dressed, look, attrs):
    page, _, _ = dressed(look, attrs)
    colors, range_, clear = page.evaluate(SEEN)
    check("畫得出來", colors > 12 and range_ > 90 and clear < 0.03, (colors, range_, clear))
    if "day" in attrs:
        was = page.evaluate(SHOT)
        page.evaluate("document.querySelector('curio-deskcal').setAttribute('unit', 'month')")
        page.wait_for_timeout(400)
        check("一頁一天和一個月長得不一樣", page.evaluate(SHOT) != was)
        page.evaluate("document.querySelector('curio-deskcal').setAttribute('unit', 'day')")
        page.wait_for_timeout(400)
        page.click("curio-deskcal .nx")
        page.wait_for_timeout(1400)
        check("隔天又是另一張", page.evaluate(SHOT) != was)


@pytest.mark.parametrize("look", LOOKS)
def test_every_look_turns(dressed, look):
    """每款都能掀、翻完停好，而且每個月的紙不一樣。"""
    page, label, log = dressed(look)
    first = page.evaluate(SHOT)
    page.evaluate(SWIPE, [[-24] * 12, 30, "pointerup", True])
    page.wait_for_timeout(1400)
    check("翻到下個月", log() == ["2027-01-01"] and "2027 年 1 月" in label(), log())
    check("紙換了一張", page.evaluate(SHOT) != first)
    page.click("curio-deskcal .pv")
    page.wait_for_timeout(1600)
    check("翻回來和原本一樣", lambda: page.evaluate(SHOT) == first)


def test_corner_and_tabs(dressed):
    """點右下角翻一頁；月相右側的索引標直接到那個月。"""
    page, _, log = dressed("moon", ' value="2027-01-05"')
    r = page.locator("curio-deskcal .p").bounding_box()
    page.mouse.click(r["x"] + r["width"] - 40, r["y"] + r["height"] - 12)
    check("紙角", log() == ["2027-02-01"], log())
    page.wait_for_timeout(1000)
    for month in (9, 3):
        y = r["y"] + r["height"] * (14 + (month - 0.5) * 28.4) / 378
        page.mouse.click(r["x"] + r["width"] - 8, y)
        check(f"索引標 {month}", lambda m=month: log()[-1] == f"2027-{m:02d}-01", log)
        page.wait_for_timeout(250)
        half = page.evaluate(SHOT)
        page.wait_for_timeout(1400)
        check("中間看得到紙翻過去", half != page.evaluate(SHOT))
    check("只跳這幾次", log() == ["2027-02-01", "2027-09-01", "2027-03-01"], log())


MOON = """() => { const k = Curio.LOOKS.deskcal.moon, D = Curio.dates, bad = [], lunar = d => Curio.festival.lunar(d).full;
  const page = (y, m, more) => { const last = D.at(y, m, 0).getDate(), first = D.at(y, m - 1, 1).getDay(), cells = Array.from({ length: 42 }, (_, n) => { const d = n - first + 1; return d < 1 || d > last ? null : { d, c: n % 7, r: Math.floor(n / 7), date: D.at(y, m - 1, d) }; }); return [cells.filter(Boolean), k.page({ y, m: m - 1, month: '', daily: false, cells, week: [], fs: n => n, esc: String, big: () => '', ...more })]; };
  for (let y = 2026; y < 2031; y++) for (let m = 1; m < 13; m++) { const [cells, s] = page(y, m), said = w => [...s.matchAll(new RegExp(`>${w} (\\\\d+)<`, 'g'))].map(x => +x[1]).sort((a, b) => a - b), news = cells.filter(c => lunar(c.date).endsWith('初一')).map(c => c.d); if (said('朔').join() !== news.join()) bad.push(`${y}/${m} 朔 ${said('朔')}｜${news}`);
    const full = said('望'); if (!full.length && m !== 2 || !full.every(d => /十[四五六七]$/.test(lunar(D.at(y, m - 1, d))))) bad.push(`${y}/${m} 望 ${full}`);
    if (y === 2027) for (const c of cells) { const gold = page(y, m, { daily: true, date: c.date })[1].includes('#f2d08c'); if (gold !== full.includes(c.d)) bad.push(`${y}/${m}/${c.d} 一頁一天的金色`); } }
  return bad; }"""


def test_moon_phases(dressed):
    """朔日要和農曆的初一同一天，望日落在十四到十七（二月可能沒有）；農曆是另一份算法，兩邊互相核對五年。"""
    page, _, _ = dressed("moon", timezone_id="Asia/Taipei")
    bad = page.evaluate(MOON)
    check("六十個月都對", not bad, bad)


# 每一格畫面：紙的正中央透不透明、有沒有只剩底色
WATCH = """() => { const e = document.querySelector('curio-deskcal'); window.F = []; const look = () => { const c = e.root.querySelector('canvas'), p = e.root.querySelector('.p').getBoundingClientRect(), r = c.getBoundingClientRect(), k = c.width / r.width; if (c.width && p.width) { const d = c.getContext('2d').getImageData((p.left - r.left + p.width * .45) * k, (p.top - r.top + p.height * .2) * k, p.width * .5 * k, p.height * .6 * k).data; let a = 255, lo = 255, hi = 0; for (let i = 0; i < d.length; i += 20) { a = Math.min(a, d[i + 3]); lo = Math.min(lo, d[i + 1]); hi = Math.max(hi, d[i + 1]); } F.push([a, hi - lo]); } requestAnimationFrame(look); }; requestAnimationFrame(look); }"""


@pytest.mark.parametrize("look", LOOKS)
def test_never_blanks_while_resizing(dressed, look):
    page, _, _ = dressed(look)
    page.evaluate(WATCH)
    page.evaluate("async () => { const e = document.querySelector('curio-deskcal'); for (let w = 560; w > 300; w -= 10) { e.style.width = w + 'px'; await new Promise(requestAnimationFrame); } }")  # fmt: skip
    page.wait_for_timeout(500)
    seen = page.evaluate("F")
    bad = [x for x in seen if x[0] < 250 or x[1] < 60]
    check("一路都看得到日期", len(seen) > 20 and not bad, (len(seen), bad[:4]))


@pytest.mark.parametrize("look", ["moon", "garden"])
@pytest.mark.parametrize("calm", ["reduce", "no-preference"])
def test_far_jump_waits_for_the_page(dressed, look, calm):
    """跳到還沒印好的月份：印好之前留著原本的畫面，不先露出空白的紙。"""
    page, label, _ = dressed(look, reduced_motion=calm)
    page.evaluate(WATCH)
    page.evaluate("document.querySelector('curio-deskcal').setAttribute('value', '2031-07-01')")
    page.wait_for_timeout(800)
    bad = [x for x in page.evaluate("F") if x[0] < 250 or x[1] < 60]
    check("沒有空白", not bad and "2031 年 7 月" in label(), bad[:4])
    page.wait_for_timeout(700)
    now = page.evaluate(SHOT)
    page.evaluate("document.querySelector('curio-deskcal').redraw()")
    page.wait_for_timeout(500)
    check("紙上真的是那個月", page.evaluate(SHOT) == now)


def test_opposite_key_during_a_drag(desk):
    """往上掀到一半按左鍵：只算按鍵那一次。"""
    page, label, log = desk(' value="2027-04-01"')
    box = page.locator("curio-deskcal .p").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] - 20
    page.focus("curio-deskcal .p")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y - box["height"] * 0.7, steps=6)
    page.keyboard.press("ArrowLeft")
    page.mouse.move(x, y - box["height"] * 0.8, steps=3)
    page.mouse.up()
    page.wait_for_timeout(1400)
    check("停在三月", log() == ["2027-03-01"] and "2027 年 3 月" in label(), log())


@pytest.mark.parametrize(
    ("width", "shown"), [(330, False), (360, False), (400, True), (480, True), (510, True)]
)
def test_lunar_needs_room(dressed, width, shown):
    """寬一點就一直看得到農曆；擠不下時報讀文字裡照樣有。"""
    page, label, _ = dressed("", ' value="2027-02-01" lunar')
    page.evaluate(f"document.querySelector('curio-deskcal').style.width = '{width}px'")
    page.wait_for_timeout(400)
    on = page.evaluate(SHOT)
    check("報讀農曆", "農曆十二月廿五到正月廿三" in label(), label())
    page.evaluate("document.querySelector('curio-deskcal').removeAttribute('lunar')")
    page.wait_for_timeout(400)
    check("畫面有沒有差", (page.evaluate(SHOT) != on) == shown)


@pytest.mark.parametrize(("was", "now"), [(1, 2), (2, 1)])
def test_sharp_after_moving_to_another_screen(dressed, was, now):
    """視窗移到縮放比例不同的螢幕：寬度沒變，畫布也要照新的比例重畫。"""
    page, _, _ = dressed("", device_scale_factor=was)
    size = "() => { const c = document.querySelector('curio-deskcal').root.querySelector('canvas'); return c.width / c.getBoundingClientRect().width; }"
    check("一開始", abs(page.evaluate(size) - was) < 0.02, page.evaluate(size))
    view = {"width": 1000, "height": 800, "deviceScaleFactor": now, "mobile": False}
    page.context.new_cdp_session(page).send("Emulation.setDeviceMetricsOverride", view)
    check("換過去", lambda: abs(page.evaluate(size) - now) < 0.02, lambda: page.evaluate(size))


@pytest.mark.parametrize(("width", "name"), [(300, False), (480, True)])
def test_planner_holiday_fits_beside_the_date(dressed, width, name):
    """窄的時候節日改成小點，不疊在日期上。"""
    page, _, _ = dressed("planner", ' value="2027-12-25" festival')
    said = """w => { const e = document.querySelector('curio-deskcal'), k = Curio.LOOKS.deskcal.planner, real = k.page; let s = ''; k.page = a => (a.m === 11 && a.y === 2027 && (s = real(a)), real(a)); e.style.width = w + 'px'; return new Promise(r => setTimeout(() => { k.page = real; r([s.includes('聖誕節'), s.includes('<circle')]); }, 500)); }"""
    got = page.evaluate(said, width)
    check("寫名稱或點一個點", got == [name, not name], got)


@pytest.mark.parametrize("look", LOOKS)
def test_never_blanks_when_things_overlap(dressed, look):
    """改寬度的同時跳月、連翻、換深淺色，也一直看得到日期。"""
    page, label, _ = dressed(look)
    page.evaluate(WATCH)
    page.evaluate("""async () => { const e = document.querySelector('curio-deskcal'), wait = t => new Promise(r => setTimeout(r, t)), root = document.documentElement.style;
      e.style.width = '420px'; e.setAttribute('value', '2030-03-01'); await wait(400); for (let w = 420; w < 560; w += 14) { e.style.width = w + 'px'; if (w === 462) e.setAttribute('value', '2033-09-01'); await new Promise(requestAnimationFrame); } await wait(400);
      root.setProperty('--curio-scheme', 'light'); await wait(300); root.setProperty('--curio-scheme', 'dark'); await wait(300); e.style.width = '400px'; for (let i = 0; i < 4; i++) e.go(1); await wait(1600); }""")
    bad = [x for x in page.evaluate("F") if x[0] < 250 or x[1] < 60]
    check("一路都看得到日期", not bad and "2034 年 1 月" in label(), (bad[:4], label()))


@pytest.mark.parametrize("look", ["", "moon"])
def test_old_sizes_are_let_go(put, look):
    """換日期與改寬度輪流做：用過的畫布放得掉，不會越積越多。"""
    at = f" look={look}" if look else ""
    count = "window.B = []; const f = document.createElement.bind(document); document.createElement = (...a) => { const n = f(...a); if (a[0] === 'canvas') B.push(new WeakRef(n)); return n; };"
    page = put(f'<curio-deskcal{at} value="2027-01-01"></curio-deskcal>', count)
    if look:
        page.add_script_tag(url=f"looks/deskcal/{look}.js")
    page.wait_for_timeout(300)
    page.evaluate("async () => { const e = document.querySelector('curio-deskcal'); for (let i = 0; i < 9; i++) { e.setAttribute('value', `${2030 + i}-06-01`); e.style.width = (i % 2 ? 405 : 380) + 'px'; await new Promise(r => setTimeout(r, 320)); } }")  # fmt: skip
    page.context.new_cdp_session(page).send("HeapProfiler.collectGarbage")
    live = page.evaluate("B.filter(r => r.deref()).length")
    check("只留附近幾頁", live < 26, live)
    jobs = "document.querySelector('curio-deskcal').jobs.size"
    was = page.evaluate(jobs)
    page.evaluate("async () => { const e = document.querySelector('curio-deskcal'); for (let w = 380; w < 540; w += 4) { e.style.width = w + 'px'; await new Promise(requestAnimationFrame); } await new Promise(r => setTimeout(r, 400)); }")  # fmt: skip
    check("取消的計時器也清掉", page.evaluate(jobs) < was + 8, (was, page.evaluate(jobs)))


@pytest.mark.parametrize("look", ["", "moon"])
def test_days_go_by_without_piling_up(dressed, look):
    """開著好幾天、每天都改一次寬度：昨天印的那幾張放得掉。"""
    page, _, _ = dressed(look)
    page.evaluate("() => { const f = document.createElement.bind(document); window.B = []; document.createElement = (...a) => { const n = f(...a); if (a[0] === 'canvas') B.push(new WeakRef(n)); return n; }; }")  # fmt: skip
    page.evaluate("async () => { const e = document.querySelector('curio-deskcal'); for (let d = 1; d < 9; d++) { NOW = `2027-01-0${d}T10:00:00`; e.style.width = (d % 2 ? 405 : 380) + 'px'; await new Promise(r => setTimeout(r, 320)); } }")  # fmt: skip
    page.context.new_cdp_session(page).send("HeapProfiler.collectGarbage")
    live = page.evaluate("B.filter(r => r.deref()).length")
    check("只留附近幾頁", live < 26, live)


def test_color_scheme_does_not_reprint_fixed_looks(dressed):
    """自帶顏色的款式，換深淺色不用重印。"""
    page, _, _ = dressed("garden")
    page.wait_for_timeout(300)
    page.evaluate("() => { const k = Curio.LOOKS.deskcal.garden, f = k.page; window.n = 0; k.page = a => (n++, f(a)); document.documentElement.style.setProperty('--curio-scheme', 'light'); }")  # fmt: skip
    page.wait_for_timeout(500)
    check("沒有重印", page.evaluate("n") == 0, page.evaluate("n"))


def test_home_lets_go_of_the_page(desk):
    """在今天那一頁往上掀到一半按 Home：放下那張紙，不翻頁。"""
    page, label, log = desk()
    page.wait_for_timeout(300)
    flat = page.evaluate(SHOT)
    box = page.locator("curio-deskcal .p").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] - 20
    page.focus("curio-deskcal .p")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y - box["height"] * 0.7, steps=6)
    page.keyboard.press("Home")
    page.mouse.up()
    page.mouse.move(2, 2)
    check("紙落回原位", lambda: page.evaluate(SHOT) == flat)
    check("留在今天", log() == [] and "今天是" in label(), log())
