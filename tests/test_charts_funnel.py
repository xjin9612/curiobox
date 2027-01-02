"""轉換漏斗幾何與驗收測試：高度比例、直線斜面、掉最多標記、寬窄佈局、特殊值與換資料。"""

import pytest
from support import check


@pytest.fixture
def make_funnel(page, site):
    def open_(attrs="", width=560, height=None):
        h_style = f"height:{height}px;" if height else ""
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            "<style>body{margin:24px;background:#0d1017;color:#f3f7fd}</style>"
            '<script src="effects/core.js"></script>'
            '<script src="components/ui.js"></script>'
            '<script src="components/funnel.js"></script>'
            f'<div id="box" style="width:{width}px;{h_style}"><curio-funnel {attrs}></curio-funnel></div>'
        )
        page.route("**/_funnel.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_funnel.html")
        return page.locator("curio-funnel")

    return open_


def test_funnel_heights_straight_chutes_and_worst_drop(make_funnel):
    host = make_funnel('label="購買流程" unit="人"', width=600)
    host.evaluate(
        "e => { e.data = [['造訪', 1000], ['加購', 800], ['結帳', 200], ['付款', 180]]; }"
    )
    pillars = host.locator(".pillar")
    check("四個步驟", lambda: pillars.count() == 4)
    hs = [float(pillars.nth(i).get_attribute("data-h")) for i in range(4)]
    check(
        "高度比例等於佔第一步比例",
        abs(hs[1] / hs[0] - 0.8) < 0.02 and abs(hs[2] / hs[0] - 0.2) < 0.02,
        hs,
    )
    check("使用直線多邊形斜面連接", host.locator("polygon.chute").count() == 3)
    check("不使用平滑曲線", host.locator("svg.ch path").count() == 0)
    check(
        "掉最多那段有標記",
        "結帳" in host.locator(".readout").inner_text()
        and host.locator(".lbl-w").count() == 1
        and "掉最多" in pillars.nth(2).text_content(),
    )


def test_funnel_step_higher_than_previous(make_funnel):
    host = make_funnel(width=600)
    host.evaluate("e => { e.data = [['首步', 50], ['反彈', 100], ['結束', 40]]; }")
    hs = [float(host.locator(".pillar").nth(i).get_attribute("data-h")) for i in range(3)]
    check("後一步較大照實畫更高", hs[1] > hs[0] and abs(hs[0] / hs[1] - 0.5) < 0.02, hs)


def test_funnel_narrow_layout_keyboard_and_select(page, make_funnel):
    host = make_funnel(width=280)
    host.evaluate(
        "e => { window.picked = []; e.addEventListener('select', v => picked.push(v.detail.name)); }"
    )
    check(
        "窄容器切換直排",
        lambda: host.locator(".vlist").is_visible() and host.locator(".board").is_hidden(),
    )
    rows = host.locator(".vrow")
    check("寬度比例正確", abs(float(rows.nth(1).get_attribute("data-ratio")) - 8960 / 12480) < 0.01)
    rows.nth(0).focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    check("方向鍵與 Enter 送出 select", lambda: host.evaluate("() => picked") == ["加入購物車"])


@pytest.mark.parametrize("n", [1, 7, 30])
def test_funnel_counts_and_widths(make_funnel, n):
    data = [[f"步{i + 1}", max(1, (n - i) * 10)] for i in range(n)]
    for w in (280, 480, 960):
        host = make_funnel(width=w)
        host.evaluate("(e, d) => { e.data = d; }", data)
        check(
            f"{n} 筆寬度 {w} 無橫向溢出",
            not host.evaluate(
                "e => e.shadowRoot.querySelector('.wrap').scrollWidth > e.clientWidth + 1"
            ),
        )


def test_funnel_edge_cases_xss_swap_and_fill(make_funnel):
    host = make_funnel(width=520)
    # 空狀態與全 0／null 不回退示範
    for bad in ([], [["甲", 0], ["乙", 0]], [["甲", None], ["乙", None]]):
        host.evaluate("(e, d) => { e.data = d; }", bad)
        check("顯示空狀態", lambda: host.locator(".empty").is_visible())
    # 負數、null、極大極小數不出現 NaN 且無負高度
    host.evaluate(
        "(e, d) => { e.data = d; }",
        [["大數", 12345678], ["缺值", None], ["負數", -500], ["小數", 0.0012]],
    )
    check(
        "無 NaN 與負高度",
        all(float(host.locator(".pillar").nth(i).get_attribute("data-h")) >= 0 for i in range(4)),
    )
    check("不含 NaN 文字", "NaN" not in host.locator(".wrap").inner_text())
    # 換資料兩次不留舊節點＋XSS 跳脫
    host.evaluate("e => { e.data = [['<b id=xss>危</b>', 100], ['乙', 50]]; }")
    check("第一次換資料剩 2 步", lambda: host.locator(".pillar").count() == 2)
    check("XSS 已跳脫", host.locator("#xss").count() == 0)
    host.evaluate("e => { e.data = [['A', 90], ['B', 60], ['C', 30]]; }")
    check("第二次換資料為 3 步", lambda: host.locator(".pillar").count() == 3)
    # fill 撐滿高度
    hf = make_funnel("fill", width=520, height=340)
    check("fill 撐滿高度", abs(hf.bounding_box()["height"] - 340) < 2)


def test_funnel_marks_the_step_that_loses_most_people(make_funnel):
    """最後 1 人變 0 人是 −100%，但真正該修的是 180 掉到 20 那一步。"""
    host = make_funnel()
    host.evaluate(
        "e => { e.data = [['一', 100], ['二', 180], ['三', 20], ['四', 5], ['五', 5], ['六', 1], ['七', 0]]; }"
    )
    check("標在第三步", lambda: host.evaluate("e => e.steps.findIndex(s => s.isWorst)") == 2)


def test_funnel_writes_numbers_one_way(make_funnel):
    host = make_funnel()
    host.evaluate(
        "e => { e.setAttribute('unit', '筆'); e.data = [['造訪', 12797], ['加購', 8034], ['付款', 2980]]; }"
    )
    text = host.evaluate(
        "e => e.shadowRoot.querySelector('.wrap').innerText + [...e.shadowRoot.querySelectorAll('.lbl-v')].map(t => t.textContent)"
    )
    check("不會一半縮寫一半完整", ("萬" in text) != ("12,797" in text), text)
    check("數字和單位之間空一格", "筆" in text and not __import__("re").search(r"\d筆", text), text)
