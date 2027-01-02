"""生活與影音：選座位、控制面板、環形起訖、表情回應、身分驗證、裝置狀態、票卡夾、手機引導，以及輪播、滑動確認、旋鈕、日曆、影音、簽名、側欄、頂欄的新用法。"""

import pytest
from support import check
from test_ai import listen
from test_data import blank as blank
from test_details import put  # noqa: F401


def drag(page, a, b, steps=8):
    page.mouse.move(*a)
    page.mouse.down()
    page.mouse.move(*b, steps=steps)
    page.mouse.up()


def middle(box):
    r = box.bounding_box()
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2


# ---------- 選座位 ----------

ROWS = ["aaaa_aaxa", "axxa_aaaa", "aaaa_xxxx"]


def seats(put, count=3, rows=ROWS):  # noqa: F811
    page = put(f"<curio-seats count={count} price=100></curio-seats>")
    q = page.locator("curio-seats")
    q.evaluate("(e, r) => { e.items = r; }", rows)
    return page, q, lambda: q.evaluate("e => e.value")


def test_seats_picks_neighbours(put):  # noqa: F811
    page, q, value = seats(put)
    seen = listen(page, "curio-seats", "change")
    page.mouse.click(*middle(q.locator("#s0-1")))
    check("同一排相連三個", value() in (["A1", "A2", "A3"], ["A2", "A3", "A4"]), value())
    check("事件帶總價", seen()[-1][1]["total"] == 300)
    page.mouse.click(*middle(q.locator("#s1-7")))
    check("走道另一邊也相連", all(int(v[1:]) >= 5 and v[0] == "B" for v in value()), value())


def test_seats_moves_when_it_does_not_fit(put):  # noqa: F811
    page, q, value = seats(put)
    page.mouse.click(*middle(q.locator("#s1-0")))
    check("換到最近一排", {v[0] for v in value()} in ({"A"}, {"C"}), value())
    check("說明換了哪裡", "沒有 3 個相連的，換到" in q.locator(".f p").inner_text())
    page, q, value = seats(put, 3, ["axaxa", "xaxax"])
    page.mouse.click(*middle(q.locator("#s0-0")))
    check(
        "完全沒有相連的就選最近幾個",
        len(value()) == 3 and "先選最近的" in q.locator(".f p").inner_text(),
    )


def test_seats_count_keeps_the_place(put):  # noqa: F811
    page, q, value = seats(put, 2)
    page.mouse.click(*middle(q.locator("#s0-2")))
    first = value()
    q.locator("[aria-label='多一張']").click()
    check("加一張還在附近", len(value()) == 3 and "A3" in value(), (first, value()))
    q.locator("[aria-label='少一張']").click()
    q.locator("[aria-label='少一張']").click()
    check("減到一張就是點的那格", value() == ["A3"], value())
    page.mouse.click(*middle(q.locator("#s0-2")))
    check("再點一次取消", value() is None)
    check("沒選就不能看銀幕", q.locator(".look").is_disabled())


def test_seats_sold_and_keyboard(put):  # noqa: F811
    page, q, value = seats(put, 1, ["axa"])
    q.locator(".m").focus()
    page.keyboard.press("Home")
    page.keyboard.press("Tab")
    page.keyboard.press("Shift+Tab")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    check("方向鍵走得到、Enter 選", value() == ["A3"], value())
    page.keyboard.press("ArrowLeft")
    page.keyboard.press("Enter")
    check("已售的不能選", value() == ["A3"], value())


def test_seats_view(put):  # noqa: F811
    page, q, value = seats(put, 1, ["aaaaaaaaa"] * 6)
    cap = q.locator(".cap")
    tall = lambda: q.evaluate("e => e.offsetHeight")  # noqa: E731
    page.mouse.click(*middle(q.locator("#s5-4")))
    was = tall()
    q.locator(".look").click()
    check("正中間正對銀幕", lambda: "正對銀幕" in cap.inner_text(), cap.inner_text)
    check("原地切換，高度不變", tall() == was, (was, tall()))
    check("座位圖按不到", q.locator(".map").evaluate("e => e.inert"))
    for _ in range(4):
        q.locator("[data-w=left]").click()
    check("往左四個位子", value() == ["F1"], value())
    check("最左邊的銀幕在右邊", "偏右" in cap.inner_text(), cap.inner_text())
    left = q.locator("[data-w=left]")
    check("到底了會說", left.get_attribute("aria-label") == "左邊沒有位子了")
    left.click(force=True)
    check("按了不動", value() == ["F1"], value())
    q.locator("[data-w=front]").click()
    check("往前一排", value() == ["E1"], value())
    page.keyboard.press("ArrowRight")
    check("方向鍵也可以", value() == ["E2"], value())
    q.locator(".look").click()
    check("回到座位圖，選的還在", lambda: q.locator("#s4-1.on").is_visible())


@pytest.mark.parametrize("width", [300, 620])
@pytest.mark.parametrize("seat", ["A1", "A18", "D5", "H20", "H10"])
def test_seats_whole_screen_is_visible(blank, seat, width):
    """不管坐哪裡，銀幕的四個角都在畫面裡，也不會翻過來。"""
    page, _ = blank(
        "seats", f"<div style='width:{width}px'><curio-seats count=1></curio-seats></div>"
    )
    q = page.locator("curio-seats")
    q.evaluate(
        "(e, s) => { e.value = [[...e.root.querySelectorAll('.s')].find(x => x.getAttribute('aria-label')?.startsWith(`${s[0]} 排 ${s.slice(1)} 號`)) ? s : 'A1']; }",
        seat,
    )
    q.locator(".look").click()
    page.wait_for_timeout(900)
    box, points = q.evaluate(
        "e => { const s = e.root.querySelector('.v>svg'); return [s.viewBox.baseVal.height, s.querySelector('.sc').getAttribute('points').split(' ').map(Number)]; }"
    )
    x, y = points[::2], points[1::2]
    check(
        "四個角都在", min(x) >= 0 and max(x) <= 320 and min(y) >= 0 and max(y) <= box, (points, box)
    )
    check("左右上下沒有顛倒", x[0] < x[1] and x[3] < x[2] and y[0] < y[3] and y[1] < y[2], points)
    check("夠大看得清楚", max(x) - min(x) > 120, points)


# ---------- 控制面板 ----------


def test_panel(put):  # noqa: F811
    page = put("<curio-panel></curio-panel>")
    q = page.locator("curio-panel")
    seen = listen(page, "curio-panel", "change")
    b = q.locator(".t button").nth(1)
    b.click()
    check("開關寫出狀態", b.get_attribute("aria-pressed") == "true" and "開" in b.inner_text())
    q.evaluate("e => { e.save = async () => { throw new Error('燈泡沒有回應'); }; }")
    b.click()
    check(
        "失敗退回並說原因",
        lambda: b.get_attribute("aria-pressed") == "true" and "燈泡沒有回應" in b.inner_text(),
    )
    q.evaluate("e => { e.save = null; }")
    s = q.locator(".s").first
    x, y = middle(s)
    before = int(s.get_attribute("aria-valuenow"))
    drag(page, (x, y), (x, y + 30))
    now = int(s.get_attribute("aria-valuenow"))
    check("從哪裡拖都行，算移動多少", before - 30 < now < before - 10, (before, now))
    s.press("Home")
    check("鍵盤到底", s.get_attribute("aria-valuetext") == "關")
    check("事件有名稱與數值", seen()[-1][1] == {"name": "亮度", "value": 0}, seen()[-1])


# ---------- 環形起訖 ----------


def test_ringrange(put):  # noqa: F811
    page = put("<curio-ringrange start=22:30 end=07:00></curio-ringrange>")
    q = page.locator("curio-ringrange")
    seen = listen(page, "curio-ringrange", "change")
    big = q.locator(".c b")
    check("跨過午夜也算對", big.inner_text().replace("\n", " ") == "8 小時 30 分", big.inner_text())
    q.locator(".z").press("ArrowRight")
    check("一格 15 分", q.get_attribute("end") == "07:15")
    x, y = middle(q.locator(".o"))
    drag(page, middle(q.locator(".a")), (x, y - 100), 14)
    check("把手拖到正上方是午夜", q.get_attribute("start") in ("23:45", "00:00", "00:15"), q.get_attribute("start"))  # fmt: skip
    span = seen()[-1][1]["minutes"]
    ax, ay = q.evaluate(
        "e => { const r = e.shadowRoot.querySelector('svg.d').getBoundingClientRect(), k = r.width / 240, t = 3.6 / 24 * Math.PI * 2; return [r.left + (120 + Math.sin(t) * 94) * k, r.top + (120 - Math.cos(t) * 94) * k]; }"
    )
    drag(page, (ax, ay), (x + 100, y), 14)
    check("拖中間那段，長度不變", seen()[-1][1]["minutes"] == span, (span, seen()[-1]))
    check("兩端都動了", q.get_attribute("end") != "07:15")


# ---------- 表情回應 ----------


def test_reactions(put):  # noqa: F811
    page = put("<curio-reactions style='margin-top:120px'></curio-reactions>")
    q = page.locator("curio-reactions")
    seen = listen(page, "curio-reactions", "change")
    m, bar = q.locator(".m"), q.locator(".bar")
    q.locator(".c").first.click()
    check("點數字也能加", seen()[-1][1] == {"emoji": "👍", "on": True, "count": 13}, seen())
    m.hover()
    page.mouse.down()
    page.wait_for_timeout(420)
    check("按住就展開", bar.is_visible())
    x, y = middle(bar.locator("button").nth(1))
    page.mouse.move(x, y, steps=6)
    check("滑到的那個放大", "on" in bar.locator("button").nth(1).get_attribute("class"))
    page.mouse.up()
    check(
        "放開就選到並計數", lambda: seen()[-1][1] == {"emoji": "❤️", "on": True, "count": 1}, seen()
    )
    check("收回去", lambda: not bar.is_visible())
    q.evaluate("e => { e.save = async () => { throw new Error('留言已經關閉'); }; }")
    q.locator(".c").first.click()
    check("失敗退回", lambda: "13" in q.locator(".c").first.inner_text() and "留言已經關閉" in q.locator(".s").inner_text())  # fmt: skip


def test_reactions_picker_by_keyboard(put):  # noqa: F811
    page = put("<curio-reactions></curio-reactions>")
    q = page.locator("curio-reactions")
    seen = listen(page, "curio-reactions", "change")
    q.locator(".m").focus()
    page.keyboard.press("Enter")
    page.keyboard.press("End")
    page.keyboard.press("Enter")
    check("加號打開完整表情", lambda: q.locator(".all").is_visible())
    page.keyboard.type("謝謝")
    check("中文搜尋", lambda: q.locator(".g button").first.get_attribute("data-e") == "🙏")
    page.keyboard.press("Enter")
    check("選到", lambda: seen()[-1][1]["emoji"] == "🙏")
    check("焦點回到按鈕", q.evaluate("e => e.shadowRoot.activeElement.className") == "m")


# ---------- 身分驗證 ----------


@pytest.mark.parametrize("kind", ["face", "finger", "code"])
def test_verify(put, kind):  # noqa: F811
    page = put(f"<curio-verify kind={kind}></curio-verify>")
    q = page.locator("curio-verify")
    seen = listen(page, "curio-verify", "done", "fail", "other")
    q.evaluate(
        "e => { let n = 0; e.task = () => new Promise(r => setTimeout(() => r(n++ > 0), 150)); }"
    )
    go, w = q.locator(".go"), q.locator(".w")
    go.click()
    check("掃描中能取消", "scan" in w.get_attribute("class") and go.inner_text() == "取消")
    check(
        "沒過會說怎麼辦",
        lambda: "bad" in w.get_attribute("class") and len(q.locator(".m").inner_text()) > 6,
    )
    go.click()
    check("過了", lambda: "ok" in w.get_attribute("class") and seen()[-1][0] == "done")
    q.evaluate("e => { e.task = async () => { throw new Error('相機被關掉了'); }; }")
    go.click()
    check("寫出原因", lambda: q.locator(".m").inner_text() == "相機被關掉了")
    q.locator(".alt").click()
    check("可以換方法", seen()[-1][0] == "other")


def test_verify_cancel_ignores_late_answer(put):  # noqa: F811
    page = put("<curio-verify></curio-verify>")
    q = page.locator("curio-verify")
    seen = listen(page, "curio-verify", "done", "fail")
    q.evaluate("e => { e.task = () => new Promise(r => setTimeout(() => r(true), 1200)); }")
    q.locator(".go").click()
    q.locator(".go").click()
    page.wait_for_timeout(1400)
    check("取消之後才回來的結果不算", seen() == [] and q.locator(".go").inner_text() == "開始")


# ---------- 裝置狀態 ----------


def test_device_says_it_in_words(put):  # noqa: F811
    page = put("<curio-device></curio-device>")
    q = page.locator("curio-device")
    q.evaluate(
        "e => { e.items = [['battery', 12], ['battery', 100, true], ['wifi', 0, '家裡'], ['signal', null, '5G'], ['heart', null]]; }"
    )
    got = q.locator("li").all_inner_texts()
    for i, word in enumerate(["快沒電了", "充飽了", "沒有連線", "沒有訊號", "還沒量到"]):
        check(word, word in got[i], got)
    check("只有真的要注意的才變紅", q.locator("li.low").count() == 2)
    check("沒有讀數就不畫心跳", q.locator(".ecg").count() == 0)


# ---------- 票卡夾 ----------


def test_wallet(put):  # noqa: F811
    page = put("<curio-wallet></curio-wallet>")
    q = page.locator("curio-wallet")
    seen = listen(page, "curio-wallet", "change")
    k = q.locator(".k")
    top = q.locator(".o").bounding_box()["y"]
    k.nth(2).click(position={"x": 60, "y": 20})
    page.wait_for_timeout(450)
    check("抽到最上面", abs(k.nth(2).bounding_box()["y"] - top) < 2)
    check("看得到號碼", k.nth(2).locator(".cd").is_visible())
    check("其他的在下面", min(k.nth(i).bounding_box()["y"] for i in (0, 1, 3)) > top + 200)
    x, y = middle(k.nth(2))
    drag(page, (x, y), (x, y + 120))
    check("往下拖放回去", lambda: seen()[-1][1] == {"index": -1}, seen())
    k.nth(3).focus()
    page.keyboard.press("Enter")
    page.keyboard.press("Escape")
    check("Esc 也能放回去，焦點還在", seen()[-1][1] == {"index": -1} and q.evaluate("e => e.shadowRoot.activeElement.dataset.i") == "3")  # fmt: skip


# ---------- 手機引導 ----------


def test_welcome(put):  # noqa: F811
    page = put("<curio-welcome></curio-welcome>")
    q = page.locator("curio-welcome")
    seen = listen(page, "curio-welcome", "change", "finish")
    spot = "e => [...e.shadowRoot.querySelectorAll('.st i')].map(i => { const r = i.getBoundingClientRect(); return Math.round(r.left + r.width) })"
    before = q.evaluate(spot)
    nodes = q.evaluate("e => { e.first = e.shadowRoot.querySelector('.st i'); return true; }")
    q.locator(".nx").click()
    page.wait_for_timeout(800)
    check(
        "同一塊圖形走到新位置",
        nodes and q.evaluate("e => e.first.isConnected") and q.evaluate(spot) != before,
    )
    x, y = middle(q.locator(".st"))
    drag(page, (x + 80, y), (x - 80, y))
    check("往左滑到下一屏", lambda: q.get_attribute("value") == "2")
    check("看不到的幾屏走不進去", q.locator(".tx > div:not([inert])").count() == 1)
    q.locator(".nx").click()
    check("最後一屏換按鈕、沒有跳過", lambda: q.locator(".nx").inner_text() == "開始使用" and not q.locator(".sk").is_visible())  # fmt: skip
    q.locator(".nx").click()
    check("完成", seen()[-1] == ["finish", {"skipped": False}], seen())
    q.evaluate("e => e.setAttribute('value', 0)")
    q.locator(".sk").click()
    check("跳過", seen()[-1][1]["skipped"] is True)


# ---------- 現有元件的新用法 ----------


def test_carousel_pay(put):  # noqa: F811
    page = put("<curio-carousel kind=pay></curio-carousel>")
    q = page.locator("curio-carousel")
    seen = listen(page, "curio-carousel", "change")
    q.locator("[aria-label='下一張']").click()
    check("換到第二張", lambda: seen() and seen()[-1][1] == {"index": 1}, seen())
    page.wait_for_timeout(500)
    size = [k.bounding_box()["width"] for k in q.locator(".k").all()]
    check("中間那張比較大", size[1] > size[0] * 1.1, size)
    check("說明跟著換", q.locator(".say p.on").inner_text().startswith("旅行卡"))


def test_slide_up(put):  # noqa: F811
    page = put("<curio-slide dir=up label=往上推付款 done=已付款></curio-slide>")
    q = page.locator("curio-slide")
    seen = listen(page, "curio-slide", "confirm")
    x, y = middle(q.locator(".k"))
    drag(page, (x, y), (x, y - 60))
    page.wait_for_timeout(400)
    check("推一半會退回", seen() == [] and abs(middle(q.locator(".k"))[1] - y) < 2)
    drag(page, (x, y), (x, y - 180))
    check("推到頂才算", lambda: len(seen()) == 1)
    check("文字換成完成", q.locator(".cap").inner_text() == "已付款")


def test_dial_temperature(put):  # noqa: F811
    page = put("<curio-dial kind=temp value=24 style='height:240px'></curio-dial>")
    q = page.locator("curio-dial")
    s = q.locator("[role=slider]")
    s.press("ArrowUp")
    check(
        "一格半度",
        s.get_attribute("aria-valuetext") == "24.5 度，舒適",
        s.get_attribute("aria-valuetext"),
    )
    tone = "e => getComputedStyle(e.shadowRoot.querySelector('.g')).getPropertyValue('--t')"
    page.wait_for_timeout(500)
    warm = q.evaluate(tone)
    s.press("Home")
    page.wait_for_timeout(700)
    check("到底是 16 度", s.get_attribute("aria-valuetext") == "16 度，冷")
    r = lambda c: [int(n) for n in c.strip()[4:-1].split()]  # noqa: E731
    cold = r(q.evaluate(tone))
    check("背景由暖變冷", cold[2] > cold[0] and r(warm)[0] > r(warm)[2], (warm, cold))
    page = put("<curio-dial value=200 max=300></curio-dial>")
    check(
        "一般旋鈕也能設上限",
        page.locator("curio-dial [role=slider]").get_attribute("aria-valuenow") == "200",
    )


def test_calendar_bills(put):  # noqa: F811
    page = put("<curio-calendar unit=元></curio-calendar>")
    q = page.locator("curio-calendar")
    q.evaluate(
        "e => { e.items = [[5, '房租', 14500, 'home'], [5, '<b>電話</b>', 599], [9, '繳卡費']]; }"
    )
    day = lambda n: q.locator(".g button").nth(n - 1)  # noqa: E731
    check(
        "這個月的總數",
        "3 筆，共 15,099 元" in q.locator("p").inner_text(),
        q.locator("p").inner_text(),
    )
    check("格子裡有金額", "1.5 萬" in day(5).inner_text(), day(5).inner_text())
    check("沒有帳單的日子保持空白", day(6).inner_text().strip() == "6")
    check("名稱讀得到", "房租" in day(5).get_attribute("aria-label"))
    day(5).locator("small").click()
    check("點圖示下面也選到那一天，並列出明細", lambda: q.locator(".l li").all_inner_texts()[1].split("\n")[0] == "<b>電話</b>")  # fmt: skip


def test_player_speed_and_back(put):  # noqa: F811
    page = put("<curio-video></curio-video>")
    q = page.locator("curio-video")
    seen = listen(page, "curio-video", "rate")
    now = lambda: int(q.locator(".s").get_attribute("aria-valuenow"))  # noqa: E731
    q.locator(".s").focus()
    for _ in range(7):
        page.keyboard.press("ArrowRight")
    check("前進 21 秒", now() == 21, now())
    q.locator(".bk").click()
    check("倒退十秒", now() == 11, now())
    check(
        "字幕跟著時間",
        q.locator(".cc").inner_text() == "太陽從左邊慢慢上來。",
        q.locator(".cc").inner_text(),
    )
    q.locator(".cp").click()
    check("字幕可以關", q.locator(".cc").inner_text() == "")
    q.locator(".sp").click()
    q.locator(".rate button").last.click()
    check("兩倍速", seen()[-1][1] == {"rate": 2} and q.locator(".sp").inner_text() == "2×")
    q.locator(".pl").click()
    start = now()
    page.wait_for_timeout(1500)
    gone = now() - start
    check("真的比較快", 2 <= gone <= 4, gone)
    page.mouse.move(5, 5)
    page.wait_for_timeout(700)
    check("離開後控制列收起來", lambda: "quiet" in q.locator(".o").get_attribute("class"))
    q.locator(".o").hover()
    check("移回來就出現", lambda: "quiet" not in q.locator(".o").get_attribute("class"))


def test_audio_speed(put):  # noqa: F811
    page = put("<curio-audio></curio-audio>")
    q = page.locator("curio-audio")
    seen = listen(page, "curio-audio", "rate")
    q.locator(".sp").click()
    page.keyboard.press("End")
    page.keyboard.press("Enter")
    check("鍵盤選兩倍速", lambda: seen() and seen()[-1][1] == {"rate": 2}, seen())
    q.locator(".pl").click()
    page.wait_for_timeout(1600)
    at = int(q.locator(".w").get_attribute("aria-valuenow"))
    check("走得比較快", 2 <= at <= 4, at)
    q.locator(".bk").click()
    check("倒退不會變負的", int(q.locator(".w").get_attribute("aria-valuenow")) <= 1)


def test_sign_replays(put):  # noqa: F811
    page = put("<curio-sign></curio-sign>")
    q = page.locator("curio-sign")
    x, y = middle(q.locator("canvas"))
    again = q.locator(".r .b").nth(1)
    check("還沒寫就不能重播", again.is_disabled())
    page.mouse.move(x - 80, y)
    page.mouse.down()
    for i in range(20):
        page.mouse.move(x - 80 + i * 8, y + (i % 5) * 4)
        page.wait_for_timeout(25)
    page.mouse.up()
    ink = "e => { const c = e.shadowRoot.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }"
    full = q.evaluate(ink)
    again.click()
    page.wait_for_timeout(150)
    part = q.evaluate(ink)
    check("從頭開始寫", part < full * 0.7, (part, full))
    check("寫完跟原本一樣", lambda: again.inner_text() == "重播" and q.evaluate(ink) == full)


def test_sidebar_zen(put):  # noqa: F811
    page = put("<curio-sidebar></curio-sidebar>")
    q = page.locator("curio-sidebar")
    seen = listen(page, "curio-sidebar", "zen")
    q.locator(".zb").click()
    page.wait_for_timeout(450)
    check("只剩內容", not q.locator(".n").is_visible() and seen()[-1][1] == {"on": True})
    check("內容補滿", q.locator(".p").bounding_box()["x"] - q.locator(".o").bounding_box()["x"] < 3)
    page.keyboard.press("Escape")
    check("Esc 回來", lambda: q.locator(".n").is_visible())


def test_topbar_avatar(put):  # noqa: F811
    page = put("<curio-topbar avatar=晴></curio-topbar>")
    q = page.locator("curio-topbar")
    av, box = q.locator(".av"), q.locator(".o").bounding_box()
    big = av.bounding_box()
    q.locator(".s").evaluate("e => { e.scrollTop = 40; }")
    page.wait_for_timeout(120)
    part = av.bounding_box()
    q.locator(".s").evaluate("e => { e.scrollTop = 160; }")
    page.wait_for_timeout(500)
    small = av.bounding_box()
    check("邊捲邊縮", big["width"] > part["width"] > small["width"], (big, part, small))
    check("停在頂欄裡", small["y"] - box["y"] < 16 and abs(small["width"] - 32) < 1, small)
    word = q.evaluate(
        "e => { const r = document.createRange(); r.selectNodeContents(e.shadowRoot.querySelector('.t b')); return r.getBoundingClientRect().left; }"
    )
    check("在標題左邊，不蓋到字", 0 <= word - small["x"] - small["width"] < 24, (small, word))


def test_new_icons(put):  # noqa: F811
    page = put("<curio-icons></curio-icons>")
    q = page.locator("curio-icons")
    names = q.locator("button").all_inner_texts()
    for n in ("追蹤", "靜音", "釘選", "轉發", "封存", "翻轉"):
        check(f"有「{n}」", n in names, names)
    seen = listen(page, "curio-icons", "play")
    b = q.get_by_role("button", name="釘選")
    b.click()
    check(
        "釘選會記住",
        b.get_attribute("aria-pressed") == "true" and seen()[-1][1] == {"name": "釘選", "on": True},
    )


# ---------- 小工具牆 ----------


@pytest.mark.parametrize("width", [1440, 900, 390, 320])
def test_widget_wall(open_page, site, width):
    page = open_page(viewport={"width": width, "height": 1000})
    page.goto(f"{site}/examples/widgets.html")
    page.wait_for_timeout(900)
    check("不橫向捲動", not page.evaluate("document.documentElement.scrollWidth > innerWidth"))
    out = page.evaluate(
        "() => [...document.querySelectorAll('.w')].flatMap(w => { const r = w.getBoundingClientRect(); return [...w.querySelectorAll('*:not(svg *):not(.art)')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 1 || b.bottom > r.bottom + 1); }).map(e => w.getAttribute('aria-label') + ' ' + e.localName); })"
    )
    check("內容都在格子裡", not out, out)


def test_widget_wall_works_together(open_page, site):
    page = open_page(viewport={"width": 1280, "height": 1000})
    page.goto(f"{site}/examples/widgets.html")
    page.locator("curio-ringrange .z").press("ArrowRight")
    check("鬧鐘跟著睡眠圓環", lambda: page.locator("#ring").inner_text() in ("07:00", "07:15"), page.locator("#ring").inner_text())  # fmt: skip
    page.locator("#onoff").click()
    check("鬧鐘關得掉", page.locator("#when").inner_text() == "鬧鐘關著")
    page.locator(".hours button").nth(2).click()
    check("天空換成下雨", "雨" in page.locator("#sky").inner_text())
    page.fill(".add input", "澆花")
    page.keyboard.press("Enter")
    check("加一件", lambda: page.locator("#count").inner_text() == "還有 3 件")
    page.get_by_text("澆花").click()
    check("做完沉到下面", lambda: page.locator(".todo li").last.inner_text() in ("澆花", "買貓砂") and page.locator("#count").inner_text() == "還有 2 件")  # fmt: skip
