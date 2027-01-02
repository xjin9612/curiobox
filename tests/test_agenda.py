"""行程檢視：排版、拖曳、鍵盤、跨日與時區。"""

import datetime

import pytest
from conftest import files_of
from support import check

NOW = datetime.datetime(2027, 1, 5, 2, 0, tzinfo=datetime.UTC)  # 台北 10:00，星期二
ITEMS = [
    {"id": "a", "title": "週會", "start": "2027-01-05T10:00", "end": "2027-01-05T11:00"},
    {"id": "b", "title": "訪談", "start": "2027-01-05T10:30", "end": "2027-01-05T12:00"},
    {"id": "c", "title": "午餐", "start": "2027-01-05T12:00", "end": "2027-01-05T13:00"},
    {"id": "d", "title": "夜車", "start": "2027-01-06T22:00", "end": "2027-01-07T02:00"},
    {"id": "e", "title": "出差", "start": "2027-01-07", "end": "2027-01-09"},
]


@pytest.fixture
def plan(open_page, site):
    def open_(attrs='view="week"', items=ITEMS, zone="Asia/Taipei", width=900, **options):
        page = open_page(viewport={"width": width, "height": 900}, timezone_id=zone, **options)
        page.clock.install()
        page.clock.set_fixed_time(NOW)
        files = ("effects/core.js", "components/ui.js", *files_of("agenda"))
        body = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{margin:16px}</style><div id=w></div>"
        body += "".join(f"<script src={f}></script>" for f in files)
        page.route("**/_agenda.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_agenda.html")
        page.evaluate(
            "([attrs, items]) => { w.innerHTML = `<curio-agenda ${attrs}></curio-agenda>`; const e = w.firstChild; if (items) { e.items = items; e.redraw(); } window.log = []; for (const t of ['change', 'navigate', 'select']) e.addEventListener(t, v => log.push([t, v.detail])); }",
            [attrs, items],
        )
        page.clock.run_for(100)
        return page, page.locator("curio-agenda")

    return open_


def mid(e, sel):
    b = e.locator(sel).first.bounding_box()
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2, b


def drag(page, x, y, dx, dy):
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx / 2, y + dy / 2, steps=3)
    page.mouse.move(x + dx, y + dy, steps=3)
    page.mouse.up()
    page.clock.run_for(50)


def item(e, id_):
    return e.evaluate("(e, id) => e.get().find(x => x.id === id)", id_)


def test_overlaps_sit_side_by_side(plan):
    _, e = plan()
    a, b, c = (mid(e, f".g [data-id={k}]")[2] for k in "abc")
    check("重疊的並排", a["x"] + a["width"] <= b["x"] + 1, (a, b))
    check("一樣寬", abs(a["width"] - b["width"]) < 1)
    check("接在後面的佔滿", c["width"] > a["width"] * 1.8, (a, c))


@pytest.mark.parametrize("hours", [24, 12])
@pytest.mark.parametrize("width", [320, 390, 600, 768, 1000])
def test_names_are_never_half_cut(plan, width, hours):
    items = [
        {"id": k, "title": t, "start": f"2027-01-05T{a}", "end": f"2027-01-05T{b}"}
        for k, t, a, b in (
            ("a", "產品設計週會討論", "10:00", "11:00"),
            ("b", "和供應商確認出貨時程", "10:00", "11:00"),
            ("c", "名稱很長的短會議", "14:00", "14:30"),
            ("d", "另一個並排的行程", "14:00", "14:30"),
            ("e", "只有一個的長名稱行程", "16:00", "17:30"),
        )
    ]
    page, e = plan(f'view="week" hours={hours}', items, width=width)
    # 每一行字不是完整看得到，就是完全看不到
    bad = e.evaluate(
        """e => [...e.root.querySelectorAll('.g .v')].flatMap(v => { const o = v.getBoundingClientRect(); return [...v.querySelectorAll('b:not(.sr),small')].flatMap(n => { const s = n.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()].filter(r => r.top < Math.min(o.bottom, s.bottom) - 1 && s.left < o.right - 1 && (r.bottom > Math.min(o.bottom, s.bottom) + 1 || s.right > o.right + 1)).map(r => [n.textContent, o.width, o.height, r.top - o.top, r.bottom - o.top]); }); })"""
    )
    check("沒有切一半的字", not bad, bad)
    cut = e.locator(".g .v small").evaluate_all("L => L.filter(s => s.scrollWidth > s.clientWidth).map(s => s.textContent)")  # fmt: skip
    check("時間不會只寫一半", not cut, cut)
    for it in items:
        check("唸得出全名", page.get_by_role("button", name=it["title"]).count() == 1, it["title"])
    for edge in (".ht", ".hb"):
        check("還拉得動上下緣", e.locator(f".g .v {edge}").count() == len(items), edge)
    tiny = e.locator(".g [data-id=a] b.sr").count() == 1
    check("一個字都放不下時只留色塊", tiny == (width < 400), width)


def test_dragging_while_hidden_keeps_the_time(plan):
    """拖著新增時被藏起來又改了寬度，放手後還是原本拖的那一段。"""
    page, e = plan('view="week"', [])
    x, y, _ = mid(e, ".g")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 60, steps=4)
    look = "e => e.root.querySelector('.v.up .sr').textContent"
    was = e.evaluate(look)
    page.evaluate("w.style.display = 'none'")
    page.mouse.move(x + 40, y + 90, steps=3)
    page.evaluate("() => { w.style.width = '500px'; }")
    page.mouse.move(x + 60, y + 120, steps=3)
    page.mouse.up()
    page.evaluate("w.style.display = ''")
    page.wait_for_timeout(200)
    page.clock.run_for(200)
    check("時段不變", e.evaluate(look) == was, (was, e.evaluate(look)))


def test_draft_fits_after_width_changes_while_hidden(plan):
    """新增到一半時隱藏、改了寬度，再出現時草稿馬上照新的寬度排，不用等下一次輸入。"""
    page, e = plan(width=420)
    e.locator(".nw").click()
    page.clock.run_for(50)
    page.keyboard.type("長一點的名稱")
    page.clock.run_for(50)
    look = "e => { const n = e.root.querySelector('.v.up'); return n.innerHTML; }"
    page.evaluate("w.style.display = 'none'")
    page.clock.run_for(50)
    page.evaluate("() => { w.style.width = '900px'; w.style.display = ''; }")
    page.set_viewport_size({"width": 960, "height": 900})
    page.wait_for_timeout(200)
    page.clock.run_for(100)
    now = e.evaluate(look)
    e.evaluate(
        "e => { const t = e.root.querySelector('#ed input'); t.dispatchEvent(new Event('input')); }"
    )
    page.clock.run_for(50)
    check("跟重新輸入之後一樣", now == e.evaluate(look), (now, e.evaluate(look)))
    check("看得到名稱", 'class="sr">長' not in now, now)


@pytest.mark.parametrize("way", ["apart", "at once", "while adding"])
def test_changed_while_hidden(plan, way):
    page, e = plan()
    look = "e => { const v = e.root.querySelector('.g [data-id=c]'); return [v.querySelector('b').className, v.querySelector('small')?.textContent]; }"
    steps = ["w.style.display = 'none'", "w.firstChild.setAttribute('hours', 12)", "w.style.display = ''"]  # fmt: skip
    if way == "while adding":
        e.locator(".nw").click()
    for do in [";".join(steps)] if way == "at once" else steps:
        page.evaluate(do)
        page.clock.run_for(100)
        page.wait_for_timeout(100)
    check("重新顯示後有名稱與時間", lambda: e.evaluate(look) == ["", "下午 12:00"], lambda: e.evaluate(look))  # fmt: skip


@pytest.mark.parametrize("count", [3, 12])
def test_nothing_covers_anything(plan, count):
    items = [
        {
            "id": f"x{i}",
            "title": f"{i}",
            "start": f"2027-01-05T{9 + i % 5:02}:{i * 13 % 60:02}",
            "end": f"2027-01-05T{10 + i % 7:02}:{i * 7 % 60:02}",
        }
        for i in range(count)
    ]
    _, e = plan('view="day"', items)
    hit = e.evaluate(
        "e => { const R = [...e.root.querySelectorAll('.g .v')].map(n => n.getBoundingClientRect()); return R.flatMap((a, i) => R.slice(i + 1).filter(b => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length; }"
    )
    check("沒有互相蓋住", hit == 0, hit)


def test_all_day_and_overnight(plan):
    _, e = plan()
    check("整天的在上面一列", e.locator(".lane [data-id=e]").count() == 1)
    col = e.locator(".in .g").bounding_box()["width"] / 7
    check("連著三天", abs(e.locator(".lane .v").bounding_box()["width"] - col * 3) < 6)
    check("跨午夜的分在兩天", e.locator(".g [data-id=d]").count() == 2)


def test_drag_moves_across_days(plan):
    page, e = plan()
    x, y, _ = mid(e, ".g [data-id=c]")
    col = e.locator(".in .g").bounding_box()["width"] / 7
    drag(page, x, y, col, 48)
    check(
        "隔天、晚一小時",
        item(e, "c")["start"] == "2027-01-06T13:00" and item(e, "c")["end"] == "2027-01-06T14:00",
        item(e, "c"),
    )
    check("通知外面", page.evaluate("log.at(-1)[1].before.start") == "2027-01-05T12:00")
    e.locator(".undo1").click()
    check("救得回來", item(e, "c")["start"] == "2027-01-05T12:00", item(e, "c"))


def test_drag_edges_change_length(plan):
    page, e = plan()
    x, _, b = mid(e, ".g [data-id=c]")
    drag(page, x, b["y"] + b["height"] - 2, 0, 24)
    check("下緣", item(e, "c")["end"] == "2027-01-05T13:30", item(e, "c"))
    x, _, b = mid(e, ".g [data-id=c]")
    drag(page, x, b["y"] + 2, 0, 200)
    check("不會倒過來", item(e, "c")["start"] == "2027-01-05T13:15", item(e, "c"))


def test_drag_empty_space_adds(plan):
    page, e = plan()
    g = e.locator(".in .g").bounding_box()
    x, y = g["x"] + g["width"] / 14, mid(e, ".g [data-id=c]")[1]
    drag(page, x, y, 0, 72)
    check("名稱等著打", e.evaluate("e => e.root.activeElement.localName") == "input")
    page.keyboard.type("看牙醫")
    page.keyboard.press("Enter")
    new = page.evaluate("log.at(-1)[1]")
    check("加進去", new["type"] == "add" and new["item"]["title"] == "看牙醫", new)
    check("星期一，一個半小時", new["item"]["start"] == "2027-01-04T12:30" and new["item"]["end"] == "2027-01-04T14:00", new)  # fmt: skip


def test_editor_leaves_the_item_visible(plan):
    page, e = plan(width=1300)
    e.locator(".g [data-id=c]").click()
    page.wait_for_timeout(50)
    page.clock.run_for(300)
    a, b = e.locator(".g [data-id=c]").bounding_box(), e.locator("#ed").bounding_box()
    check("在旁邊，不蓋住", b["x"] >= a["x"] + a["width"] or b["x"] + b["width"] <= a["x"], (a, b))
    near = min(abs(b["x"] - a["x"] - a["width"]), abs(a["x"] - b["x"] - b["width"]))
    check("貼著", near <= 8, near)


def test_unnamed_new_one_goes_away(plan):
    page, e = plan()
    e.locator(".nw").click()
    page.clock.run_for(100)
    check("先佔位置", e.locator(".g .v").count() == 6)
    page.keyboard.press("Escape")
    check("Esc 就當沒發生", e.locator(".g .v").count() == 5 and not page.evaluate("log.length"))


def test_drag_stops_when_the_items_change(plan):
    page, e = plan()
    page.evaluate("window.saved = []; w.firstChild.save = async d => { saved.push(d); }; 0")
    x, y, _ = mid(e, ".g [data-id=a]")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 70, steps=5)
    page.evaluate("w.firstChild.items = [{ id: 'n', title: '新的', start: '2027-01-05T12:00', end: '2027-01-05T13:00' }]")  # fmt: skip
    page.clock.run_for(100)
    page.mouse.up()
    page.clock.run_for(100)
    check("不存舊的行程", page.evaluate("[saved, log]") == [[], []], page.evaluate("[saved, log]"))


def test_removed_during_a_long_press(plan):
    page, e = plan(has_touch=True)
    page.evaluate("window.live = new Set(); const a = setInterval, b = clearInterval; window.setInterval = (...v) => { const t = a(...v); live.add(t); return t; }; window.clearInterval = t => { live.delete(t); b(t); };")  # fmt: skip
    x, y, _ = mid(e, ".g [data-id=a]")
    finger = page.context.new_cdp_session(page)
    finger.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})  # fmt: skip
    page.evaluate("w.firstChild.remove()")
    page.clock.run_for(400)
    finger.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    check("沒有留下計時器", page.evaluate("live.size") == 0, page.evaluate("live.size"))


@pytest.mark.parametrize("again", [False, True])
@pytest.mark.parametrize("lock", ["readonly", "disabled"])
@pytest.mark.parametrize("how", ["edit", "carry", "drag", "click"])
def test_locked_midway_saves_nothing(plan, how, lock, again):
    """操作到一半變成唯讀或停用，接下來不管怎麼收尾都不能寫入；馬上又解除也一樣。"""
    page, e = plan()
    page.evaluate("window.saved = []; w.firstChild.save = async d => { saved.push(d); }; 0")
    a, turn = e.locator(".g [data-id=a]"), f"w.firstChild.setAttribute('{lock}', '')"
    x, y, _ = mid(e, ".g [data-id=a]")
    if how == "edit":
        a.press("Enter")
        page.clock.run_for(100)
        e.locator("#ed input").first.fill("改到一半")
    elif how == "carry":
        a.press("Space")
        page.keyboard.press("ArrowDown")
    elif how == "drag":
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x, y + 70, steps=4)
    else:
        page.evaluate(f"w.addEventListener('click', () => {{ {turn}; }}, {{ once: true }})")
        page.mouse.click(x, y)
    if how != "click":
        page.evaluate(turn)
    if again:
        page.evaluate(f"w.firstChild.removeAttribute('{lock}')")
    page.mouse.up()
    page.mouse.click(5, 5)
    page.clock.run_for(200)
    got = page.evaluate("saved.length"), item(e, "a")["title"], item(e, "a")["start"]
    check("什麼都沒存", got == (0, "週會", "2027-01-05T10:00"), got)
    check("編輯框沒有開著", not e.locator("#ed").is_visible())


def test_disabled_while_adding_leaves_nothing_behind(plan):
    page, e = plan()
    hint, x, y = e.locator(".f .m").inner_text(), *mid(e, ".g [data-id=c]")[:2]
    page.mouse.move(x, y + 90)
    page.mouse.down()
    page.mouse.move(x, y + 150, steps=4)
    page.evaluate("w.firstChild.setAttribute('disabled', '')")
    page.mouse.up()
    page.evaluate("w.firstChild.removeAttribute('disabled')")
    page.clock.run_for(100)
    ids = e.locator(".g .v").evaluate_all("L => [...new Set(L.map(v => v.dataset.id))].sort()")
    check("沒有留下畫到一半的行程", ids == ["a", "b", "c", "d"], ids)
    check("把手與說明都回來了", e.locator(".g [data-id=a] .hb").count() == 1 and e.locator(".f .m").inner_text() == hint)  # fmt: skip


def test_disabled_blocks_the_undo_key(plan):
    page, e = plan('view="week" why="同步中"')
    e.locator(".g [data-id=a]").press("Delete")
    page.evaluate("log.length = 0; w.firstChild.setAttribute('disabled', '')")
    e.locator(".why").focus()
    page.keyboard.press("Control+z")
    check("停用時不復原", page.evaluate("log") == [] and item(e, "a") is None, page.evaluate("log"))


def test_readonly_offers_no_way_to_change(plan):
    page, e = plan()
    hint = e.locator(".f .m").inner_text()
    e.locator(".g [data-id=a]").press("Delete")
    page.evaluate("log.length = 0; w.firstChild.setAttribute('readonly', '')")
    check("沒有新增與復原", not e.locator(".nw").is_visible() and not e.locator(".undos").is_visible())  # fmt: skip
    e.locator(".pv").focus()
    page.keyboard.press("Control+z")
    check("快捷鍵也不能復原", page.evaluate("log") == [], page.evaluate("log"))
    page.evaluate("w.firstChild.removeAttribute('readonly')")
    check("解除後又說明怎麼操作", hint and e.locator(".f .m").inner_text() == hint, hint)


def test_small_month_still_says_the_names(plan):
    page, _ = plan('view="month"', width=340)
    check("色塊唸得出名稱與時間", page.get_by_role("button", name="週會 ，1 月 5 日").count() == 1)


def test_let_go_midway_puts_it_back(plan):
    page, e = plan()
    x, y, _ = mid(e, ".g [data-id=c]")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 100, steps=3)
    page.evaluate(
        "dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true }))"
    )
    check("回到原位", item(e, "c")["start"] == "2027-01-05T12:00")
    check("畫面也是", abs(mid(e, ".g [data-id=c]")[1] - y) < 1)
    page.mouse.up()


def test_keyboard_picks_up_and_drops(plan):
    page, e = plan()
    key = page.keyboard.press
    e.locator(".g [data-id=c]").focus()
    for k in ("Space", "ArrowDown", "ArrowDown", "ArrowRight", "Shift+ArrowDown"):
        key(k)
    check("唸得出在哪裡", "1 月 6 日 星期三 12:30 到 13:45" in e.locator(".live").inner_text(), e.locator(".live").inner_text())  # fmt: skip
    check("放下前還沒改", item(e, "c")["start"] == "2027-01-05T12:00")
    key("Space")
    check("放下", (item(e, "c")["start"], item(e, "c")["end"]) == ("2027-01-06T12:30", "2027-01-06T13:45"), item(e, "c"))  # fmt: skip
    check("焦點還在它身上", e.evaluate("e => e.root.activeElement.dataset.id") == "c")
    key("Space")
    key("ArrowUp")
    key("Escape")
    check("Esc 放回去", item(e, "c")["start"] == "2027-01-06T12:30")
    key("Delete")
    check("刪掉", item(e, "c") is None)
    check("焦點到隔壁", e.evaluate("e => e.root.activeElement.dataset.id") in "abcd")
    key("Control+z")
    check("Ctrl+Z 救回來", item(e, "c") is not None)


def test_keyboard_edits_the_time(plan):
    page, e = plan()
    e.locator(".g [data-id=c]").focus()
    page.keyboard.press("Enter")
    page.clock.run_for(100)
    start = e.locator("curio-datetime.a input[id=i]")
    start.fill("2027-01-08 09:00")
    start.press("Tab")
    e.locator("#ed [type=submit]").click()
    check("結束跟著移，長度不變", (item(e, "c")["start"], item(e, "c")["end"]) == ("2027-01-08T09:00", "2027-01-08T10:00"), item(e, "c"))  # fmt: skip
    e.locator(".g [data-id=c]").click()
    page.clock.run_for(100)
    e.locator("curio-datetime.z input[id=i]").fill("2027-01-08 08:00")
    e.locator("curio-datetime.z input[id=i]").press("Tab")
    e.locator("#ed [type=submit]").click()
    check("結束早於開始就說", "結束要比開始晚" in e.locator(".em").inner_text())
    check("沒有存", item(e, "c")["end"] == "2027-01-08T10:00")


def test_failed_save_goes_back(plan):
    page, e = plan()
    e.evaluate("e => { e.save = async () => { throw new Error('伺服器忙線中'); }; }")
    x, y, _ = mid(e, ".g [data-id=c]")
    drag(page, x, y, 0, 48)
    check("放回原位", lambda: item(e, "c")["start"] == "2027-01-05T12:00")
    check("寫出原因", "伺服器忙線中" in e.locator(".f small.m").inner_text())


def test_late_failure_keeps_the_newer_change(plan):
    page, e = plan()
    e.evaluate(
        "e => { window.jobs = []; e.save = () => new Promise((ok, no) => jobs.push([ok, no])); }"
    )
    for _ in range(2):
        x, y, _ = mid(e, ".g [data-id=c]")
        drag(page, x, y, 0, 48)
    page.evaluate("jobs[1][0]()")
    page.evaluate("jobs[0][1](new Error('逾時'))")
    page.clock.run_for(50)
    check("後來那次留著", item(e, "c")["start"] == "2027-01-05T14:00", item(e, "c"))
    check("還是說上一次沒存", "逾時" in e.locator(".f small.m").inner_text())


def test_times_that_do_not_exist(plan):
    items = [
        {"id": "x", "title": "壞的", "start": "2027-01-05T25:30", "end": "2027-01-05T26:00"},
        {"id": "y", "title": "結束壞", "start": "2027-01-05T10:00", "end": "2027-01-05T24:30"},
        {"id": "z", "title": "到半夜", "start": "2027-01-05T22:00", "end": "2027-01-05T24:00"},
    ]
    _, e = plan('view="week"', items)
    check("不存在的時間不放", [x["id"] for x in e.evaluate("e => e.get()")] == ["z"])
    check("24:00 是當天結尾", item(e, "z")["end"] == "2027-01-06T00:00", item(e, "z"))


def test_month_view(plan):
    page, e = plan('view="month"')
    check("六週", e.locator(".mo .d").count() == 42)
    x, y, _ = mid(e, ".mo [data-id=e]")
    drag(page, x, y, 0, e.locator(".mo .d").first.bounding_box()["height"])
    check("往下一列就是下週", (item(e, "e")["start"], item(e, "e")["end"]) == ("2027-01-14", "2027-01-16"), item(e, "e"))  # fmt: skip
    more = e.locator(".mo .more")
    check("放不下的寫還有幾個", "還有" in more.first.inner_text())
    more.first.click()
    check("點進那一天", e.locator("h3").inner_text().startswith("2027 年 1 月 5 日"))


CORNERS = "n => { const s = getComputedStyle(n); return [s.borderStartStartRadius, s.borderStartEndRadius].map(parseFloat); }"


@pytest.mark.parametrize(("view", "box"), [("month", ".mo"), ("week", ".lane")])
def test_long_items_stay_square_where_they_go_on(plan, view, box):
    items = [
        {"id": "x", "title": "跨兩週", "start": "2027-01-08", "end": "2027-01-12"},
        {"id": "y", "title": "另一件", "start": "2027-01-09", "end": "2027-01-13"},
    ]
    page, e = plan(f'view="{view}" date="2027-01-08"', items)
    for k in "xy":
        parts = e.locator(f"{box} [data-id={k}]")
        left, right = parts.first.evaluate(CORNERS)
        check(f"{k} 開頭圓、右緣接到下週是直的", left > 0 and right == 0, (left, right))
    if view == "week":
        e.locator(".nx").click()
        page.clock.run_for(100)
    left, right = e.locator(f"{box} [data-id=x]").last.evaluate(CORNERS)
    check("接續的左緣直、結尾圓", left == 0 and right > 0, (left, right))


@pytest.mark.parametrize("zone", ["Asia/Taipei", "America/New_York"])
def test_wall_clock_in_every_timezone(plan, zone):
    items = [
        {"id": "a", "title": "一早", "start": "2027-03-14T09:00", "end": "2027-03-14T10:00"},
        {"id": "b", "title": "整天", "start": "2027-03-14", "end": "2027-03-14"},
        {"id": "n", "title": "跨年", "start": "2027-12-31T23:00", "end": "2028-01-01T01:00"},
        {"id": "l", "title": "閏日", "start": "2028-02-29", "end": "2028-03-01"},
    ]
    page, e = plan('view="day" date="2027-03-14"', items, zone)
    g = e.locator(".in .g").bounding_box()
    check("夏令時間那天也在九點", abs(mid(e, ".g [data-id=a]")[2]["y"] - g["y"] - 9 * 48 - 1) < 1.5)
    check("整天只在這一天", e.locator(".lane [data-id=b]").count() == 1)
    e.locator(".sc").evaluate("n => { n.scrollTop = 0; }")
    x, y, _ = mid(e, ".g [data-id=a]")
    drag(page, x, y, 0, -48 * 7)
    check("往前拖過凌晨也不歪", item(e, "a")["start"] == "2027-03-14T02:00", item(e, "a"))
    e.evaluate("e => e.setAttribute('date', '2028-01-01')")
    check("跨年的後半段", e.locator(".g [data-id=n]").count() == 1)
    e.evaluate("e => e.setAttribute('date', '2028-03-01')")
    check("閏日接到三月一日", e.locator(".lane [data-id=l]").count() == 1)


def test_now_line_moves(plan):
    page, e = plan('view="day"')
    top = "e => parseFloat(e.root.querySelector('.nl').style.top)"
    check("十點", e.evaluate(top) == 480, e.evaluate(top))
    page.clock.set_fixed_time(NOW + datetime.timedelta(minutes=30))
    page.clock.run_for(61_000)
    check("半小時後", e.evaluate(top) == 504, e.evaluate(top))
    e.locator(".nx").click()
    check("別天沒有", e.locator(".nl").count() == 0)


@pytest.mark.parametrize(("width", "view"), [(320, "day"), (390, "day"), (1200, "week")])
def test_view_follows_the_width(plan, width, view):
    page, e = plan("", width=width)
    check("預設檢視", e.locator(f".body.{view}").count() == 1)
    check("沒有橫向捲動", page.evaluate("document.documentElement.scrollWidth") <= width)


def test_touch_hold_then_drag(plan):
    page, e = plan("", width=390, has_touch=True)
    cdp = page.context.new_cdp_session(page)
    g = e.locator(".in .g").bounding_box()
    x, y = g["x"] + 100, mid(e, ".sc")[1] + 60

    def touch(kind, *p):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": p[0], "y": p[1]}] if p else []})  # fmt: skip

    touch("touchStart", x, y)
    for i in range(1, 8):
        touch("touchMove", x, y - i * 12)
    touch("touchEnd")
    page.clock.run_for(400)
    check("直接滑是捲動，不會新增", e.locator("#ed").evaluate("n => !n.matches(':popover-open')"))
    touch("touchStart", x, y)
    page.clock.run_for(260)
    for i in range(1, 6):
        touch("touchMove", x, y + i * 12)
    touch("touchEnd")
    page.clock.run_for(200)
    check("按住再拖就新增", e.locator("#ed").evaluate("n => n.matches(':popover-open')"))


def test_readonly_only_looks(plan):
    page, e = plan('view="week" readonly')
    x, y, _ = mid(e, ".g [data-id=c]")
    drag(page, x, y, 0, 100)
    check("拖不動", item(e, "c")["start"] == "2027-01-05T12:00")
    e.locator(".nx").click()
    check("翻頁照樣能用", page.evaluate("log.some(x => x[0] === 'navigate')"))
