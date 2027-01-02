"""弧形量表幾何與驗收測試：角度、弧長、圓頭扣半線寬、彈簧超調、空狀態與三種寬度。"""

import pytest
from support import check


@pytest.fixture
def make_gauge(page, site):
    def open_(attrs="", width=340, height=None):
        h_style = f"height:{height}px;" if height else ""
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            "<style>body{margin:24px;background:#0d1017;color:#f3f7fd}</style>"
            '<script src="effects/core.js"></script>'
            '<script src="components/ui.js"></script>'
            '<script src="components/gauge.js"></script>'
            f'<div id="box" style="width:{width}px;{h_style}"><curio-gauge {attrs}></curio-gauge></div>'
        )
        page.route("**/_gauge.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_gauge.html")
        return page.locator("curio-gauge")

    return open_


def test_gauge_arc_geometry_and_zero_no_dot(make_gauge):
    host = make_gauge('kind="arc" value="0" min="0" max="100" unit="%"')
    arc = host.locator(".val-arc")
    check("0 時無殘留圓頭點", lambda: arc.get_attribute("d") == "")
    check("0 時透明度為 0", lambda: arc.evaluate("e => getComputedStyle(e).opacity") == "0")
    host.evaluate("e => e.setAttribute('value', '50')")
    check("50% 掃角為 135 度", lambda: abs(float(arc.get_attribute("data-sweep")) - 135) < 1)
    host.evaluate("e => e.setAttribute('value', '140')")
    check("超上限停在端點", lambda: abs(float(arc.get_attribute("data-ratio")) - 1.0) < 0.01)
    check("超上限數字照實顯示", lambda: host.locator(".nv").inner_text() == "140")
    host.evaluate("e => e.setAttribute('value', '-25')")
    check("低於下限停在 0", lambda: float(arc.get_attribute("data-ratio")) == 0.0)
    check("低於下限數字照實顯示", lambda: host.locator(".nv").inner_text() == "−25")


def test_gauge_ticks_and_needle_angles(make_gauge):
    host = make_gauge('kind="ticks" value="50" min="0" max="100"')
    check(
        "刻度亮燈比例正確",
        lambda: int(host.locator("svg.dial").get_attribute("data-active-ticks")) == 21,
    )
    host.evaluate("e => e.setAttribute('kind', 'needle')")
    host.evaluate("e => e.setAttribute('value', '0')")
    ng = host.locator(".needle-g")
    check("指針 0 在 -135 度", lambda: abs(float(ng.get_attribute("data-angle")) - (-135)) < 1)
    host.evaluate("e => e.setAttribute('value', '50')")
    check("指針 50 在 0 度", lambda: abs(float(ng.get_attribute("data-angle"))) < 1)
    host.evaluate("e => e.setAttribute('value', '100')")
    check("指針 100 在 +135 度", lambda: abs(float(ng.get_attribute("data-angle")) - 135) < 1)


def test_gauge_needle_spring_overshoot_under_4pct(page, make_gauge):
    host = make_gauge('kind="needle" value="0" min="0" max="100"')
    page.wait_for_timeout(120)
    peak = host.evaluate("""() => new Promise(resolve => {
      const host = document.querySelector('curio-gauge');
      let maxRatio = 0;
      const start = performance.now();
      host.setAttribute('value', '100');
      const watch = () => {
        const ng = host.shadowRoot.querySelector('.needle-g');
        const r = Number(ng?.getAttribute('data-ratio') || 0);
        if (r > maxRatio) maxRatio = r;
        if (performance.now() - start < 900) requestAnimationFrame(watch);
        else resolve(maxRatio);
      };
      requestAnimationFrame(watch);
    })""")
    check("彈簧超調不超過 4%", peak <= 1.04, peak)


def test_gauge_aria_keyboard_and_data_swap(page, make_gauge):
    host = make_gauge('kind="arc" value="72" label="CPU 負載" unit="%"')
    host.evaluate("e => { e.data = [[0, 60, 'ok'], [60, 85, 'warn'], [85, 100, 'bad']]; }")
    meter = host.locator("[role=meter]")
    check("role=meter 數值正確", meter.get_attribute("aria-valuenow") == "72")
    check("摘要含注意", lambda: "注意" in meter.get_attribute("aria-valuetext"))
    btns = host.locator(".zbtn")
    btns.nth(0).focus()
    page.keyboard.press("ArrowRight")
    check("方向鍵移到第二區間並同步讀數", lambda: "60" in host.locator(".nv").inner_text())
    # 換資料兩次不留舊節點
    host.evaluate("e => { e.data = [[0, 40, 'ok'], [40, 100, 'bad']]; }")
    check("第一次換資料剩 2 段", lambda: host.locator(".zbtn").count() == 2)
    host.evaluate("e => { e.data = [[0, 50, 'ok'], [50, 80, 'warn'], [80, 100, 'bad']]; }")
    check("第二次換資料為 3 段", lambda: host.locator(".zbtn").count() == 3)


def test_gauge_empty_special_numbers_and_widths(make_gauge):
    host = make_gauge("")
    host.evaluate("e => { e.data = []; }")
    check("空陣列顯示空狀態", lambda: host.locator(".empty").is_visible())
    check("不顯示示範數字 68", lambda: host.locator(".stage").is_hidden())
    host.evaluate("e => { e.data = null; }")
    check("null 顯示空狀態", lambda: host.locator(".empty").is_visible())
    # 極大數與極小數不截斷、不出現 NaN
    host.evaluate(
        "e => { e.data = [[0, 20000000, 'ok']]; e.setAttribute('max', '20000000'); e.setAttribute('value', '12345678'); }"
    )
    check("大數完整呈現", lambda: "NaN" not in host.locator(".nv").inner_text())
    check(
        "大數 aria 保留完整值",
        "12,345,678" in host.locator("[role=meter]").get_attribute("aria-valuetext"),
    )
    host.evaluate(
        "e => { e.data = [[0, 0.01, 'ok']]; e.setAttribute('max', '0.01'); e.setAttribute('value', '0.0012'); }"
    )
    check("極小數不歸零", lambda: host.locator(".nv").inner_text() == "0.0012")
    # 三種寬度無橫向捲動
    for w in (280, 480, 960):
        h = make_gauge('kind="needle" value="64" unit="%"', width=w)
        check(
            f"寬度 {w} 無橫向溢出",
            not h.evaluate(
                "e => e.shadowRoot.querySelector('.wrap').scrollWidth > e.clientWidth + 1"
            ),
        )
    # fill 屬性撐滿外層高度
    hf = make_gauge('kind="arc" value="64" fill', width=360, height=380)
    check("fill 撐滿高度", abs(hf.bounding_box()["height"] - 380) < 2)
