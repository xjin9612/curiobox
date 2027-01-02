"""密集後台範例：一個畫面看得完、線只有一條、左緣對齊、處理完一件數字跟著變。"""

import re

import pytest


@pytest.fixture
def desk(page, site):
    page.set_viewport_size({"width": 1440, "height": 1024})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"{site}/examples/admin.html")
    page.locator("#stations").locator("tbody tr").first.wait_for()
    yield page
    assert errors == []


BOX = "e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"


def test_one_screen(desk):
    size = desk.locator("#nav").evaluate(
        "e => { const p = e.shadowRoot.querySelector('.p'); return [p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth]; }"
    )
    assert size == [0, 0]
    assert desk.locator("#tips li").last.evaluate(BOX)[3] <= 1024


def test_left_edges_line_up(desk):
    x = [
        desk.locator(s).evaluate(BOX)[0]
        for s in (
            "h1",
            "#rides .v",
            ".chart h2",
            "#hours",
            ".list h2",
            "#stations input[type=search]",
            "#stations tbody input >> nth=0",
        )
    ]
    assert max(x) - min(x) == 0, x


def test_single_line_between_blocks(desk):
    b = {
        k: desk.locator(s).evaluate(BOX)
        for k, s in {
            "top": "header.top",
            "nums": ".nums",
            "chart": ".chart",
            "list": ".list",
            "side": ".side",
        }.items()
    }
    gaps = [
        b["nums"][1] - b["top"][3],
        b["chart"][1] - b["nums"][3],
        b["list"][1] - b["chart"][3],
        b["side"][0] - b["nums"][2],
        b["side"][1] - b["top"][3],
    ]
    assert gaps == pytest.approx([1] * 5, abs=0.1)
    assert (
        desk.locator(
            ".main > header, .main > section, .main > div, .side > section, .nums > curio-kpi"
        ).evaluate_all(
            "L => L.filter(e => parseFloat(getComputedStyle(e).borderTopWidth) || parseFloat(getComputedStyle(e).borderLeftWidth)).length"
        )
        == 0
    )


def test_rows_are_40(desk):
    assert set(
        desk.locator("#stations tbody tr").evaluate_all("L => L.map(e => e.offsetHeight)")
    ) == {40}


@pytest.mark.parametrize("width", [320, 390, 768, 1000, 1001, 1280])
def test_no_sideways_scroll(desk, width):
    desk.set_viewport_size({"width": width, "height": 900})
    desk.reload()
    desk.locator("#stations").locator("tbody tr").first.wait_for()
    over = desk.locator("#nav").evaluate(
        "e => { const p = e.shadowRoot.querySelector('.p'); return Math.max(p.scrollWidth - p.clientWidth, document.documentElement.scrollWidth - innerWidth); }"
    )
    assert over <= 0
    if width <= 1000:
        assert desk.locator(".side").evaluate(BOX)[3] <= desk.locator(".list").evaluate(BOX)[1]


def test_cards_on_a_phone(desk):
    """手機上每一列是一張卡：勾選框和文字都離卡片邊緣至少 10px。"""
    desk.set_viewport_size({"width": 320, "height": 900})
    desk.reload()
    desk.locator("#stations").locator("tbody tr").first.wait_for()
    room = desk.locator(
        "#stations tbody tr"
    ).evaluate_all("""L => L.map(tr => { const r = tr.getBoundingClientRect(), k = tr.querySelector('input').getBoundingClientRect(), t = document.createRange();
      const right = Math.max(...[...tr.cells].slice(1).map(c => { t.selectNodeContents(c); return t.getBoundingClientRect().right; })); return Math.min(k.left - r.left, r.right - right); })""")
    assert min(room) >= 10, room


def test_handling_one_thing_updates_the_numbers(desk):
    bikes = desk.locator("#bikes")
    assert bikes.get_attribute("value") == "136"
    desk.get_by_role("button", name="調 8 台過去").click()
    desk.wait_for_function("document.querySelector('#bikes').getAttribute('value') === '144'")
    assert (
        desk.locator("#stations tbody tr", has_text="市集廣場").locator("td.num").first.inner_text()
        == "8"
    )
    assert desk.locator("#nav [data-v=待處理] em").inner_text() == "3"


def test_totals_follow_the_filter(desk):
    desk.locator("#area").get_by_role("radio", name="西岸").click()
    rows = desk.locator("#stations tbody tr").evaluate_all(
        "L => L.map(e => [...e.querySelectorAll('td.num')].map(c => +c.textContent.replace(/\\D/g, '')))"
    )
    assert len(rows) == 6
    assert desk.locator("#bikes").get_attribute("value") == str(sum(r[0] for r in rows))
    assert desk.locator("#rides").get_attribute("value") == str(sum(r[2] for r in rows))
    # 比率由總數相除，跟自己重算的一樣
    want = desk.evaluate(
        "(() => { const L = STOPS.filter(s => s.area === '西岸'), n = f => L.reduce((t, s) => t + s[f], 0); return ((1 - n('late') / n('back')) * 100).toFixed(1); })()"
    )
    assert float(desk.locator("#ontime").get_attribute("value")) == float(want)
    # 篩選在側欄的內容區裡，它的 change 會往上傳，不能被當成換選單
    assert desk.locator("h1").inner_text() == "調度中心"
    assert desk.locator(".nums, .chart, .list, .side").evaluate_all(
        "L => L.every(e => e.checkVisibility())"
    )


def test_header_keeps_its_height_after_sending(desk):
    for width in (1440, 768, 320):
        desk.set_viewport_size({"width": width, "height": 900})
        desk.locator("#nav").evaluate(
            "e => Promise.all(e.shadowRoot.getAnimations().map(a => a.finished))"
        )
        was = desk.locator("header.top").evaluate("e => e.offsetHeight")
        desk.locator("#send").click()
        assert re.match("已派車：", desk.locator("#when").inner_text())
        assert desk.locator("header.top").evaluate("e => e.offsetHeight") == was


def test_menu_shows_one_block(desk):
    for name, block in (("站點", ".list"), ("騎乘", ".chart"), ("待處理", ".side")):
        desk.locator(f"#nav [data-v={name}]").click()
        assert desk.locator("h1").inner_text() == name
        assert (
            desk.locator(".nums, .chart, .list, .side").evaluate_all(
                "L => L.filter(e => e.checkVisibility()).length"
            )
            == 1
        )
        assert desk.locator(block).is_visible()


DARK = "document.documentElement.classList.contains('dark')"


@pytest.mark.parametrize("scheme", ["light", "dark"])
def test_first_visit_follows_the_system(page, site, scheme):
    page.emulate_media(color_scheme=scheme)
    page.goto(f"{site}/examples/admin.html")
    page.locator("#stations").locator("tbody tr").first.wait_for()
    assert page.evaluate(DARK) == (scheme == "dark")
    # 還沒自己選過，系統換了就跟著換，按鈕的說明也要對
    other = "light" if scheme == "dark" else "dark"
    page.emulate_media(color_scheme=other)
    page.wait_for_function(f"{DARK} === {str(other == 'dark').lower()}")
    assert page.locator("#sun").get_attribute("aria-label") == (
        "換成淺色" if other == "dark" else "換成深色"
    )
    # 自己按過就記住，重新整理、系統再換都不變
    page.locator("#sun").click()
    page.wait_for_function(f"{DARK} === {str(scheme == 'dark').lower()}")
    page.reload()
    page.locator("#stations").locator("tbody tr").first.wait_for()
    assert page.evaluate(DARK) == (scheme == "dark")
    page.emulate_media(color_scheme=scheme)
    page.emulate_media(color_scheme=other)
    assert page.evaluate(DARK) == (scheme == "dark")
