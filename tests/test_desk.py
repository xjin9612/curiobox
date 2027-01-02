"""後台與資料：待辦引導、關係圖、狀態條、裁剪、頒獎台、桑基圖、地球、圖表切換、畫面釘註解。"""

import pytest
from support import check
from test_ai import listen
from test_details import put  # noqa: F401

# ---------- 待辦引導 ----------


def test_setup_opens_only_the_next_thing(put):  # noqa: F811
    page = put("<curio-setup></curio-setup>")
    q = page.locator("curio-setup")
    q.evaluate(
        "e => { e.items = [{ name: '甲', done: true, ms: 72000 }, { name: '乙', action: '去做' }, { name: '丙', optional: true }]; }"
    )
    seen = listen(page, "curio-setup", "start", "done", "skip", "finish")
    row = q.locator("li")
    check("做完的留下花多久", lambda: "1 分 12 秒" in row.nth(0).inner_text())
    check("只展開下一件", lambda: q.locator(".go:visible").all_inner_texts() == ["去做"])
    check("還沒輪到的不能點", row.nth(2).locator(".t").is_disabled())
    q.locator(".go:visible").click()
    check("說要開始了", lambda: seen()[-1] == ["start", {"index": 1, "name": "乙"}])
    q.evaluate("e => e.finish(1, 5000)")
    check("收起來並寫花多久", lambda: "5 秒" in row.nth(1).inner_text())
    check("自動展開下一件", lambda: row.nth(2).locator(".no").is_visible())
    row.nth(2).locator(".no").click()
    check("可以跳過", lambda: "跳過了" in row.nth(2).inner_text())
    check("寫出總共花多久", lambda: "1 分 17 秒" in q.locator(".e").inner_text())
    check(
        "全部做完有通知", lambda: seen()[-1][0] == "finish" and seen()[-1][1]["ms"] == 77000, seen
    )


def test_setup_explains_a_failure(put):  # noqa: F811
    page = put("<curio-setup></curio-setup>")
    q = page.locator("curio-setup")
    q.evaluate(
        "e => { e.task = async () => { await new Promise(r => setTimeout(r, 200)); throw new Error('戶名對不起來'); }; e.items = [{ name: '收款', action: '接上帳戶' }]; }"
    )
    page.wait_for_timeout(100)
    q.locator(".go").click()
    check("說正在做什麼", lambda: "正在接上帳戶" in q.locator(".r small").inner_text())
    check("說明原因", lambda: "戶名對不起來" in q.locator(".r small").inner_text())
    check("還停在這一件", q.locator(".go").is_enabled())


# ---------- 關係圖 ----------

GRAPH = "e => { e.items = [['a', '甲'], ['b', '乙'], ['c', '丙'], ['d', '丁']]; e.data = [['a', 'b'], ['b', 'c', '沒關'], ['a', 'd']]; }"


@pytest.mark.parametrize("width", [700, 300])
def test_flow_lines_meet_their_nodes(put, width):  # noqa: F811
    page = put(f"<div style='width:{width}px'><curio-flow></curio-flow></div>")
    q = page.locator("curio-flow")
    q.evaluate(GRAPH)
    page.wait_for_timeout(200)
    far = q.evaluate(
        """e => { const r = e.shadowRoot, o = r.querySelector('.g').getBoundingClientRect(), B = [...r.querySelectorAll('.n')].map(b => b.getBoundingClientRect()), near = p => Math.min(...B.map(b => Math.hypot(Math.max(b.left - o.left - p.x, 0, p.x - (b.right - o.left)), Math.max(b.top - o.top - p.y, 0, p.y - (b.bottom - o.top)))));
        return [...r.querySelectorAll('[data-e]')].map(p => [near(p.getPointAtLength(0)), near(p.getPointAtLength(p.getTotalLength()))]).flat().filter(d => d > 1.5); }"""
    )
    check("線的兩端貼著節點", not far, far)
    check("只有有問題的上色", q.locator("path.bad").count() == 1)
    boxes = q.locator(".n").evaluate_all("l => l.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")  # fmt: skip
    hit = [(a, b) for i, a in enumerate(boxes) for b in boxes[i + 1 :] if a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1]  # fmt: skip
    check("節點不重疊", not hit, hit)


def test_flow_follows_one_node(put):  # noqa: F811
    page = put("<curio-flow></curio-flow>")
    q = page.locator("curio-flow")
    q.evaluate(GRAPH)
    check("先說哪裡有問題", lambda: "乙到丙：沒關" in q.locator(".t").inner_text())
    q.locator(".n", has_text="丙").click()
    check("沒關係的退下", lambda: q.locator(".n.dim").all_inner_texts() == ["丁"])
    check("寫出誰碰得到", lambda: "誰碰得到：" in q.locator(".t").inner_text() and "甲" in q.locator(".t p").inner_text())  # fmt: skip
    page.keyboard.press("Escape")
    check("Esc 回到全部", lambda: q.locator(".dim").count() == 0)
    q.evaluate("e => { e.data = [['a', 'b'], ['b', 'a'], ['b', 'c'], ['c', 'a']]; }")
    check("繞圈的關係也畫得出來", lambda: q.locator("[data-e]").count() == 4)


# ---------- 狀態條 ----------


def test_uptime_tells_each_day(put):  # noqa: F811
    page = put("<curio-uptime end=2030-03-31></curio-uptime>")
    q = page.locator("curio-uptime")
    q.evaluate(
        "e => { const v = Array(90).fill(0); v[0] = null; v[80] = 90; v[89] = 5; e.items = [['網站', v, { 80: '換機房' }]]; }"
    )
    page.wait_for_timeout(100)
    bar = q.locator(".g")
    check("一天一格", lambda: bar.locator("i").count() == 90)
    check("沒紀錄的那天不算", lambda: "99.92%" in q.locator(".p").inner_text(), lambda: q.locator(".p").inner_text())  # fmt: skip
    check("今天停過", "今天停過" in q.locator(".st").inner_text())
    bar.focus()
    page.keyboard.press("End")
    page.keyboard.press("PageDown")
    text = bar.get_attribute("aria-valuetext")
    check("跳到前一次停機", "停了 1 小時 30 分" in text and "換機房" in text, text)
    check("日期對", "3 月 22 日" in text, text)
    check("提示寫一樣的內容", lambda: "換機房" in q.locator(".tp").inner_text())


def test_uptime_fits_a_narrow_column(put):  # noqa: F811
    page = put("<div style='width:260px'><curio-uptime></curio-uptime></div>")
    q = page.locator("curio-uptime")
    n = q.locator(".g").first.locator("i").count()
    wide = q.locator(".g i").first.bounding_box()["width"]
    check("只畫放得下的，一格至少 4px", 20 < n < 60 and wide >= 4, (n, wide))
    check("說明跟著變", f"{n} 天前" in q.locator(".a").first.inner_text())


# ---------- 裁剪 ----------


def test_trim_respects_the_limits(put):  # noqa: F811
    page = put("<curio-trim seconds=20 from=2 to=8 min=1 max=10></curio-trim>")
    q = page.locator("curio-trim")
    seen = listen(page, "curio-trim", "change")
    t = q.locator(".t").bounding_box()
    b = q.locator(".e.z").bounding_box()
    page.mouse.move(b["x"] + 20, b["y"] + 20)
    page.mouse.down()
    page.mouse.move(b["x"] + 20 + t["width"], b["y"] + 20, steps=5)
    check("拖動時就寫出剩幾秒", lambda: q.locator("b").first.inner_text() == "10.0 秒")
    page.mouse.up()
    check("最長十秒", lambda: seen()[-1][1] == {"from": 2, "to": 12, "seconds": 10}, seen)
    q.locator(".e.a").focus()
    page.keyboard.press("End")
    check("最短一秒", lambda: seen()[-1][1]["from"] == 11, seen)
    w = q.locator(".w").bounding_box()
    page.mouse.move(w["x"] + w["width"] / 2, w["y"] + 20)
    page.mouse.down()
    page.mouse.move(w["x"] - 900, w["y"] + 20, steps=4)
    page.mouse.up()
    check("整段移動時長度不變", lambda: seen()[-1][1] == {"from": 0, "to": 1, "seconds": 1}, seen)


def test_trim_plays_only_the_chosen_part(put):  # noqa: F811
    page = put("<curio-trim seconds=20 from=3 to=4></curio-trim>")
    q = page.locator("curio-trim")
    seen = listen(page, "curio-trim", "play")
    q.locator(".go").click()
    check("開始播", lambda: q.locator(".p").is_visible())
    check("播完自己停", lambda: seen()[-1][1] == {"playing": False}, seen, timeout=6)
    check("指針收起來", not q.locator(".p").is_visible())


# ---------- 頒獎台 ----------


def test_podium_places(put):  # noqa: F811
    page = put("<curio-podium></curio-podium>")
    q = page.locator("curio-podium")
    q.evaluate("e => { e.items = [['丙', 5], ['甲', 9], ['乙', 9], ['丁', 3], ['戊', 1]]; }")
    check("由大到小", lambda: [s[0] for s in q.locator(".p b").all_inner_texts()] == ["甲", "乙", "丙"])  # fmt: skip
    check(
        "一樣多就同名次",
        [t.split("名")[0][-1] for t in q.locator(".st").all_text_contents()] == list("113"),
    )
    x = q.locator(".p").evaluate_all("l => l.map(e => e.getBoundingClientRect().left)")
    check("第一名在中間", x[1] < x[0] < x[2], x)
    check("其餘接成清單", q.locator("ol i").all_inner_texts() == ["4", "5"])
    q.evaluate("e => { e.items = [['只有一個', 3]]; }")
    check("不到三個也站得住", lambda: q.locator(".p.r1").count() == 1 and not q.locator("ol").is_visible())  # fmt: skip


# ---------- 桑基圖 ----------


def test_sankey_keeps_the_amounts(put):  # noqa: F811
    page = put("<curio-sankey unit=元></curio-sankey>")
    q = page.locator("curio-sankey")
    q.evaluate(
        "e => { e.data = [['甲', '丙', 30], ['乙', '丙', 10], ['丙', '丁', 25], ['丙', '戊', 15], ['丁', '甲', 5]]; }"
    )
    page.wait_for_timeout(150)
    r = q.evaluate(
        """e => { const r = e.shadowRoot, N = Object.fromEntries([...r.querySelectorAll('.n')].map(b => [b.title, b])), R = [...r.querySelectorAll('rect')].map(x => [+x.getAttribute('x'), +x.getAttribute('y'), +x.getAttribute('height')]);
        const ends = [...r.querySelectorAll('path')].map(p => { const b = p.getBBox(); return [b.x, b.x + b.width]; }); return { R, ends, names: Object.keys(N), links: ends.length }; }"""
    )
    check("繞回自己的那條不畫", r["links"] == 4, r)
    tall = sorted(h for _, _, h in r["R"])
    check("高低就是數量", abs(tall[-1] / tall[0] - 4) < 0.05, tall)
    q.locator(".n", has_text="丁").click()
    check("只亮上下游", lambda: q.locator("path.on").count() == 3)
    q.locator(".n", has_text="丙").click()
    check("寫出最多流到哪", lambda: "最多流到丁（63%）" in q.locator(".t").inner_text(), lambda: q.locator(".t").inner_text())  # fmt: skip


@pytest.mark.parametrize("width", [320, 390, 488, 560, 900])
def test_sankey_shows_every_name_and_amount(put, width):  # noqa: F811
    page = put("<curio-sankey></curio-sankey>", viewport={"width": width, "height": 900})
    q = page.locator("curio-sankey")
    page.wait_for_timeout(300)
    listed = q.locator(".l").is_visible()
    check("窄的時候列在下面，寬的時候不重複", listed == (width < 900), width)
    broken = q.evaluate(
        "e => [...e.root.querySelectorAll('.n small')].filter(s => s.checkVisibility() && (s.scrollWidth > s.clientWidth || s.offsetHeight > 24)).map(s => s.textContent)"
    )
    check("圖上的數字不會從中間斷開", not broken, broken)
    if listed:
        rows = q.locator(".l li").evaluate_all(
            "L => L.map(l => l.innerText.replace(/\\s+/g, ' ').trim())"
        )
        want = {"薪水 62,000 元", "接案 18,000 元", "帳戶 80,000 元", "房租 21,000 元", "吃飯 14,600 元", "交通 3,200 元", "存款 41,200 元", "緊急預備 12,000 元", "旅行 9,200 元", "投資 20,000 元"}  # fmt: skip
        check("每一項的名稱與金額都在", set(rows) == want, rows)
        fits = q.evaluate("e => [...e.root.querySelectorAll('.l b')].every(b => b.scrollWidth <= b.clientWidth)")  # fmt: skip
        check("列出來的沒被截", fits)
        check("金額不寫兩次", q.locator(".n small").evaluate_all("L => L.every(s => s.hidden)"))


SHORT = [["甲", "乙", 12], ["乙", "丙", 10], ["丙", "丁", 8]]
LONG = [["收入來源名稱超過十個字", "帳戶", 123456789012345], ["帳戶", "投資", 1000]]


@pytest.mark.parametrize(("data", "width"), [(SHORT, 320), (LONG, 320), (LONG, 412)])
def test_sankey_never_drops_an_amount(put, data, width):  # noqa: F811
    page = put("<curio-sankey></curio-sankey>", viewport={"width": width, "height": 900})
    q = page.locator("curio-sankey")
    q.evaluate("(e, d) => { e.data = d; }", data)
    page.wait_for_timeout(300)
    check("名稱短也要看得到金額", q.locator(".l").is_visible())
    rows = q.locator(".l li").evaluate_all("L => L.map(l => l.querySelector('.num').textContent)")
    want = sorted(
        f"{max(sum(v for _, b, v in data if b == n), sum(v for a, _, v in data if a == n)):,} 元"
        for n in {x for a, b, _ in data for x in (a, b)}
    )
    check("每一項都有正確的金額", sorted(rows) == want, rows)
    bad = q.locator(".l li").evaluate_all(
        "L => L.flatMap(l => { const [b, n] = ['b', '.num'].map(s => { const g = document.createRange(); g.selectNodeContents(l.querySelector(s)); return [...g.getClientRects()]; }), r = l.getBoundingClientRect(); return b.some(x => n.some(y => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 3 && y.top < x.bottom - 3)) || [...b, ...n].some(x => x.left < r.left - 1 || x.right > r.right + 1) ? [l.innerText] : []; })"
    )
    check("名稱與金額不疊在一起、不超出", not bad, bad)


def test_sankey_label_follows_the_attribute(put):  # noqa: F811
    page = put("<curio-sankey label=重量></curio-sankey>")
    page.locator("curio-sankey").evaluate("e => e.setAttribute('label', '運費')")
    check("名稱跟著換", page.get_by_role("group", name="運費").count() == 1)


MANY = [["總額", f"第 {i} 項", 10] for i in range(10)]
SKEWED = [["總額", f"第 {i} 項", 1 if i else 90] for i in range(10)]


@pytest.mark.parametrize("height", [180, 240, 400])
@pytest.mark.parametrize("data", [None, SHORT, MANY, SKEWED])
def test_sankey_fill_scrolls_when_it_is_short(put, height, data):  # noqa: F811
    page = put(
        f"<div style='height:{height}px;overflow:hidden'><curio-sankey fill></curio-sankey></div>",
        viewport={"width": 368, "height": 900},
    )
    q = page.locator("curio-sankey")
    if data:
        q.evaluate("(e, d) => { e.data = d; }", data)
    page.wait_for_timeout(300)
    low = "(e, s) => e.root.querySelector(s).getBoundingClientRect().bottom - e.getBoundingClientRect().bottom"
    check("捲動區不超出容器", q.evaluate(low, ".k") <= 1, q.evaluate(low, ".k"))
    hit = q.evaluate("e => { const t = e.root.querySelector('.l').getBoundingClientRect().top; return [...e.root.querySelectorAll('.n b')].filter(b => b.getBoundingClientRect().bottom > t + 1).map(b => b.textContent); }")  # fmt: skip
    check("圖上的名稱不蓋到清單", not hit, hit)
    if q.evaluate("e => e.root.querySelector('.k').tabIndex") == 0:
        q.locator(".k").focus()
        page.keyboard.press("End")
    check("捲得到最後的總額", lambda: q.evaluate(low, ".t") <= 1, lambda: q.evaluate(low, ".t"))


# ---------- 地球 ----------


def test_globe_turns_to_the_place(put):  # noqa: F811
    page = put("<curio-globe></curio-globe>")
    q = page.locator("curio-globe")
    seen = listen(page, "curio-globe", "select")
    q.locator("ol button", has_text="聖保羅").click()
    check("說選了哪裡", lambda: seen()[-1][1]["name"] == "聖保羅")
    check("轉到看得見的地方", lambda: q.locator(".tp.on").count() == 1 and "聖保羅" in q.locator(".tp").inner_text())  # fmt: skip
    g, tip = q.locator(".g").bounding_box(), q.locator(".tp").bounding_box()
    page.wait_for_timeout(900)
    tip = q.locator(".tp").bounding_box()
    mid = tip["x"] + tip["width"] / 2 - g["x"] - g["width"] / 2
    check("左右在正中間", abs(mid) < 12, mid)
    q.locator(".sw").click()
    check("平面地圖上也標著", lambda: q.locator(".tp.on").count() == 1)
    check("按鈕換字", q.locator(".sw").inner_text() == "看地球")


def test_globe_rests_when_nothing_moves(put):  # noqa: F811
    """畫面沒有變化時不重畫。"""
    page = put("<curio-globe></curio-globe>")
    q = page.locator("curio-globe")
    q.locator("ol button").first.click()
    page.wait_for_timeout(2500)
    n = q.evaluate(
        "e => new Promise(done => { const c = e.shadowRoot.querySelector('canvas').getContext('2d'), was = c.clearRect; let n = 0; c.clearRect = (...a) => { n++; was.apply(c, a); }; setTimeout(() => done(n), 500); })"
    )
    check("停住就不畫", n == 0, n)


# ---------- 圖表切換 ----------

SPOT = """i => { const e = document.querySelector('curio-charts').shadowRoot.querySelectorAll('path')[i], b = e.getBBox(); return [b.x, b.y, b.width, b.height, getComputedStyle(e).fill]; }"""


def test_charts_move_the_same_marks(put):  # noqa: F811
    page = put("<curio-charts></curio-charts>")
    q = page.locator("curio-charts")
    q.locator(".a").nth(4).click()
    before = page.evaluate(SPOT, 4)
    page.evaluate(
        "() => { const p = document.querySelector('curio-charts').shadowRoot.querySelectorAll('path')[4]; window.same = p; window.path = []; (function go() { const b = p.getBBox(); path.push([b.x, b.y]); requestAnimationFrame(go); })(); }"
    )
    q.locator("[data-k=ring]").click()
    page.wait_for_timeout(900)
    steps = page.evaluate("path")
    after = page.evaluate(SPOT, 4)
    check("真的換了位置", abs(after[0] - before[0]) > 20, (before, after))
    between = [p for p in steps if min(abs(p[0] - before[0]), abs(p[0] - after[0])) > 5]
    check("一路移過去，不是直接出現", len(between) >= 3, len(between))
    check("同一個節點、同一個顏色", page.evaluate("same.isConnected") and before[4] == after[4])
    check("選到的還是選著", "週五" in q.locator(".f").inner_text())
    q.locator("[data-k=rank]").click()
    y = q.locator(".a").evaluate_all("l => l.map(e => e.getBoundingClientRect().top)")
    check("排名由大到小", y[5] < y[4] < y[2], y)


def test_charts_ring_matches_the_share(put):  # noqa: F811
    page = put("<curio-charts kind=ring></curio-charts>")
    q = page.locator("curio-charts")
    q.evaluate("e => { e.data = [['甲', 75], ['乙', 25], ['丙', 0], ['丁', -5]]; }")
    page.wait_for_timeout(100)
    q.locator(".a:visible").first.click()
    check("中間寫佔比", lambda: "%" in q.locator(".m").inner_text())
    check("零與負數不佔位置", q.locator(".a:visible").count() == 2)


# ---------- 畫面釘註解 ----------


def pin(q, i=0):
    return q.locator(".p").nth(i).bounding_box()


def test_annotate_follows_the_element(put):  # noqa: F811
    page = put(
        "<curio-annotate><div style='padding:20px'><h2 id=title>標題</h2><p>內文</p></div></curio-annotate>"
    )
    q = page.locator("curio-annotate")
    seen = listen(page, "curio-annotate", "add", "reply", "resolve")
    q.locator(".ad").click()
    r = page.locator("#title").bounding_box()
    page.mouse.move(r["x"] + 30, r["y"] + 10)
    check("先框出會釘在哪", lambda: q.locator(".box").is_visible())
    page.mouse.click(r["x"] + 30, r["y"] + 10)
    page.keyboard.type("字再大一點")
    page.keyboard.press("Enter")
    check("留言存下來", lambda: seen()[-1][1]["note"]["text"] == "字再大一點")
    check("記住是哪個元素", seen()[-1][1]["note"]["target"] == "#title")
    was = pin(q)
    page.evaluate("document.querySelector('#title').style.cssText = 'transition:transform .3s;transform:translate(80px,30px)'")  # fmt: skip
    check("元素移動時跟著走", lambda: abs(pin(q)["x"] - was["x"] - 80) < 2 and abs(pin(q)["y"] - was["y"] - 30) < 2, lambda: (was, pin(q)))  # fmt: skip
    page.evaluate("document.querySelector('#title').style.display = 'none'")
    check("元素不見時收起來", lambda: not q.locator(".p").is_visible())


def test_annotate_reply_and_resolve(put):  # noqa: F811
    page = put("<curio-annotate></curio-annotate>")
    q = page.locator("curio-annotate")
    seen = listen(page, "curio-annotate", "reply", "resolve")
    q.locator(".p").nth(1).click()
    q.locator("textarea").fill("改好了")
    page.keyboard.press("Enter")
    check("回覆接在下面", lambda: "改好了" in q.locator("li").last.inner_text())
    q.get_by_text("處理好了").click()
    check("標成處理好了", lambda: q.locator(".p.done").count() == 1)
    check("數量跟著變", "1 則還沒處理" in q.locator("small").first.inner_text())
    check("事件帶完整內容", seen()[-1][1]["note"]["done"] and len(seen()[-1][1]["note"]["replies"]) == 1)  # fmt: skip


def test_annotate_by_keyboard(put):  # noqa: F811
    page = put("<curio-annotate><p>第一段</p><p>第二段</p></curio-annotate>")
    q = page.locator("curio-annotate")
    q.locator(".ad").focus()
    page.keyboard.press("Enter")
    page.keyboard.press("ArrowDown")
    check("唸出選到哪個元素", lambda: "第二段" in q.locator("small").first.inner_text())
    page.keyboard.press("Enter")
    page.keyboard.type("這段太長")
    page.keyboard.press("Enter")
    check("釘在第二段", lambda: q.evaluate("e => e.notes[0].target") == "p:nth-child(2)", lambda: q.evaluate("e => e.notes"))  # fmt: skip
    q.locator(".ad").click()
    page.keyboard.press("Escape")
    check("Esc 取消", lambda: q.locator(".ad").get_attribute("aria-pressed") == "false")


def test_annotate_cancel_leaves_nothing(put):  # noqa: F811
    page = put("<curio-annotate><p>第一段</p></curio-annotate>")
    q = page.locator("curio-annotate")
    q.locator(".ad").click()
    r = page.locator("p").first.bounding_box()
    page.mouse.click(r["x"] + 20, r["y"] + 8)
    check("打開輸入框", lambda: q.locator("textarea").is_visible())
    page.keyboard.press("Escape")
    check("沒寫就不留釘子", lambda: q.locator(".p").count() == 0)
