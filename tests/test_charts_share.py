"""佔比圖幾何與驗收測試：四捨五入加總 100%、bar 間隙與寬度、ring 扇區與中央讀數、「其他」展開收回。"""

import pytest
from support import check


@pytest.fixture
def make_share(page, site):
    def open_(attrs="", width=420, height=None):
        h_style = f"height:{height}px;" if height else ""
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            "<style>body{margin:24px;background:#0d1017;color:#f3f7fd}</style>"
            '<script src="effects/core.js"></script>'
            '<script src="components/ui.js"></script>'
            '<script src="components/share.js"></script>'
            f'<div id="box" style="width:{width}px;{h_style}"><curio-share {attrs}></curio-share></div>'
        )
        page.route("**/_share.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_share.html")
        return page.locator("curio-share")

    return open_


@pytest.mark.parametrize(
    "rows",
    [
        [["甲", 1], ["乙", 1], ["丙", 1]],
        [["搜尋", 44.2], ["直接", 24.8], ["社群", 16.5], ["推薦", 9.1], ["電子報", 5.4]],
        [["A", 123], ["B", 45], ["C", 19], ["D", 7], ["E", 3], ["F", 2], ["G", 1]],
    ],
)
def test_share_percentages_sum_to_100(make_share, rows):
    host = make_share('kind="bar"')
    host.evaluate("(e, d) => { e.data = d; }", rows)
    pcts = [
        int(host.locator(".seg").nth(i).get_attribute("data-pct"))
        for i in range(host.locator(".seg").count())
    ]
    check("加總剛好 100", sum(pcts) == 100, pcts)


def test_share_bar_widths_and_2px_gap(make_share):
    host = make_share('kind="bar"', width=480)
    host.evaluate("e => { e.data = [['甲', 60], ['乙', 30], ['丙', 10]]; }")
    segs = host.locator(".seg")
    boxes = [segs.nth(i).bounding_box() for i in range(3)]
    check(
        "相鄰間隙為 2px",
        abs((boxes[1]["x"] - (boxes[0]["x"] + boxes[0]["width"])) - 2) < 0.8,
        boxes,
    )
    check("寬度比例接近 6:3:1", abs(boxes[0]["width"] / boxes[1]["width"] - 2.0) < 0.15, boxes)


def test_share_ring_sweep_and_center_sync(page, make_share):
    host = make_share('kind="ring" label="裝置佔比" unit="%"', width=480)
    host.evaluate("e => { e.data = [['桌機', 50], ['手機', 35], ['平板', 15]]; }")
    arcs = host.locator(".arc-seg")
    check("三段扇區角度正確", abs(float(arcs.nth(0).get_attribute("data-sweep")) - 180) < 1)
    check("預設中央顯示總數", "100" in host.locator(".rc-num").inner_text())
    arcs.nth(0).focus()
    page.keyboard.press("ArrowRight")
    check(
        "方向鍵切換中央讀數",
        lambda: (
            host.locator(".rc-lbl").inner_text() == "手機"
            and host.locator(".rc-num").inner_text() == "35%"
        ),
    )


def test_share_other_group_expand_and_collapse(make_share):
    host = make_share('kind="bar"')
    data = [[f"來源{i + 1}", 100 - i * 10] for i in range(8)]
    host.evaluate("(e, d) => { e.data = d; }", data)
    check("超過 6 項合併成 6 段", lambda: host.locator(".seg").count() == 6)
    other = host.locator("[data-other=true]").first
    other.click()
    check("展開「其他」明細", lambda: host.locator(".other-box").is_visible())
    check("明細含 3 項", host.locator(".other-row").count() == 3)
    host.locator(".other-close").click()
    check("收回明細", lambda: host.locator(".other-box").is_hidden())


def test_share_edge_cases_xss_swap_and_widths(make_share):
    host = make_share('kind="bar"', width=480)
    for bad in ([], [["甲", 0], ["乙", 0]], [["甲", None], ["乙", -3]]):
        host.evaluate("(e, d) => { e.data = d; }", bad)
        check("空或全無效顯示空狀態", lambda: host.locator(".empty").is_visible())
    host.evaluate("e => { e.data = [['<b id=xss>危</b>', 12345678], ['極小', 0.0012]]; }")
    check("XSS 跳脫", host.locator("#xss").count() == 0)
    check("大數無 NaN", "NaN" not in host.locator(".total").inner_text())
    host.evaluate("e => { e.data = [['單一項目', 42]]; }")
    check(
        "單筆 100%",
        lambda: (
            host.locator(".seg").count() == 1
            and host.locator(".seg").first.get_attribute("data-pct") == "100"
        ),
    )
    for w in (280, 480, 960):
        for k in ("bar", "ring"):
            h = make_share(f'kind="{k}"', width=w)
            check(
                f"{k} 寬度 {w} 無橫向溢出",
                not h.evaluate(
                    "e => e.shadowRoot.querySelector('.wrap').scrollWidth > e.clientWidth + 1"
                ),
            )
    hf = make_share('kind="ring" fill', width=360, height=340)
    check("fill 撐滿高度", abs(hf.bounding_box()["height"] - 340) < 2)
