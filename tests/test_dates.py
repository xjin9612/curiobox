"""日期輸入框、日期時間、選星期：看得懂的寫法、不能選的原因、時區與夏令時間。"""

import json

import pytest
from conftest import files_of
from support import check

NOW = "2026-12-27T10:00:00+08:00"


@pytest.fixture
def dates(open_page, site):
    """dates('<curio-datepick …>') 在固定的「今天」打開；zone 是裝置的時區。"""

    def open_(html, zone="Asia/Taipei", **options):
        name = html.split("curio-")[1].split()[0].split(">")[0]
        page = open_page(
            **{"viewport": {"width": 900, "height": 900}, "timezone_id": zone, **options}
        )
        page.clock.install()
        page.clock.set_fixed_time(NOW)
        body = f"<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{{margin:16px}}</style><form>{html}</form>"
        body += "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of(name))
        )
        body += "<script>window.log = []; const f = document.querySelector('form'); f.addEventListener('change', e => log.push(e.detail)); f.addEventListener('submit', e => e.preventDefault())</script>"
        page.route("**/_dates.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_dates.html")
        page.clock.run_for(100)
        e = page.locator(f"curio-{name}")
        return page, e, lambda: e.evaluate("e => e.value")

    return open_


def write(page, e, text):
    box = e.locator("#i")
    box.fill(text)
    box.press("Enter")
    page.clock.run_for(50)


@pytest.mark.parametrize(
    ("text", "want"),
    [
        ("20270105", "2027-01-05"),
        ("2027/1/5", "2027-01-05"),
        ("2027-01-05", "2027-01-05"),
        ("1/5", "2027-01-05"),
        ("12/20", "2026-12-20"),
        ("1月5日", "2027-01-05"),
        ("今天", "2026-12-27"),
        ("明天", "2026-12-28"),
        ("下週三", "2026-12-30"),
        ("2028/2/29", "2028-02-29"),
        ("12/31", "2026-12-31"),
        ("2027/2/29", ""),
        ("2027/4/31", ""),
        ("隨便", ""),
    ],
)
def test_reads_many_ways(dates, text, want):
    page, e, value = dates("<curio-datepick></curio-datepick>")
    write(page, e, text)
    check(text, value() == want, value())
    check(
        "看不懂或沒有那天時說清楚",
        want or any(w in e.locator(".m").inner_text() for w in ("看不懂", "沒有")),
    )


@pytest.mark.parametrize(
    "zone", ["Asia/Taipei", "America/New_York", "Pacific/Kiritimati", "Pacific/Pago_Pago"]
)
def test_same_day_in_every_timezone(dates, zone):
    page, e, value = dates('<curio-datepick value="2027-03-14"></curio-datepick>', zone)
    check(
        "打開就是那一天", value() == "2027-03-14" and "3 月 14 日" in e.locator(".m").inner_text()
    )
    e.locator("button.o").click()
    page.clock.run_for(100)
    e.locator("curio-calendar [aria-label^='3 月 31 日']").click()
    check("點哪天就是哪天", value() == "2027-03-31", value())


def test_keyboard_crosses_months(dates):
    page, e, value = dates('<curio-datepick value="2026-12-31"></curio-datepick>')
    e.locator("#i").press("ArrowDown")
    page.clock.run_for(100)
    page.keyboard.press("ArrowRight")
    check(
        "跨年翻到一月",
        lambda: e.locator("curio-calendar .h b").inner_text() == "2027 年 1 月",
    )
    page.keyboard.press("PageDown")
    page.keyboard.press("Enter")
    check("下個月同一天", value() == "2027-02-01", value())
    check("選完就收起來", lambda: not e.locator("#p").is_visible())
    check("只通知一次", page.evaluate("log.length") == 1, page.evaluate("log"))


def test_birthday_jumps_by_year(dates):
    page, e, value = dates('<curio-datepick label="生日" value="1990-06-15"></curio-datepick>')
    e.locator("button.o").click()
    page.clock.run_for(100)
    cal = e.locator("curio-calendar")
    cal.locator(".ym").click()
    cal.locator("[data-y='1988']").click()
    cal.locator("[data-m='1']").click()
    cal.locator("[aria-label^='2 月 29 日']").click()
    check("四次點擊到閏年二月", value() == "1988-02-29", value())


def test_says_why_a_day_is_closed(dates):
    page, e, value = dates(
        '<curio-datepick min="2027-01-04" max="2027-01-20" value="2027-01-05"></curio-datepick>'
    )
    e.evaluate("e => { e.items = [['2027-01-08', '倉庫盤點']]; }")
    page.clock.run_for(50)
    for text, why in (("2027/1/3", "最早只能選 2027/1/4"), ("2027/1/21", "最晚只能選 2027/1/20"), ("2027/1/8", "倉庫盤點")):  # fmt: skip
        write(page, e, text)
        check(text, value() == "" and why in e.locator(".m").inner_text(), e.locator(".m").inner_text())  # fmt: skip
        check("擋下送出", not e.evaluate("e => e.checkValidity()"))
    write(page, e, "2027/1/5")
    e.locator("button.o").click()
    page.clock.run_for(100)
    cal = e.locator("curio-calendar")
    cal.locator("[aria-label^='1 月 8 日']").click(force=True)
    check("點到也說原因", "倉庫盤點" in cal.locator("p").inner_text() and value() == "2027-01-05")


def test_month_and_year_only(dates):
    page, e, value = dates('<curio-datepick pick="month"></curio-datepick>')
    write(page, e, "2027/3")
    check("年月", value() == "2027-03", value())
    e.locator("button.o").click()
    page.clock.run_for(100)
    e.locator("curio-calendar [data-m='10']").click()
    check("點月份", value() == "2027-11", value())
    e.evaluate("e => { e.setAttribute('pick', 'year'); e.value = ''; }")
    page.clock.run_for(100)
    write(page, e, "明年")
    check("只選年", value() == "2027", value())


def test_partly_open_month_and_year(dates):
    page, e, value = dates('<curio-datepick pick="month" min="2026-12-15"></curio-datepick>')
    e.locator("button.o").click()
    page.clock.run_for(100)
    e.locator(".n").click()
    check("這個月還有日子可以選", value() == "2026-12", e.locator(".m").inner_text())
    write(page, e, "2026/11")
    check("整個月都不行才擋", value() == "" and "最早只能選" in e.locator(".m").inner_text())
    e.evaluate("e => { e.setAttribute('pick', 'year'); e.value = ''; }")
    page.clock.run_for(100)
    write(page, e, "今年")
    check("年份也一樣", value() == "2026", e.locator(".m").inner_text())


@pytest.mark.parametrize(
    ("text", "want", "say"),
    [
        ("2/29", "2028-02-29", "星期二"),
        ("2027/2/29", "", "2027 年 2 月沒有 29 日"),
        ("4/31", "", "4 月沒有 31 日"),
        ("13/5", "", "沒有 13 月"),
    ],
)
def test_days_that_do_not_exist(dates, text, want, say):
    page, e, value = dates("<curio-datepick></curio-datepick>")
    write(page, e, text)
    check(text, value() == want and say in e.locator(".m").inner_text(), (value(), e.locator(".m").inner_text()))  # fmt: skip


def test_clear(dates):
    page, e, value = dates('<curio-datepick value="2027-01-05"></curio-datepick>')
    e.locator(".c").click()
    check("清空", value() == "" and e.locator("#i").input_value() == "")
    check("清空也通知", page.evaluate("log.at(-1).value") == "")
    check("焦點回到輸入框", e.evaluate("e => e.root.activeElement.id") == "i")


# ---------- 日期時間 ----------


@pytest.mark.parametrize(
    ("zone", "text", "want"),
    [
        ("Asia/Taipei", "2027-01-05 09:30:00", "2027-01-05T09:30:00+08:00"),
        ("Asia/Taipei", "2026-12-31 23:59:59", "2026-12-31T23:59:59+08:00"),
        ("Asia/Taipei", "2027-01-01 00:00:00", "2027-01-01T00:00:00+08:00"),
        ("Asia/Taipei", "2028-02-29 12:00:00", "2028-02-29T12:00:00+08:00"),
        ("Asia/Taipei", "2026-12-31T16:00:00Z", "2027-01-01T00:00:00+08:00"),
        ("Asia/Taipei", "明天 下午3點", "2026-12-28T15:00:00+08:00"),
        ("America/New_York", "2027-01-05 09:30:00", "2027-01-05T09:30:00-05:00"),
        ("America/New_York", "2027-07-05 09:30:00", "2027-07-05T09:30:00-04:00"),
        ("America/New_York", "2027-03-14 01:59:59", "2027-03-14T01:59:59-05:00"),
        ("America/New_York", "2027-03-14 03:00:00", "2027-03-14T03:00:00-04:00"),
        ("America/New_York", "2027-11-07T06:30:00Z", "2027-11-07T01:30:00-05:00"),
    ],
)
@pytest.mark.parametrize("device", ["Asia/Taipei", "America/New_York"])
def test_datetime_is_exact(dates, device, zone, text, want):
    """裝置在哪個時區，結果都一樣；送出的值寫明時差與時區。"""
    page, e, value = dates(
        f'<curio-datetime name="at" unit="second" zone="{zone}"></curio-datetime>', device
    )
    write(page, e, text)
    check(text, value() == {"time": want, "zone": zone}, value())
    sent = page.evaluate("Object.fromEntries(new FormData(document.querySelector('form')))")
    check("表單", sent == {"at_time": want, "at_zone": zone}, sent)
    same = page.evaluate("t => new Date(t).getTime() === +log.at(-1).date", want)
    check("時刻一致", same)


def test_clock_change_days(dates):
    page, e, value = dates('<curio-datetime zone="America/New_York"></curio-datetime>')
    write(page, e, "2027-03-14 02:30")
    check("跳過的時間說明原因", value() is None and "不存在" in e.locator(".m").inner_text())
    write(page, e, "2027-11-07 01:30")
    check("重複的時間先給第一次", value()["time"].endswith("-04:00"), value())
    e.locator(".w2 button").nth(1).click()
    check("可以改第二次", value()["time"].endswith("-05:00"), value())
    write(page, e, "2027-11-08 01:30")
    check("平常不問", not e.locator(".w2").is_visible())


def test_now_and_two_columns(dates):
    page, e, value = dates('<curio-datetime zone="Asia/Taipei"></curio-datetime>')
    e.locator("button.o").click()
    page.clock.run_for(100)
    a, b = e.locator("curio-calendar").bounding_box(), e.locator("curio-timepicker").bounding_box()
    check("左邊日曆右邊時間", a["x"] + a["width"] <= b["x"] + 1, (a, b))
    e.locator(".n").click()
    check("現在", value()["time"] == "2026-12-27T10:00:00+08:00", value())
    e.locator("curio-timepicker curio-wheel .c").nth(1).focus()
    page.keyboard.press("ArrowDown")
    check("上面一直是完整結果", "10:01" in e.locator(".r b").inner_text())
    e.locator(".ok").click()
    check("完成才通知", lambda: page.evaluate("log.length") == 1, lambda: page.evaluate("log"))


def test_twelve_hour_clock(dates):
    page, e, value = dates('<curio-datetime hours="12" value="2027-01-05 14:30" zone="Asia/Taipei"></curio-datetime>')  # fmt: skip
    check(
        "輸入框寫上午下午",
        "下午 02:30" in e.locator("#i").input_value(),
        e.locator("#i").input_value,
    )
    write(page, e, "2027/1/5 上午12:05")
    check("值還是 24 小時的寫法", "T00:05" in value()["time"], value)
    e.locator("button.o").click()
    page.clock.run_for(100)
    check("滾輪也有時段", e.locator("curio-timepicker curio-wheel .c").count() == 3)


@pytest.mark.parametrize("attrs", ["", " festival", ' kind="bill"', " multi"])
def test_every_month_is_as_tall(dates, attrs):
    """四週、五週、六週的月份一樣高，換月時按鈕才不會跑掉。"""
    page, e, _ = dates(f'<curio-calendar value="2027-01-05"{attrs}></curio-calendar>')
    tall = set()
    for month in range(14):
        e.evaluate("(e, d) => e.setAttribute('value', d)", f"{2026 + month // 12}-{month % 12 + 1:02d}-05")  # fmt: skip
        page.clock.run_for(600)
        tall.add(round(e.bounding_box()["height"]))
    check("每個月一樣高", len(tall) == 1, tall)


# ---------- 選好幾個不相連的日子 ----------

# 每一天：[有沒有選, 四個圓角, 缺角的凹處]
SHAPE = "e => Object.fromEntries([...e.root.querySelectorAll('[data-t]')].map((x, i) => [i + 1, [x.getAttribute('aria-pressed') === 'true', getComputedStyle(x, '::before').borderRadius, x.querySelector('i.q').classList.contains('f')]]))"
# 沒有選日期時翻到 2027 年 1 月
JAN = "e => e.see(new Date(2027, 0, 1))"


def days(*n):
    return ",".join(f"2027-01-{d:02d}" for d in n)


@pytest.mark.parametrize(
    ("picked", "corners", "notch"),
    [
        ([13], {13: "12px"}, []),
        # 左右相鄰
        ([12, 13], {12: "12px 0px 0px 12px", 13: "0px 12px 12px 0px"}, []),
        # L 形：凹進去的那個角在沒選的 12 日
        ([5, 6, 13], {5: "12px 0px 0px 12px", 6: "0px 12px 0px 0px", 13: "0px 0px 12px 12px"}, [12]),
        # 中間挖空一格
        ([5, 6, 7, 12, 14, 19, 20, 21], {5: "12px 0px 0px", 12: "0px", 21: "0px 0px 12px"}, [13]),
        # 斜角相碰的維持兩塊
        ([5, 13], {5: "12px", 13: "12px"}, []),
        # 星期六和下星期日不相連
        ([9, 10], {9: "12px", 10: "12px"}, []),
    ],
)  # fmt: skip
def test_neighbours_melt_together(dates, picked, corners, notch):
    _, e, _ = dates(f'<curio-calendar multi value="{days(*picked)}"></curio-calendar>')
    got = e.evaluate(SHAPE)
    check("選到的日子", [int(k) for k, v in got.items() if v[0]] == picked, got)
    check("外角圓、相鄰的接起來", {k: got[str(k)][1] for k in corners} == corners, got)
    check("凹處補圓", [int(k) for k, v in got.items() if v[2]] == notch, got)
    check("每格夠大", e.locator("[data-t]").first.bounding_box()["height"] >= 44)


def test_pick_days_that_are_apart(dates):
    """一格一格點：加入、合併、拿掉後拆成兩塊；換月份再回來還在。"""
    page, e, value = dates('<form><curio-calendar name="off" multi value="2027-01-12"></curio-calendar></form>')  # fmt: skip
    day = lambda n: e.locator(f"[aria-label^='1 月 {n} 日']")  # noqa: E731
    e.evaluate("e => { window.got = []; e.addEventListener('change', x => got.push(x.detail.dates)); }")  # fmt: skip
    day(14).click()
    day(13).click()
    shape = lambda *n: [e.evaluate(SHAPE)[str(k)][1] for k in n]  # noqa: E731
    check("三天合成一塊", lambda: shape(12, 13, 14) == ["12px 0px 0px 12px", "0px", "0px 12px 12px 0px"], lambda: shape(12, 13, 14))  # fmt: skip
    day(13).click()
    check("拿掉中間，拆成兩塊", lambda: shape(12, 14) == ["12px", "12px"], lambda: shape(12, 14))
    want = ["2027-01-12", "2027-01-14"]
    check("值是排好的日期", value() == want and page.evaluate("got.at(-1)") == want, value())
    check("送出多筆同名的值", page.evaluate("new FormData(document.forms[0]).getAll('off')") == want)  # fmt: skip
    e.locator("[aria-label=下個月]").click()
    e.locator("[aria-label^='2 月 3 日']").click()
    e.locator("[aria-label=上個月]").click()
    check("換月份再回來還在", day(12).get_attribute("aria-pressed") == "true")
    check("跨月也排好", value() == [*want, "2027-02-03"], value())
    check("寫出幾天", "已選 3 天" in e.locator("p").inner_text())


def drag(page, e, *stops, steps=6):
    """從第一天按住，依序拖過每一天再放開。"""
    spots = [e.locator(f"[aria-label^='1 月 {n} 日']").bounding_box() for n in stops]
    mid = [(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2) for b in spots]
    page.mouse.move(*mid[0])
    page.mouse.down()
    for x, y in mid[1:]:
        page.mouse.move(x, y, steps=steps)
    page.mouse.up()


def test_drag_adds_then_removes(dates):
    page, e, value = dates('<curio-calendar multi value="2027-01-20"></curio-calendar>')
    drag(page, e, 11, 14, steps=1)
    got = [int(x[-2:]) for x in value()]
    check("一下拖過去，中間的也算", got == [11, 12, 13, 14, 20], got)
    drag(page, e, 13, 20)
    check("從選了的開始是拿掉", [int(x[-2:]) for x in value()] == [11, 12, 14], value())
    drag(page, e, 4, 18)
    check("往下拖只選經過的", [int(x[-2:]) for x in value()] == [4, 11, 12, 14, 18], value())


def test_closed_days_and_the_limit_say_why(dates):
    page, e, value = dates('<curio-calendar multi most="4" quota="特休" min="2027-01-04"></curio-calendar>')  # fmt: skip
    e.evaluate(
        "e => { e.closed = d => d === '2027-01-13' && '盤點'; e.see(new Date(2027, 0, 1)); }"
    )
    said = lambda: e.locator("p").inner_text()  # noqa: E731
    e.locator("[aria-label^='1 月 1 日']").click(force=True)
    check("太早", value() == [] and "最早只能選" in said(), said())
    drag(page, e, 12, 14)
    check("跳過不能選的", value() == ["2027-01-12", "2027-01-14"] and "盤點" in said(), said())
    drag(page, e, 18, 21)
    check("選滿就停", len(value()) == 4 and said() == "特休只剩 4 天", said())
    e.locator("[aria-label^='1 月 12 日']").click()
    check("拿掉一天就能再選", "還能選 1 天" in said(), said())


def test_clear_can_be_undone(dates):
    page, e, value = dates(f'<curio-calendar multi value="{days(5, 6)}"></curio-calendar>')
    high = lambda: e.bounding_box()["height"]  # noqa: E731
    was = high()
    clear = e.locator(".mf .b").first
    clear.focus()
    page.keyboard.press("Enter")
    check("清空了", value() == [] and high() == was, (value(), high()))
    undo = e.locator(".undo1")
    check("焦點到復原", undo.evaluate("b => b.getRootNode().activeElement === b"))
    e.locator("[aria-label^='1 月 20 日']").click()
    undo.click()
    check("復原後，之後選的也留著", [x[-2:] for x in value()] == ["05", "06", "20"], value())


def test_changing_your_mind_midway(dates):
    """連點很快時，從當下的大小接著走，不跳回起點；鍵盤直接到位。"""
    page, e, _ = dates("<curio-calendar multi></curio-calendar>")
    e.evaluate(JAN)
    size = "e => parseFloat(getComputedStyle(e.root.querySelector(`[aria-label^='1 月 13 日']`), '::before').scale)"
    day = e.locator("[aria-label^='1 月 13 日']")
    page.clock.resume()
    got = e.evaluate(
        f"async e => {{ const size = {size}, b = e.root.querySelector(`[aria-label^='1 月 13 日']`), frame = () => new Promise(requestAnimationFrame); dispatchEvent(new PointerEvent('pointerdown')); b.click(); let n = 0; while (size(e) < .3 && n++ < 60) await frame(); const at = size(e); b.click(); const first = size(e); for (let i = 0; i < 4; i++) await frame(); return [at, first, size(e)]; }}"
    )
    check("中途折返", 0.3 <= got[0] < 1 and abs(got[1] - got[0]) < 0.05 and got[2] < got[0], got)
    day.focus()
    page.keyboard.press("Enter")
    check("鍵盤直接到位", e.evaluate(size) == 1, e.evaluate(size))


@pytest.mark.parametrize("scheme", ["light", "dark"])
@pytest.mark.parametrize("attrs", ["multi", "single", ""])
def test_busy_days(dates, scheme, attrs):
    """忙碌程度分三階；沒寫的不上色，0 小時另外表示；報讀得到數字，日期看得清楚。"""
    _, e, _ = dates(f'<curio-calendar {attrs} full="9" style="--curio-scheme:{scheme}"></curio-calendar>')  # fmt: skip
    e.evaluate(JAN)
    e.evaluate("e => { e.load = { '2027-01-05': 2, '2027-01-06': [4, 5], '2027-01-07': 9, '2027-01-08': 0, '2027-01-11': 30 }; }")  # fmt: skip
    step = {n: e.evaluate("(e, n) => e.root.querySelector(`[aria-label^='1 月 ${n} 日']`).querySelector('.w')?.dataset.n ?? null", n) for n in (4, 5, 6, 7, 8, 11)}  # fmt: skip
    check("分三階", step == {4: None, 5: "1", 6: "2", 7: "3", 8: "0", 11: "3"}, step)
    label = lambda n: e.locator(f"[aria-label^='1 月 {n} 日']").get_attribute("aria-label")  # noqa: E731
    check("念得出數字", (label(6), label(8), label(4)) == ("1 月 6 日，4 件，5 小時", "1 月 8 日，沒有安排", "1 月 4 日"), label(6))  # fmt: skip
    check("有圖例", e.locator(".lg").is_visible())
    e.locator("[aria-label^='1 月 6 日']").click()
    check("選到的日子寫出數字", "5 小時" in e.locator("p").inner_text(), e.locator("p").inner_text())  # fmt: skip
    ratio = e.evaluate(
        """e => { const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = c => { x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = c => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
        const b = e.root.querySelector(`[aria-label^='1 月 7 日']`); px(getComputedStyle(e).getPropertyValue('color-scheme').includes('dark') ? '#1c1e26' : '#fff'); const bg = px(getComputedStyle(b.querySelector('.w')).backgroundColor), ink = px(getComputedStyle(b).color), [p, q] = [lum(bg), lum(ink)]; return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }"""
    )
    check("最深那階也讀得清楚", ratio >= 4.5, ratio)


def test_two_steps_on_a_phone(dates):
    page, e, _ = dates(
        '<curio-datetime value="2027-01-05 09:30" zone="Asia/Taipei"></curio-datetime>',
        viewport={"width": 320, "height": 700},
        has_touch=True,
    )
    e.locator("button.o").click()
    page.clock.run_for(100)
    check("先選日期", e.locator("curio-calendar").is_visible() and not e.locator("curio-timepicker").is_visible())  # fmt: skip
    e.locator("curio-calendar [aria-label^='1 月 12 日']").click()
    check("接著選時間", e.locator("curio-timepicker").is_visible())
    check("看得到完整結果", "1 月 12 日" in e.locator(".r b").inner_text() and "09:30" in e.locator(".r b").inner_text())  # fmt: skip
    box = e.locator("#p").bounding_box()
    check("浮層整個在畫面裡", box["x"] >= 0 and box["y"] >= 0 and box["x"] + box["width"] <= 320 and box["y"] + box["height"] <= 700, box)  # fmt: skip
    check("沒有橫向捲動", page.evaluate("document.documentElement.scrollWidth") <= 320)


def test_day_only_has_no_timezone(dates):
    page, e, value = dates('<curio-datetime unit="day" value="2027-01-05"></curio-datetime>')
    check("只有日期", value() == "2027-01-05", value())
    e.locator("button.o").click()
    page.clock.run_for(100)
    check("不顯示時間", not e.locator("curio-timepicker").is_visible())


# ---------- 選星期 ----------


@pytest.mark.parametrize(
    ("value", "text"),
    [
        ("mon,wed,fri", "每週一、三、五"),
        ("mon,tue,wed,thu,fri", "每週一到五"),
        ("sat,sun", "每週六、日"),
        ("一,三", "每週一、三"),
        ("1,7", "每週一、日"),
        ("sat,sun,mon", "每週六到一"),
        ("mon,tue,wed,thu,fri,sat,sun", "每天"),
        ("", "還沒選"),
    ],
)
def test_weekdays_in_words(dates, value, text):
    _, e, _ = dates(f'<curio-weekdays value="{value}"></curio-weekdays>')
    check(value, e.locator(".m").inner_text() == text, e.locator(".m").inner_text())


@pytest.mark.parametrize("start", [0, 1])
def test_week_start_does_not_change_the_value(dates, start):
    page, e, value = dates(f'<curio-weekdays start="{start}"></curio-weekdays>')
    first = e.locator(".d button").first.inner_text()
    check("排列", first == "日一"[start], first)
    for day in ("星期日", "星期三", "星期一"):
        e.locator(f"[aria-label={day}]").click()
    check("值的順序固定", value() == ["mon", "wed", "sun"], value())
    check("事件帶說明", page.evaluate("log.at(-1).text") == "每週一、三、日", page.evaluate("log"))


def test_drag_across_days(dates):
    page, e, value = dates('<curio-weekdays value="thu"></curio-weekdays>')
    mid = [
        (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
        for b in (b.bounding_box() for b in e.locator(".d button").all())
    ]
    page.mouse.move(*mid[0])
    page.mouse.down()
    page.mouse.move(*mid[2], steps=6)
    page.mouse.move(*mid[1], steps=3)
    page.mouse.up()
    page.clock.run_for(50)
    check("拖過的都選，拖回來的還原", value() == ["mon", "tue", "thu"], value())
    check("只通知一次", page.evaluate("log.length") == 1)


def test_weekdays_by_keyboard(dates):
    page, e, value = dates("<curio-weekdays></curio-weekdays>")
    e.locator(".d button").first.focus()
    for key in ("Space", "ArrowRight", "ArrowRight", "Space"):
        page.keyboard.press(key)
    check("方向鍵加空白鍵", value() == ["mon", "wed"], value())
    e.locator("[data-q='sat,sun']").click()
    check("週末", value() == ["sat", "sun"], json.dumps(value()))


def test_single_weekday(dates):
    _, e, value = dates('<curio-weekdays single value="wed"></curio-weekdays>')
    e.locator("[aria-label=星期五]").click()
    check("只留一天", value() == "fri", value())
    check("沒有快速選", not e.locator(".q3").is_visible())


@pytest.mark.parametrize(
    "name", ["datepick", "datetime", "weekdays", "repeat", "hours", "duration"]
)
def test_narrow_and_big_enough(dates, name):
    page, e, _ = dates(f"<curio-{name}></curio-{name}>", viewport={"width": 320, "height": 700})
    check("不撐破", page.evaluate("document.documentElement.scrollWidth") <= 320)
    small = e.evaluate(
        "e => [...e.root.querySelectorAll('button')].filter(b => b.checkVisibility()).map(b => b.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).map(r => [r.width, r.height])"
    )
    check("可點範圍 44px", not small, small)


def test_range_stops_at_closed_days(dates):
    page, e, value = dates('<curio-calendar min="2026-12-05" value="2026-12-20"></curio-calendar>')
    e.evaluate("e => { e.closed = s => s === '2026-12-10' ? '公休' : ''; e.draw(); }")

    def drag(a, b):
        p, q = (e.locator(f"[aria-label^='12 月 {d} 日']").bounding_box() for d in (a, b))
        page.mouse.move(p["x"] + 10, p["y"] + 10)
        page.mouse.down()
        page.mouse.move(q["x"] + 10, q["y"] + 10, steps=5)
        page.mouse.up()
        page.clock.run_for(50)

    drag(7, 12)
    check("停在公休前一天", value() == {"from": "2026-12-07", "to": "2026-12-09"}, value())
    check("說明原因", "公休" in e.locator("p").inner_text(), e.locator("p").inner_text())
    drag(6, 2)
    check("不超過最早的日子", value() == {"from": "2026-12-05", "to": "2026-12-06"}, value())
    before = page.evaluate("log.length")
    drag(1, 3)
    check("不能選的日子拖不動", value()["from"] == "2026-12-05" and page.evaluate("log.length") == before)  # fmt: skip


def test_limits_with_offsets(dates):
    page, e, value = dates(
        '<curio-datetime zone="America/New_York" min="2027-01-05T09:00+14:00" max="2027-01-05T12:00:00Z"></curio-datetime>'
    )
    write(page, e, "2027-01-04 14:30")
    check("換算後在範圍內", value() is not None, e.locator(".m").inner_text())
    write(page, e, "2027-01-04 13:30")
    check("早於下限", value() is None and "2027-01-04 14:00" in e.locator(".m").inner_text(), e.locator(".m").inner_text())  # fmt: skip
    write(page, e, "2027-01-05 07:01")
    check("晚於上限", value() is None and "2027-01-05 07:00" in e.locator(".m").inner_text(), e.locator(".m").inner_text())  # fmt: skip


@pytest.mark.parametrize("zone", ["Asia/Taipei", "America/New_York", "Australia/Lord_Howe"])
def test_timezone_has_its_own_line(dates, zone):
    page, e, _ = dates(
        f'<curio-datetime unit="second" zone="{zone}" value="2027-11-10 01:30:00"></curio-datetime>'
    )
    lines = e.locator(".m").inner_text().split("\n")
    check("日期時間一行、時區一行", len(lines) == 2 and "UTC" in lines[1] and "UTC" not in lines[0], lines)  # fmt: skip
    rows = e.locator(".m").evaluate(
        "e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(b => Math.round(b.top))).size; }"
    )
    check("沒有多折一行", rows == 2, rows)
    height = e.bounding_box()["height"]
    e.locator("button.c").click()
    page.clock.run_for(50)
    check("清空後高度不變", e.bounding_box()["height"] == height, (height, e.bounding_box()))


# ---------- 重複規則 ----------


def said(e):
    return e.locator("p.s").inner_text()


@pytest.mark.parametrize("zone", ["Asia/Taipei", "America/New_York"])
@pytest.mark.parametrize(
    ("rule", "start", "want"),
    [
        ("FREQ=DAILY", "2027-02-27", "2027-02-27 2027-02-28 2027-03-01 2027-03-02 2027-03-03"),
        ("FREQ=DAILY;INTERVAL=2", "2028-02-27", "2028-02-27 2028-02-29 2028-03-02 2028-03-04 2028-03-06"),
        ("FREQ=WEEKLY;BYDAY=MO,WE", "2026-12-29", "2026-12-30 2027-01-04 2027-01-06 2027-01-11 2027-01-13"),
        ("FREQ=WEEKLY;INTERVAL=2;BYDAY=SU", "2027-03-07", "2027-03-07 2027-03-21 2027-04-04 2027-04-18 2027-05-02"),
        ("FREQ=MONTHLY;BYMONTHDAY=31", "2027-01-31", "2027-01-31 2027-03-31 2027-05-31 2027-07-31 2027-08-31"),
        ("FREQ=MONTHLY;BYMONTHDAY=-1", "2028-01-31", "2028-01-31 2028-02-29 2028-03-31 2028-04-30 2028-05-31"),
        ("FREQ=MONTHLY;BYMONTHDAY=28,29,30;BYSETPOS=-1", "2027-01-30", "2027-01-30 2027-02-28 2027-03-30 2027-04-30 2027-05-30"),
        ("FREQ=MONTHLY;BYDAY=2TU", "2026-12-28", "2027-01-12 2027-02-09 2027-03-09 2027-04-13 2027-05-11"),
        ("FREQ=MONTHLY;BYDAY=-1FR", "2026-12-28", "2027-01-29 2027-02-26 2027-03-26 2027-04-30 2027-05-28"),
        ("FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=31", "2026-12-31", "2026-12-31 2027-12-31 2028-12-31 2029-12-31 2030-12-31"),
        ("FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=29", "2027-01-01", "2028-02-29 2032-02-29 2036-02-29 2040-02-29 2044-02-29"),
        ("FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1", "2027-01-01", "2027-02-28 2028-02-29 2029-02-28 2030-02-28 2031-02-28"),
        ("FREQ=DAILY;COUNT=2", "2026-12-31", "2026-12-31 2027-01-01"),
        ("FREQ=WEEKLY;BYDAY=TH;UNTIL=20270107", "2026-12-28", "2026-12-31 2027-01-07"),
    ],
)  # fmt: skip
def test_repeat_dates(dates, zone, rule, start, want):
    page, e, value = dates(f'<curio-repeat value="{rule}" from="{start}"></curio-repeat>', zone)
    check("規則進去出來一樣", value() == rule, value())
    check("接下來五次", page.evaluate("document.querySelector('curio-repeat').next.join(' ')") == want, e.evaluate("e => e.next"))  # fmt: skip
    check("不用元件也能算", page.evaluate("([r, s]) => Curio.repeat.next(r, s).join(' ')", [rule, start]) == want)  # fmt: skip


@pytest.mark.parametrize(
    ("rule", "text"),
    [
        ("FREQ=DAILY", "每天"),
        ("FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE", "每 2 週的週一、三"),
        ("FREQ=MONTHLY;BYMONTHDAY=5;COUNT=3", "每月 5 號，做 3 次"),
        ("FREQ=MONTHLY;BYMONTHDAY=31", "每月 31 號，沒有 31 號的月份跳過"),
        ("FREQ=MONTHLY;BYMONTHDAY=-1", "每月 31 號，沒有 31 號的月份改成月底"),
        ("FREQ=MONTHLY;BYDAY=-1FR", "每月最後一個星期五"),
        ("FREQ=YEARLY;BYMONTH=1;BYMONTHDAY=5;UNTIL=20301231", "每年 1 月 5 日，到 2030 年 12 月 31 日為止"),
        ("FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1", "每年 2 月 29 日，不是閏年就改成 2 月 28 日"),
    ],
)  # fmt: skip
def test_repeat_in_words(dates, rule, text):
    _, e, _ = dates(f'<curio-repeat value="{rule}"></curio-repeat>')
    check(rule, said(e) == text, said(e))


def test_repeat_asks_about_short_months(dates):
    page, e, value = dates('<curio-repeat from="2027-01-31"></curio-repeat>')
    e.locator("[role=radio]", has_text="每月").click()
    page.clock.run_for(300)
    check("31 號時一定問", e.locator(".po").is_visible() and "沒有 31 號" in e.locator(".po small").inner_text())  # fmt: skip
    check("標出改過的日子", e.locator("li.mv").count() == 2)
    e.locator("[role=radio]", has_text="跳過").click()
    check("跳過", value() == "FREQ=MONTHLY;BYMONTHDAY=31" and e.locator("li.mv").count() == 0, value())  # fmt: skip
    e.locator("[data-n=day] input").fill("28")
    check("每個月都有就不問", not e.locator(".po").is_visible())
    check("事件帶那句話和日期", page.evaluate("log.at(-1).text") == "每月 28 號" and page.evaluate("log.at(-1).next[0]") == "2027-02-28", page.evaluate("log.at(-1)"))  # fmt: skip


def test_repeat_says_why_it_never_happens(dates):
    page, e, value = dates('<curio-repeat value="FREQ=WEEKLY;BYDAY=SU"></curio-repeat>')
    form = "() => document.querySelector('form').checkValidity()"
    e.locator(".days [aria-label=星期日]").click()
    check("一天都沒選", said(e) == "至少選一天" and not page.evaluate(form), said(e))
    e.locator(".days [aria-label=星期三]").click()
    check("選了就好", value() == "FREQ=WEEKLY;BYDAY=WE" and page.evaluate(form))
    e.evaluate("e => { e.value = 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28'; }")
    e.locator("[data-n=yday] input").fill("30")
    check("沒有這天", said(e) == "2 月沒有 30 日", said(e))
    e.evaluate("e => { e.setAttribute('from', '2027-01-01'); e.value = 'FREQ=YEARLY;INTERVAL=2;BYMONTH=2;BYMONTHDAY=29'; }")  # fmt: skip
    check("永遠輪不到", said(e) == "這樣設定，一次都不會發生", said(e))
    e.evaluate("e => { e.value = 'FREQ=WEEKLY;BYDAY=MO;UNTIL=20270102'; }")
    check("結束得太早", said(e) == "最後一天之前，一次都輪不到", said(e))
    for bad in ("FREQ=HOURLY", "FREQ=MONTHLY;BYDAY=MO,TU", "FREQ=WEEKLY;BYDAY=XX", "亂打"):
        e.evaluate("(e, v) => { e.value = v; }", bad)
        check(f"{bad} 說看不懂", "看不懂" in said(e) and value() is None, (said(e), value()))
        check("不列日期", e.locator("li:not(.no)").count() == 0)


def test_repeat_by_keyboard(dates):
    page, e, value = dates('<curio-repeat from="2026-12-28"></curio-repeat>')
    key = page.keyboard.press
    e.locator("[role=radio][tabindex='0']").first.focus()
    key("ArrowRight")
    check("換成每月", value() == "FREQ=MONTHLY;BYMONTHDAY=28", value())
    key("Tab")
    key("ArrowUp")
    check("每兩個月", value() == "FREQ=MONTHLY;INTERVAL=2;BYMONTHDAY=28", value())
    key("Tab")
    key("ArrowRight")
    check("第幾個星期幾", value() == "FREQ=MONTHLY;INTERVAL=2;BYDAY=4MO", value())
    for k in ("Tab", "ArrowRight", "Tab", "ArrowRight", "Tab", "ArrowRight", "ArrowRight", "Tab"):
        key(k)
    page.keyboard.type("3")
    check("最後一個星期二，三次", value() == "FREQ=MONTHLY;INTERVAL=2;BYDAY=-1TU;COUNT=3", value())
    check("只剩三次", e.locator("li:not(.no)").count() == 3 and "只剩 3 次" in e.locator("small.c").inner_text())  # fmt: skip


def test_repeat_past_start_and_end(dates):
    _, e, _ = dates('<curio-repeat from="2026-12-01" value="FREQ=DAILY;COUNT=30"></curio-repeat>')
    check("從今天列起，前面的算過了", e.evaluate("e => e.next") == ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"], e.evaluate("e => e.next"))  # fmt: skip
    e.evaluate("e => { e.value = 'FREQ=DAILY;COUNT=3'; }")
    check("做完了", "已經全部做完" in e.locator("small.c").inner_text())


# ---------- 營業時間 ----------

SHOP = (
    'Mo-Fr 09:00-12:00,13:30-18:00; Sa 18:00-02:00; Su off; 2027 Jan 01-2027 Jan 03 off "元旦連假"'
)


@pytest.mark.parametrize(
    "value",
    [
        SHOP,
        "Mo-Su 00:00-24:00",
        "Mo-Su off",
        "Mo 09:00-24:00; Tu-Su off; 2028 Feb 29 10:00-15:00",
    ],
)
def test_hours_round_trip(dates, value):
    _, e, got = dates(f"<curio-hours value='{value}'></curio-hours>")
    check("進去出來一樣", got() == value, got())
    check("沒有錯", e.evaluate("e => e.checkValidity()"))


@pytest.mark.parametrize("zone", ["Asia/Taipei", "America/New_York"])
@pytest.mark.parametrize(
    ("at", "text"),
    [
        ("2026-12-28 08:59", "休息中，09:00 開"),
        ("2026-12-28 09:00", "營業中，到 12:00"),
        ("2026-12-28 11:45", "快打烊了，到 12:00"),
        ("2026-12-28 12:00", "休息中，13:30 開"),
        ("2026-12-26 23:00", "營業中，到明天 02:00"),
        ("2026-12-27 01:00", "營業中，到 02:00"),
        ("2026-12-27 02:00", "休息中，明天 09:00 開"),
        ("2026-12-31 18:00", "休息中，星期一 09:00 開"),
        ("2027-01-01 10:00", "今天元旦連假，星期一 09:00 開"),
        ("2027-03-14 03:30", "休息中，明天 09:00 開"),
    ],
)  # fmt: skip
def test_hours_open_now(dates, zone, at, text):
    page, _, _ = dates("<curio-hours></curio-hours>", zone)
    day, time = at.split()
    y, m, d = map(int, day.split("-"))
    h, i = map(int, time.split(":"))
    got = page.evaluate("([v, ...t]) => Curio.hours.now(v, { at: new Date(...t) }).text", [SHOP, y, m - 1, d, h, i])  # fmt: skip
    check(at, got == text, got)


def test_later_special_date_wins(dates):
    page, _, _ = dates("<curio-hours></curio-hours>")
    got = page.evaluate("Curio.hours.now('Mo-Su off; 2027 Jan 01 off; 2027 Jan 01 09:00-18:00', { at: new Date(2027, 0, 1, 10) }).text")  # fmt: skip
    check("後面的規則蓋過前面", got == "營業中，到 18:00", got)


def test_hours_follow_the_shop_timezone(dates):
    page, _, _ = dates("<curio-hours></curio-hours>", "America/New_York")
    ask = "([v, t]) => Curio.hours.now(v, { at: new Date(t), zone: 'Asia/Taipei' }).text"
    got = page.evaluate(ask, ["Mo-Fr 09:00-18:00", "2026-12-28T02:00:00Z"])
    check("照店面的時鐘", got == "營業中，到 18:00", got)
    check("一直開著", page.evaluate(ask, ["24/7", "2026-12-28T02:00:00Z"]) == "營業中，全天不打烊")


@pytest.mark.parametrize(
    ("value", "text"),
    [
        ("Mo 09:00-13:00,12:00-18:00", "星期一的 09:00–13:00 和 12:00–18:00 重疊"),
        ("Fr 18:00-02:00; Sa 01:00-05:00", "星期五 18:00–02:00 和星期六 01:00–05:00 重疊"),
        ("Su 20:00-03:00; Mo 02:00-08:00", "星期日 20:00–03:00 和星期一 02:00–08:00 重疊"),
        ("Mo 09:00-09:00", "開始和結束一樣"),
        ('2027 Jan 01-2027 Jan 03 off "元旦"; 2027 Jan 03 off "盤點"', "「元旦」和「盤點」都包含 1/3"),
        ('2027 Jan 05-2027 Jan 02 off "寫反"', "結束日比開始日早"),
    ],
)  # fmt: skip
def test_hours_name_both_sides_of_a_clash(dates, value, text):
    _, e, got = dates(f"<curio-hours value='{value}'></curio-hours>")
    check(value, text in e.locator("small.m").inner_text(), e.locator("small.m").inner_text())
    check("擋下送出", got() is None and not e.evaluate("e => e.checkValidity()"))


def test_hours_touching_is_fine(dates):
    _, e, _ = dates("<curio-hours value='Mo 09:00-12:00,12:00-18:00; Tu 18:00-24:00; We 00:00-02:00'></curio-hours>")  # fmt: skip
    check("接在一起不算重疊", e.evaluate("e => e.checkValidity()"), e.evaluate("e => e.flaw()"))


def test_hours_edit_a_day(dates):
    page, e, value = dates("<curio-hours value='Mo-Fr 09:00-18:00; Sa-Su off'></curio-hours>")
    e.locator("[data-k=mon] .d").click()
    box = e.locator("[data-k=mon] [data-t]")
    box.nth(1).fill("1200")
    box.nth(1).press("Enter")
    e.locator("[data-do=add]").click()
    check("新的一段接在後面，焦點過去", e.evaluate("e => e.root.activeElement.value") == "13:00")
    check("收下", value().startswith("Mo 09:00-12:00,13:00-16:00; Tu-Fr"), value())
    page.keyboard.press("ArrowUp")
    check("上下鍵一次五分鐘", "13:05-16:00" in value(), value())
    box.nth(0).fill("亂打")
    page.keyboard.press("Tab")
    check("看不懂就說", "看不懂" in e.locator("[data-k=mon] .w").inner_text())
    check("原文還在", box.nth(0).input_value() == "亂打")
    box.nth(0).fill("晚上10點")
    page.keyboard.press("Tab")
    check("跨午夜寫隔天", "隔天" in e.locator("[data-k=mon] .d span").inner_text())


def test_hours_wheel_sets_the_same_box(dates):
    page, e, value = dates("<curio-hours value='Mo-Su 09:00-18:00'></curio-hours>")
    e.locator("[data-k=tue] .d").click()
    e.locator("[data-t='0']").click()
    page.clock.run_for(400)
    e.locator("#tp curio-wheel .c").first.focus()
    page.keyboard.press("ArrowDown")
    page.clock.run_for(400)
    check("滾輪轉一格", "Tu 10:00-18:00" in value(), value())


def test_hours_copy_and_undo(dates):
    page, e, value = dates("<curio-hours value='Mo 08:00-12:00; Tu-Su off'></curio-hours>")
    e.locator("[data-k=mon] .d").click()
    e.locator("[data-do=copy]").click()
    page.clock.run_for(100)
    e.locator("#cp [aria-label=星期三]").click()
    e.locator("#cp [aria-label=星期五]").click()
    e.locator(".go").click()
    check("複製過去", value() == "Mo 08:00-12:00; Tu off; We 08:00-12:00; Th off; Fr 08:00-12:00; Sa-Su off", value())  # fmt: skip
    check("說複製到哪", "星期三、五" in e.locator("small.m").inner_text(), e.locator("small.m").inner_text())  # fmt: skip
    e.locator(".undo1").click()
    check("救得回來", value() == "Mo 08:00-12:00; Tu-Su off", value())


def test_hours_special_date(dates):
    page, e, value = dates("<curio-hours value='Mo-Su 09:00-18:00'></curio-hours>")
    e.locator(".new").click()
    check("焦點在名稱", e.evaluate("e => e.root.activeElement.dataset.w") == "name")
    check("還沒選日期不能送", not e.evaluate("e => e.checkValidity()"))
    page.keyboard.type("春節公休")
    e.locator("[data-w=from] input").fill("2027/2/5")
    page.keyboard.press("Tab")
    e.locator("[data-w=to] input").fill("2/10")
    page.keyboard.press("Tab")
    check("加進去", value() == 'Mo-Su 09:00-18:00; 2027 Feb 05-2027 Feb 10 off "春節公休"', value())
    e.locator("[data-do=drop]").click()
    check("刪掉", value() == "Mo-Su 09:00-18:00", value())
    e.locator(".undo1").click()
    check("救回來", "春節公休" in value(), value())


def test_hours_readonly_still_opens(dates):
    _, e, value = dates("<curio-hours readonly value='Mo-Su 09:00-18:00'></curio-hours>")
    e.locator("[data-k=mon] .d").click()
    check("看得到內容", e.locator("[data-k=mon] .e").is_visible())
    e.locator("[data-do=add]").click(force=True)
    check("改不動", value() == "Mo-Su 09:00-18:00", value())


VIEW = 'Mo-Fr 10:00-12:00,13:30-18:00; Sa 10:00-14:00; Su off; 2027 Jan 08-2027 Jan 10 off "員工旅遊"; 2027 Jan 12 12:00-18:00 "盤點"; 2027 Jan 19 off "太遠"'


def seen(page, e, at):
    """把時鐘撥到 at，回傳訪客看到的大字與下面那句。"""
    page.clock.set_fixed_time(at)
    page.clock.run_for(60_500)
    return e.locator(".big").inner_text(), e.locator(".now").inner_text().strip()


@pytest.mark.parametrize(
    ("at", "big", "say"),
    [
        ("2027-01-05T10:20:00+08:00", "今天到 12:00", "營業中，還有 1 小時 40 分"),
        ("2027-01-05T11:40:00+08:00", "今天到 12:00", "快打烊了，還有 20 分"),
        ("2027-01-05T12:30:00+08:00", "今天 13:30 開", "休息中，再 1 小時開門"),
        ("2027-01-05T18:00:00+08:00", "今天打烊了", "休息中，明天 10:00 開"),
        ("2027-01-08T11:00:00+08:00", "今天公休", "員工旅遊，星期一 10:00 開"),
        ("2027-01-17T11:00:00+08:00", "今天公休", "明天 10:00 開"),
        ("2027-01-18T09:59:00+08:00", "今天 10:00 開", "休息中，再 1 分開門"),
    ],
)
def test_hours_for_visitors(dates, at, big, say):
    page, e, _ = dates(f"<curio-hours view value='{VIEW}'></curio-hours>")
    got = seen(page, e, at)
    check(at, got == (big, say), got)


@pytest.mark.parametrize(
    ("value", "at", "big", "say"),
    [
        ("24/7", "2027-01-05T03:00:00+08:00", "24 小時營業", "營業中"),
        ("Mo-Su 18:00-02:00", "2027-01-05T23:00:00+08:00", "開到明天 02:00", "營業中，還有 3 小時"),
        ("Mo-Su 18:00-02:00", "2027-01-06T01:00:00+08:00", "今天到 02:00", "營業中，還有 1 小時"),
        ("Mo-Su 09:00-24:00", "2027-01-05T20:00:00+08:00", "今天到 24:00", "營業中，還有 4 小時"),
        ("Mo-Su off", "2027-01-05T20:00:00+08:00", "今天公休", "最近兩個月都沒有營業"),
        ('Mo-Su off; 2027 Jan 15 10:00-12:00 "市集"', "2027-01-05T20:00:00+08:00", "今天公休", "1/15 10:00 開"),
        ('Mo-Su 09:00-18:00; 2027 Jan 05 off "元旦公休"', "2027-01-05T10:00:00+08:00", "今天公休", "元旦，明天 09:00 開"),
    ],
)  # fmt: skip
def test_hours_for_visitors_odd_days(dates, value, at, big, say):
    page, e, _ = dates(f"<curio-hours view value='{value}'></curio-hours>")
    got = seen(page, e, at)
    check(value, got == (big, say), got)


def test_hours_for_visitors_lists_what_is_coming_first(dates):
    page, e, value = dates(f"<curio-hours view value='{VIEW}'></curio-hours>")
    seen(page, e, "2027-01-05T10:20:00+08:00")

    def rows(s):
        return [" ".join(t.replace("\u2060", "").split()) for t in e.locator(s).all_inner_texts()]

    check("兩週內的特定日期", rows(".sp li") == ["1/8 週五–1/10 週日 公休 員工旅遊", "1/12 週二 12:00–18:00 盤點"], rows(".sp li"))  # fmt: skip
    check("排在每週前面", e.evaluate("e => !!(e.$('.sp').compareDocumentPosition(e.$('.wk')) & 4)"))
    check("相同的日子合併", rows(".wk li") == ["週一到週五 今天 10:00–12:00 13:30–18:00", "週六 10:00–14:00", "週日 公休"], rows(".wk li"))  # fmt: skip
    check("沒有可以改的東西", e.locator("button,input").count() == 0)
    check("值照樣讀得到", value().startswith("Mo-Fr 10:00-12:00"), value())
    # 放著過午夜：「今天」跟著換
    page.clock.set_fixed_time("2027-01-09T00:00:30+08:00")
    page.clock.run_for(60_500)
    check("換日後標在特定日期", e.locator(".on").inner_text().startswith("1/8"), e.locator(".on").all_inner_texts())  # fmt: skip
    e.evaluate("e => e.setAttribute('value', 'Mo-Su 09:00-18:00')")
    page.clock.run_for(50)
    check("換值就重畫", rows(".wk li") == ["每天 09:00–18:00"], rows(".wk li"))
    e.evaluate("e => e.removeAttribute('view')")
    page.clock.run_for(50)
    check("拿掉 view 就能改", e.locator("[data-k=mon] .d").is_visible())


def test_hours_for_visitors_says_whose_clock(dates):
    page, e, _ = dates("<curio-hours view zone=Asia/Tokyo value='Mo-Su 09:00-18:00'></curio-hours>")  # fmt: skip
    got = seen(page, e, "2027-01-05T10:20:00+08:00")
    check("照店面的時鐘", got == ("今天到 18:00", "營業中，還有 6 小時 40 分"), got)
    note = e.locator(".zn").inner_text()
    check("寫明是哪裡的時間", "日本標準時間" in note and "11:20" in note, note)
    e.evaluate("e => e.setAttribute('zone', 'Asia/Taipei')")
    page.clock.run_for(50)
    check("同一個時區就不提", e.locator(".zn").inner_text() == "")
    for value, text in (("", "還沒有營業時間"), ("亂寫", "營業時間讀不到")):
        e.evaluate("(e, v) => e.setAttribute('value', v)", value)
        page.clock.run_for(50)
        check(text, e.locator(".big").inner_text() == text, e.locator(".big").inner_text())


def test_one_timer_for_everything(dates):
    page, _, _ = dates("<curio-hours></curio-hours>")
    page.evaluate("document.querySelector('form').append(document.createElement('curio-hours'))")
    check("都掛在同一個", page.evaluate("Curio.beats.size") == 2)
    page.evaluate("document.querySelectorAll('curio-hours').forEach(e => e.remove())")
    check("拿掉就收走", lambda: page.evaluate("Curio.beats.size") == 0)


@pytest.mark.parametrize(
    ("value", "at", "left", "text"),
    [
        ("Su 00:00-04:00", "2027-03-14T06:30:00Z", 90, "營業中，到 04:00"),
        ("Su 00:00-04:00", "2027-11-07T05:30:00Z", 210, "營業中，到 04:00"),
        ("Su 00:00-01:30", "2027-11-07T06:10:00Z", 20, "快打烊了，到 01:30"),
        ("Su 00:00-02:30", "2027-03-14T06:55:00Z", 5, "快打烊了，到 02:30"),
        ("Su 01:30-04:00", "2027-11-07T05:45:00Z", 195, "營業中，到 04:00"),
        ("Su 01:30-04:00", "2027-11-07T06:10:00Z", 170, "營業中，到 04:00"),
        ("24/7; 2027 Jan 15 off", "2027-01-05T15:00:00Z", 13800, "營業中，到 1/15 00:00"),
        ("24/7", "2027-01-05T15:00:00Z", None, "營業中，全天不打烊"),
    ],
)
@pytest.mark.parametrize("device", ["America/New_York", "Asia/Taipei"])
def test_hours_left_is_real_time(dates, device, value, at, left, text):
    """日光節約那天少一小時或多一小時；很久以後才公休也算得到。"""
    page, _, _ = dates("<curio-hours></curio-hours>", device)
    got = page.evaluate("([v, t]) => Curio.hours.now(v, { at: new Date(t), zone: 'America/New_York' })", [value, at])  # fmt: skip
    check(at, (got["left"], got["text"]) == (left, text), got)
    if device == "America/New_York":
        ask = "([v, t]) => Curio.hours.now(v, { at: new Date(t) })"
        check("沒寫時區就是這台裝置的", page.evaluate(ask, [value, at]) == got)


@pytest.mark.parametrize(
    ("value", "day"),
    [("Tu 09:00-24:00", 0), ("Tu 09:00-18:00", 7), ("Tu 18:00-02:00", 1), ("Tu-We 00:00-24:00", 2), ("24/7; 2027 Jan 15 off", 10), ("Th 09:00-18:00", 2)],
)  # fmt: skip
def test_hours_say_how_many_days_later(dates, value, day):
    page, _, _ = dates("<curio-hours></curio-hours>")
    got = page.evaluate("v => Curio.hours.now(v, { at: new Date(2027, 0, 5, 19) })", value)
    check(value, got["day"] == day, got)


def test_hours_when_this_device_skips_an_hour(dates):
    """裝置跳過兩點到三點，店面沒有：店面 02:30 還是營業中。"""
    page, _, _ = dates("<curio-hours></curio-hours>", "America/New_York")
    got = page.evaluate("Curio.hours.now('Su 02:00-03:00', { at: new Date('2027-03-14T07:30:00Z'), zone: 'America/Lima' })")  # fmt: skip
    check("照店面的鐘", got["open"] and got["left"] == 30, got)


@pytest.mark.parametrize(
    ("device", "zone", "name"),
    [
        ("America/Phoenix", "America/Denver", "山區"),
        ("America/Havana", "America/Anguilla", "大西洋"),
    ],
)
def test_hours_names_the_zone_if_it_ever_differs(dates, device, zone, name):
    """現在剛好同時間，一年裡有時候不同，也要寫明。"""
    page, e, _ = dates(f"<curio-hours view zone={zone} value='Mo-Su 09:00-18:00'></curio-hours>", device)  # fmt: skip
    seen(page, e, "2027-01-05T10:00:00Z")
    note = e.locator(".zn").inner_text()
    check("寫明是哪裡的時間", name in note, note)


def test_hours_names_the_zone_while_clocks_disagree(dates):
    """紐約與哈瓦那整年同時差，只有換時制的那一小時不同；那時候要寫明。"""
    page, e, _ = dates("<curio-hours view zone=America/Havana value='Mo-Su 09:00-18:00'></curio-hours>", "America/New_York")  # fmt: skip
    seen(page, e, "2027-11-07T04:00:00Z")
    check("同時間不提", e.locator(".zn").inner_text() == "", e.locator(".zn").inner_text())
    seen(page, e, "2027-11-07T05:10:00Z")
    check("差一小時就寫", "00:10" in e.locator(".zn").inner_text(), e.locator(".zn").inner_text())


# ---------- 一週日期列 ----------

LOAD = "{ '2026-12-22': [5, 5], '2026-12-26': [3, 5], '2026-12-27': [0, 4], '2026-12-25': [9, 4], '2026-12-24': ['x', 0] }"


def strip(dates, tags="", **options):
    page, e, _ = dates(f"<curio-weekstrip {tags}></curio-weekstrip>", **options)
    e.evaluate(f"e => {{ e.data = {LOAD}; e.addEventListener('navigate', v => log.push(v.detail)); }}")  # fmt: skip
    page.clock.run_for(100)
    return page, e


def week_labels(e):
    return e.locator(".w:not([inert]) .d").evaluate_all("L => L.map(n => n.ariaLabel)")


def test_weekstrip_says_how_much_is_done(dates):
    _, e = strip(dates)
    got = week_labels(e)
    check("星期一開始，今天在最後", got[0] == "12 月 21 日，星期一" and got[6] == "12 月 27 日，星期日，今天，完成 0／4 件", got)  # fmt: skip
    check("報讀完成幾件", got[5].endswith("完成 3／5 件") and got[4].endswith("完成 4／4 件"), got)
    check("沒有安排的不畫圈", e.locator(".w:not([inert]) svg").count() == 4)
    check("一件都沒做的有空圈", e.locator("[data-d='2026-12-27'] circle").count() == 1)
    check("做完的是另一種顏色", e.locator(".w:not([inert]) .full").count() == 2)
    e.evaluate("e => e.setAttribute('start', '0')")
    check(
        "換成星期日開始",
        lambda: week_labels(e)[0].startswith("12 月 27 日"),
        lambda: week_labels(e),
    )


def test_weekstrip_pick_and_come_back(dates):
    page, e = strip(dates)
    e.locator("[data-d='2026-12-23']").click()
    check("換日期", page.evaluate("log") == [{"date": "2026-12-23"}], page.evaluate("log"))
    check("屬性跟著換", e.get_attribute("date") == "2026-12-23")
    check("還在這週就沒有「今天」", not e.locator(".td").is_visible())
    e.locator(".nx").click()
    page.clock.run_for(900)
    check("換週不改選好的日期", e.get_attribute("date") == "2026-12-23" and page.evaluate("log").pop() == {"from": "2026-12-28", "to": "2027-01-03"}, page.evaluate("log"))  # fmt: skip
    check("跨年寫兩個年份", e.locator(".h b").inner_text() == "2026/12–27/1")
    e.locator(".td").click()
    page.clock.run_for(900)
    check("回到今天", e.get_attribute("date") == "2026-12-27" and e.locator("[aria-pressed=true]").get_attribute("data-d") == "2026-12-27")  # fmt: skip
    check("焦點在今天", e.evaluate("e => e.root.activeElement.dataset.d") == "2026-12-27")


def test_weekstrip_by_keyboard(dates):
    page, e = strip(dates)
    e.locator("[data-d='2026-12-27']").focus()
    page.keyboard.press("ArrowRight")
    at = lambda: e.evaluate("e => e.root.activeElement?.dataset.d")  # noqa: E731
    check("走到下一週", at() == "2026-12-28", at())
    page.keyboard.press("PageDown")
    check("再下一週", at() == "2027-01-04", at())
    page.keyboard.press("End")
    check("到最後一天", at() == "2027-01-10", at())
    check("走動還不算選", e.get_attribute("date") is None, e.get_attribute("date"))
    page.keyboard.press("Enter")
    check("Enter 才選", e.get_attribute("date") == "2027-01-10", e.get_attribute("date"))
    check("只有一個停得下來", e.locator("[tabindex='0']").count() == 1)


@pytest.mark.parametrize(("far", "first"), [(-260, "2026-12-28"), (260, "2026-12-14"), (-20, "2026-12-21")])  # fmt: skip
def test_weekstrip_swipe(dates, far, first):
    page, e = strip(dates, "style='--w:360px'")
    box = e.locator(".v").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + 40
    page.mouse.move(x, y)
    page.mouse.down()
    for i in range(1, 9):
        page.mouse.move(x + far * i / 8, y)
        page.clock.run_for(30)
    follow = e.evaluate("e => new DOMMatrix(getComputedStyle(e.$('.r')).transform).m41")
    check("手指帶著走", abs(follow - far) < 2, follow)
    page.clock.run_for(200)
    page.mouse.up()
    page.clock.run_for(1200)
    seen = e.locator(".w:not([inert]) .d").first.get_attribute("data-d")
    check("停在這一週", seen == first, seen)
    check("停好沒有歪", e.evaluate("e => e.$('.r').style.transform") == "")
    check("滑動不算點", e.get_attribute("date") is None, e.get_attribute("date"))


def test_weekstrip_turns_over_at_midnight(dates):
    page, e = strip(dates)
    page.clock.set_fixed_time("2026-12-28T00:00:01+08:00")
    page.clock.run_for(15 * 3600 * 1000)
    check(
        "今天換到下一天，週也跟著換",
        week_labels(e)[0].startswith("12 月 28 日，星期一，今天"),
        week_labels(e),
    )
    check("沒選過就跟著今天走", e.locator("[aria-pressed=true]").get_attribute("data-d") == "2026-12-28")  # fmt: skip


def test_weekstrip_data_can_arrive_later(dates):
    """換週時才補資料：留在新的那一週，焦點和選好的日期都不變。"""
    page, e = strip(dates, "date=2027-01-05")
    e.evaluate("e => e.addEventListener('navigate', v => { e.data = { ...e.data, '2027-01-12': [1, 2] }; })")  # fmt: skip
    e.locator("[data-d='2027-01-05']").focus()
    page.keyboard.press("PageDown")
    page.clock.run_for(900)
    got = week_labels(e)
    check("停在下一週", got[0].startswith("1 月 11 日") and got[1].endswith("完成 1／2 件"), got)
    check("焦點還在", e.evaluate("e => e.root.activeElement?.dataset.d") == "2027-01-12")
    check("選好的日期沒變", e.get_attribute("date") == "2027-01-05")


def test_weekstrip_press_survives_new_data(dates):
    """按下到放開之間補資料，還是算按到。"""
    page, e = strip(dates, "date=2026-12-23")
    more = "e => { e.data = { ...e.data, '2026-12-24': [1, 2] }; }"
    e.locator("[data-d='2026-12-23']").focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.down("Space")
    e.evaluate(more)
    page.keyboard.up("Space")
    check("空白鍵", e.get_attribute("date") == "2026-12-24", e.get_attribute("date"))
    b = e.locator("[data-d='2026-12-22']").bounding_box()
    page.mouse.move(b["x"] + 20, b["y"] + 40)
    page.mouse.down()
    e.evaluate(more)
    page.mouse.up()
    check("滑鼠", e.get_attribute("date") == "2026-12-22", e.get_attribute("date"))


def test_festival_scene_counts_down_at_midnight(dates):
    """放著過午夜：「再幾天」少一天；正在看的那個節日不被換掉。"""
    page, e, _ = dates("<curio-calendar></curio-calendar>")
    page.add_script_tag(url="effects/festival.js")
    page.clock.set_fixed_time("2027-01-30T10:00:00+08:00")
    e.evaluate("e => { e.setAttribute('festival', ''); e.redraw(); }")
    page.clock.run_for(100)
    note = lambda: e.locator("curio-festival").get_attribute("note")  # noqa: E731
    e.locator(".x").nth(1).click()
    check("看二月", "再 6 天" in note(), note())
    page.clock.set_fixed_time("2027-01-31T00:00:10+08:00")
    page.clock.fast_forward(15 * 3600 * 1000)
    check("過了午夜少一天", "再 5 天" in note(), note())
    e.locator("[data-t]").nth(19).focus()
    name = e.locator("curio-festival").get_attribute("day")
    page.clock.set_fixed_time("2027-02-01T00:00:10+08:00")
    page.clock.fast_forward(25 * 3600 * 1000)
    check("還是正在看的那個", e.locator("curio-festival").get_attribute("day") == name and "再 19 天" in note(), (name, note()))  # fmt: skip
    # 正在看的那個剛好是今天，過了午夜還是它
    page.clock.set_fixed_time("2027-02-05T10:00:00+08:00")
    page.clock.fast_forward(3600 * 1000)
    e.locator("[data-t]").nth(4).focus()
    check("今天是除夕", "今天" in note(), note())
    page.clock.set_fixed_time("2027-02-06T00:00:10+08:00")
    page.clock.fast_forward(15 * 3600 * 1000)
    check("還是除夕，不再說今天", e.locator("curio-festival").get_attribute("day") == "除夕" and "今天" not in note(), note())  # fmt: skip


def test_festival_scene_does_not_go_back_at_month_end(dates):
    """停在一月放過月底：繼續倒數除夕，不跳回元旦。"""
    page, e, _ = dates("<curio-calendar></curio-calendar>")
    page.add_script_tag(url="effects/festival.js")
    page.clock.set_fixed_time("2027-01-31T10:00:00+08:00")
    e.evaluate("e => { e.setAttribute('festival', ''); e.redraw(); }")
    page.clock.run_for(100)
    page.clock.set_fixed_time("2027-02-01T00:00:10+08:00")
    page.clock.fast_forward(15 * 3600 * 1000)
    scene = e.locator("curio-festival")
    check("除夕再 4 天", scene.get_attribute("day") == "除夕" and "再 4 天" in scene.get_attribute("note"), scene.get_attribute("note"))  # fmt: skip
    page.clock.set_fixed_time("2027-02-06T00:00:10+08:00")
    page.clock.fast_forward(25 * 3600 * 1000)
    check("除夕過了接著春節", scene.get_attribute("day") == "春節", scene.get_attribute("day"))


def test_datepick_today_opens_up_at_midnight(dates):
    page, e, _ = dates('<curio-datepick min="2026-12-28"></curio-datepick>')
    e.locator(".o").click()
    check("還不能選今天", e.locator(".n").is_disabled())
    page.keyboard.press("Escape")
    page.clock.set_fixed_time("2026-12-28T09:00:00+08:00")
    page.clock.run_for(100)
    e.locator(".o").click()
    check("隔天可以", e.locator(".n").is_enabled())


def test_calendar_busy_data_does_not_interrupt(dates):
    """拖到一半、用鍵盤走到一半時換忙碌資料：焦點與選取都留著。"""
    page, e, value = dates('<curio-calendar multi value="2026-12-01"></curio-calendar>')
    errors = []
    page.on("pageerror", lambda x: errors.append(str(x)))

    def day(n):
        return e.locator("[data-t]").nth(n - 1)

    day(5).focus()
    page.keyboard.press("ArrowRight")
    e.evaluate("e => { e.load = { '2026-12-06': [2, 3] }; }")
    page.keyboard.press("Enter")
    check("鍵盤選得到", value() == ["2026-12-01", "2026-12-06"], value())
    check("報讀文字換了", day(6).get_attribute("aria-label") == "12 月 6 日，2 件，3 小時")
    for n in (14, 15, 16):
        b = day(n).bounding_box()
        page.mouse.move(b["x"] + 20, b["y"] + 20, steps=4)
        if n == 14:
            page.mouse.down()
        if n == 15:
            e.evaluate("e => { e.load = { '2026-12-15': 8 }; }")
    page.mouse.up()
    check("拖過的都選到", value()[2:] == ["2026-12-14", "2026-12-15", "2026-12-16"], value())
    check("舊的底色拿掉，新的補上", e.locator("i.w[data-n='3']").count() == 2 and day(6).locator(".w").count() == 0)  # fmt: skip
    check("沒有錯誤", not errors, errors)


def test_calendar_many_days_list_the_bills(dates):
    page, e, _ = dates('<curio-calendar multi value="2026-12-05"></curio-calendar>')
    e.evaluate("e => { e.items = [[5, '電費', 100, 'mail'], [6, '水費', 50, 'mail']]; }")
    page.clock.run_for(50)
    e.evaluate("e => { e.value = ['2026-12-05', '2026-12-06']; }")
    check("明細列出來", [x.split() for x in e.locator(".l li").all_inner_texts()] == [["電費", "100", "元"], ["水費", "50", "元"]], e.locator(".l li").all_inner_texts())  # fmt: skip
    check("寫出幾筆、共多少", "2 筆，共 150 元" in e.locator("p").inner_text(), e.locator("p").inner_text())  # fmt: skip


def test_calendar_today_moves_at_midnight(dates):
    page, e, _ = dates("<curio-calendar></curio-calendar>")
    check("今天", e.locator(".t").inner_text() == "27")
    page.clock.set_fixed_time("2026-12-28T00:00:10+08:00")
    page.clock.run_for(15 * 3600 * 1000)
    check("換到下一天", e.locator(".t").inner_text() == "28", e.locator(".t").all_inner_texts())


# ---------- 時長 ----------


@pytest.mark.parametrize(
    ("text", "unit", "want"),
    [
        ("90", "minute", 5400),
        ("90", "second", 90),
        ("1:30", "minute", 5400),
        ("1:30", "second", 90),
        ("1:30:15", "minute", 5415),
        ("1h30m", "minute", 5400),
        ("1h 30m", "minute", 5400),
        ("1 小時 30 分", "minute", 5400),
        ("1小時30", "minute", 5400),
        ("1.5h", "minute", 5400),
        ("一個半小時", "minute", 5400),
        ("兩小時半", "minute", 9000),
        ("半小時", "minute", 1800),
        ("十二小時", "minute", 43200),
        ("二十四小時", "minute", 86400),
        ("九十秒", "minute", 90),
        ("十分半", "minute", 630),
        ("二十", "minute", 1200),
        ("一小時二十五分", "minute", 5100),
        ("一百二十分鐘", "minute", 7200),
        ("二十十分", "minute", None),
        ("一二分", "minute", None),
        ("2十分", "minute", None),
        ("十幾分鐘", "minute", None),
        ("４５分鐘", "minute", 2700),
        ("2天", "minute", 172800),
        ("1:75", "minute", None),
        ("1 30", "minute", None),
        ("30m1h", "minute", None),
        ("很久", "minute", None),
        ("-5", "minute", None),
    ],
)  # fmt: skip
def test_duration_reads(dates, text, unit, want):
    page, _, _ = dates("<curio-duration></curio-duration>")
    got = page.evaluate("([t, u]) => Curio.duration.read(t, u)", [text, unit])
    check(text, got == want, got)


def test_duration_chinese_numbers(dates):
    page, e, value = dates("<curio-duration></curio-duration>")
    one = "一二三四五六七八九"
    say = lambda n: ("" if n < 20 else one[n // 10 - 1]) + ("十" if n > 9 else "") + (one[n % 10 - 1] if n % 10 else "")  # fmt: skip  # noqa: E731
    got = page.evaluate("L => L.map(t => Curio.duration.read(t))", [f"{say(n)}分鐘" for n in range(1, 100)])  # fmt: skip
    wrong = [(say(n), got[n - 1]) for n in range(1, 100) if got[n - 1] != n * 60]
    check("一到九十九", not wrong, wrong[:5])
    write(page, e, "二十十分")
    check("看不懂就說，不送出", "看不懂" in e.locator(".m").inner_text() and not value(), value())
    check("擋下送出", not e.evaluate("e => e.checkValidity()"))


def test_duration_box(dates):
    page, e, value = dates('<curio-duration value="1800" min="15m" max="8h"></curio-duration>')
    box = e.locator("#i")
    check("顯示好讀的字", box.input_value() == "30 分", box.input_value())
    box.click()
    page.keyboard.type("1:30")
    check("打字時就說看懂了什麼", e.locator(".m").inner_text() == "= 1 小時 30 分")
    page.keyboard.press("Tab")
    check("整理好，送總秒數", box.input_value() == "1 小時 30 分" and value() == 5400, value())
    check("事件帶兩種", page.evaluate("log.at(-1)") == {"value": 5400, "text": "1 小時 30 分"})
    box.press("ArrowUp")
    check("上下鍵五分鐘", value() == 5700, value())
    for text, say in (("5", "最短 15 分"), ("9h", "最長 8 小時"), ("很久", "看不懂")):
        write(page, e, text)
        check(text, say in e.locator(".m").inner_text() and not value() and box.input_value() == text)  # fmt: skip
        check("擋下送出", not e.evaluate("e => e.checkValidity()"))
    e.locator("[data-n='3600']").click()
    check("按常用的", value() == 3600 and e.evaluate("e => e.checkValidity()"), value())


AROUND = "(e, a) => { e.around = a; }"
LUNCH = {"at": "10:45", "title": "對稿", "before": ["站會", "10:30"], "after": ["午餐", "11:30"]}


def test_duration_says_if_it_fits(dates):
    """看得到前後是什麼事、排不排得下；放不下的長度不能按，按了說原因。"""
    page, e, value = dates('<curio-duration value="1800"></curio-duration>')
    e.evaluate(AROUND, LUNCH)
    fit = lambda: e.locator(".fit").inner_text()  # noqa: E731
    rows = e.locator(".ar li").all_inner_texts()
    check("前後與這一件", [" ".join(r.split()) for r in rows] == ["到 10:30 站會", "10:45–11:15 對稿", "11:30 開始 午餐"], rows)  # fmt: skip
    check("排得下", fit() == "排得下，後面還有 15 分", fit())
    high = e.bounding_box()["height"]
    hour = e.locator("[data-n='3600']")
    hour.click(force=True)
    check("放不下的不能按，說原因", value() == 1800 and "後面 11:30 有午餐，只有 45 分" in e.locator(".m").inner_text(), e.locator(".m").inner_text())  # fmt: skip
    write(page, e, "1h")
    check("自己打的只提醒", value() == 3600 and e.evaluate("e => e.checkValidity()"))
    check("說會碰到什麼", fit() == "超過 15 分，會碰到 11:30 的午餐", fit())
    check("事件帶超過多久", page.evaluate("log.at(-1).over") == 900, page.evaluate("log.at(-1)"))
    check("不只靠顏色", e.locator(".fit svg").count() == 1)
    write(page, e, "45")
    check("剛好", fit() == "剛好排得下" and e.bounding_box()["height"] == high, fit())


def test_duration_across_midnight_and_plain_room(dates):
    _, e, _ = dates('<curio-duration value="5400"></curio-duration>')
    e.evaluate(AROUND, {"at": "23:30", "after": ["早班", "6:00"]})
    rows = [" ".join(r.split()) for r in e.locator(".ar li").all_inner_texts()]
    check("跨到隔天", rows == ["23:30–隔天 1:00 這一件", "6:00 開始 早班"], rows)
    check("算到隔天早上", "還有 5 小時" in e.locator(".fit").inner_text(), e.locator(".fit").inner_text())  # fmt: skip
    e.evaluate("e => { e.around = null; }")
    check("拿掉就不顯示", not e.locator(".ar").is_visible() and not e.locator(".fit").is_visible())
    e.evaluate("e => e.setAttribute('room', '1h')")
    check("只給可用長度", "超過 30 分" in e.locator(".fit").inner_text(), e.locator(".fit").inner_text())  # fmt: skip


def test_duration_quick_keeps_to_the_limits(dates):
    """常用的長度超過上限時也不能按。"""
    _, e, value = dates('<curio-duration value="1800" min="20m" max="1h"></curio-duration>')
    off = e.locator(".q3 [aria-disabled=true]")
    check("超出範圍的", off.all_inner_texts() == ["15 分", "2 小時"], off.all_inner_texts())
    off.last.click(force=True)
    check("說最長多少", value() == 1800 and e.locator(".m").inner_text() == "最長 1 小時")


# ---------- 相對時間 ----------


@pytest.mark.parametrize("zone", ["Asia/Taipei", "America/New_York"])
@pytest.mark.parametrize(
    ("time", "text"),
    [
        ([2027, 0, 5, 14, 29, 30], "剛剛"),
        ([2027, 0, 5, 14, 27, 0], "3 分鐘前"),
        ([2027, 0, 5, 12, 20, 0], "2 小時前"),
        ([2027, 0, 5, 0, 0, 0], "14 小時前"),
        ([2027, 0, 4, 23, 59, 0], "昨天 23:59"),
        ([2027, 0, 3, 14, 20, 0], "前天 14:20"),
        ([2027, 0, 1, 9, 5, 0], "星期五 09:05"),
        ([2026, 11, 30, 9, 0, 0], "星期三 09:00"),
        ([2026, 11, 29, 9, 0, 0], "2026/12/29"),
        ([2027, 0, 5, 14, 33, 30], "3 分鐘後"),
        ([2027, 0, 6, 9, 0, 0], "明天 09:00"),
        ([2027, 1, 1, 9, 0, 0], "2/1"),
    ],
)  # fmt: skip
def test_ago_in_words(dates, zone, time, text):
    page, _, _ = dates("<curio-ago></curio-ago>", zone)
    got = page.evaluate("t => Curio.ago.say(+new Date(...t), { now: +new Date(2027, 0, 5, 14, 30, 0) })[0]", time)  # fmt: skip
    check(text, got == text, got)


def test_ago_after_clocks_change(dates):
    page, _, _ = dates("<curio-ago></curio-ago>", "America/New_York")
    ask = "([a, b]) => Curio.ago.say(+new Date(...a), { now: +new Date(...b) })[0]"
    check("少一小時那天的昨天", page.evaluate(ask, [[2027, 2, 13, 23, 30], [2027, 2, 14, 23, 0]]) == "昨天 23:30")  # fmt: skip
    check("多一小時那天的今天", page.evaluate(ask, [[2027, 10, 7, 0, 30], [2027, 10, 7, 23, 0]]) == "23 小時前")  # fmt: skip
    check("給了時區就照那裡的日子", page.evaluate("Curio.ago.say(Date.UTC(2027, 0, 5, 15, 30), { now: Date.UTC(2027, 0, 5, 17, 0), zone: 'Asia/Taipei' })[0]") == "昨天 23:30")  # fmt: skip


def test_ago_from_an_offset(dates):
    _, e, _ = dates('<curio-ago time="-2h"></curio-ago>')
    check("從放進頁面算起", e.locator("time").inner_text() == "2 小時前", e.locator("time").inner_text())  # fmt: skip
    e.evaluate("e => e.setAttribute('time', '亂寫')")
    check("看不懂就說", e.locator("time").inner_text() == "時間不明")


def test_ago_updates_itself(open_page, site):
    page = open_page(viewport={"width": 700, "height": 500}, timezone_id="Asia/Taipei")
    page.clock.install(time=NOW)
    files = ("effects/core.js", "components/ui.js", *files_of("ago"))
    body = "<!doctype html><meta charset=utf-8><p>存好了，<curio-ago></curio-ago></p>"
    body += "".join(f"<script src={f}></script>" for f in files)
    page.route("**/_ago.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_ago.html")
    page.evaluate("document.querySelector('curio-ago').setAttribute('time', Date.now())")
    now = page.locator("curio-ago button")
    check("剛剛", now.inner_text() == "剛剛", now.inner_text())
    page.clock.run_for(61_000)
    check("一分鐘就換", now.inner_text() == "1 分鐘前", now.inner_text())
    page.clock.run_for(4 * 60_000)
    check("一直跟著走", now.inner_text() == "5 分鐘前", now.inner_text())
    page.evaluate("for (let i = 0; i < 200; i++) document.body.append(document.createElement('curio-ago'))")  # fmt: skip
    check("兩百個還是同一個計時器", page.evaluate("Curio.beats.size") == 201)
    page.evaluate("document.querySelectorAll('curio-ago:not(p *)').forEach(e => e.remove())")
    now.click()
    page.clock.run_for(100)
    tip = page.locator("curio-ago #t")
    check("點一下看完整時間", "星期" in tip.inner_text() and tip.is_visible(), tip.inner_text())
    page.keyboard.press("Escape")
    check("Esc 收起來", not tip.is_visible())
    page.mouse.move(600, 400)
    now.hover()
    page.clock.run_for(400)
    check("滑過也看得到", tip.is_visible())
    page.mouse.move(600, 400)
    check("移走就收", lambda: not tip.is_visible())


# ---------- 口語的時間 ----------


@pytest.mark.parametrize(
    ("text", "want"),
    [
        ("晚上12點", [0, 0, 0]),
        ("晚上12點半", [0, 30, 0]),
        ("晚上10點", [22, 0, 0]),
        ("晚上6:30", [18, 30, 0]),
        ("中午12點", [12, 0, 0]),
        ("中午1點", [13, 0, 0]),
        ("中午11點半", [11, 30, 0]),
        ("凌晨12點", [0, 0, 0]),
        ("凌晨1點", [1, 0, 0]),
        ("早上9點", [9, 0, 0]),
        ("下午2:30", [14, 30, 0]),
        ("下午12:10", [12, 10, 0]),
        ("12:10am", [0, 10, 0]),
        ("晚上1點", None),
        ("晚上3點半", None),
        ("中午5點", None),
        ("上午13點", None),
    ],
)
def test_time_of_day_words(dates, text, want):
    page, _, _ = dates("<curio-timepicker></curio-timepicker>")
    got = page.evaluate("t => Curio.dates.time(t)", text)
    check(text, got == want, got)


def test_unclear_time_asks_instead_of_guessing(dates):
    _, e, _ = dates('<curio-timepicker value="09:00"></curio-timepicker>')
    raw = e.locator(".raw")
    raw.fill("晚上1點")
    raw.press("Enter")
    said = e.locator(".st").inner_text()
    check("兩種都寫出來", "凌晨" in said and "13:00" in said, said)
    check("值沒有動，擋下送出", e.get_attribute("value") == "09:00" and not e.evaluate("e => e.checkValidity()"))  # fmt: skip


def test_midnight_says_which_day(dates):
    page, e, value = dates('<curio-datetime zone="Asia/Taipei"></curio-datetime>')
    write(page, e, "2027/1/5 晚上12點")
    check("晚上 12 點是隔天 0 點", value()["time"] == "2027-01-06T00:00:00+08:00", value())
    said = e.locator("small.m").inner_text()
    check("寫出是哪一天", "1 月 6 日" in said and "00:00" in said, said)
    write(page, e, "2027/1/5 晚上1點")
    said = e.locator("small.m").inner_text()
    check("說不準的先問", "凌晨" in said and value() is None, (said, value()))
    write(page, e, "2027/1/5 中午1點")
    check("中午一點", value()["time"] == "2027-01-05T13:00:00+08:00", value())


def test_hours_midnight_belongs_to_the_next_day(dates):
    page, e, value = dates("<curio-hours value='Mo-Fr 18:00-22:00; Sa-Su off'></curio-hours>")
    e.locator("[data-k=mon] .d").click()
    box = e.locator("[data-k=mon] [data-t]")
    box.nth(1).fill("晚上12點")
    page.keyboard.press("Tab")
    check("關門時間寫到當天結尾", "Mo 18:00-24:00" in value(), value())
    box.nth(0).fill("晚上12點")
    page.keyboard.press("Tab")
    said = e.locator("[data-k=mon] .w").inner_text()
    check("開門時間要填在隔天", "隔天" in said and value() is None, (said, value()))
    box.nth(0).fill("晚上1點")
    page.keyboard.press("Tab")
    said = e.locator("[data-k=mon] .w").inner_text()
    check("說不準的先問", "凌晨" in said, said)


def test_duration_room_changes_while_typing(dates):
    """可用的時間變了只換說明，打好的時長留著。"""
    _, e, value = dates('<curio-duration value="1800" room="45m"></curio-duration>')
    box = e.locator("input")
    box.fill("42")
    box.press("Enter")
    e.evaluate("e => e.setAttribute('room', '35m')")
    check("留著 42 分", str(value()) == "2520" and box.input_value() == "42 分", (value(), box.input_value()))  # fmt: skip
    check(
        "說超過多少", "超過 7 分" in e.locator(".fit").inner_text(), e.locator(".fit").inner_text()
    )
    box.fill("1h1")
    e.evaluate("e => e.setAttribute('room', '30m')")
    check("還沒按 Enter 的也留著", box.input_value() == "1h1", box.input_value())
