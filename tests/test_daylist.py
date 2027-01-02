"""今日清單：現在輪到什麼、空檔、重疊與跨午夜、勾選、刪除與復原。"""

import json
from itertools import pairwise

import pytest
from conftest import files_of
from support import check


def on(start, end, title, day=5, **more):
    """1 月 day 日的一件事；end 比 start 早就是到隔天。"""
    till = day + (end <= start)
    return {"id": title, "title": title, "start": f"2027-01-{day:02d}T{start}", "end": f"2027-01-{till:02d}T{end}", **more}  # fmt: skip


DAY = [
    on("09:00", "10:00", "站會"),
    on("10:00", "11:00", "寫企劃", steps=["整理", {"title": "方案", "done": True}]),
    on("11:45", "12:45", "午餐"),
    on("13:00", "14:00", "對稿"),
]


@pytest.fixture
def today(open_page, site):
    """today('10:20', items) 在 1 月 5 日的那個時刻打開。"""

    def open_(at, items=DAY, attrs="", zone="Asia/Taipei", **options):
        page = open_page(viewport={"width": 760, "height": 900}, timezone_id=zone, **options)
        page.clock.install()
        page.clock.set_fixed_time(f"2027-01-05T{at}:00+08:00")
        files = ("effects/core.js", "components/ui.js", *files_of("daylist"))
        data = json.dumps({"items": items}, ensure_ascii=False)
        body = f"<!doctype html><meta charset=utf-8><style>body{{margin:16px}}</style><curio-daylist {attrs}><script type=application/json>{data}</script></curio-daylist>"
        body += "".join(f"<script src={f}></script>" for f in files)
        body += "<script>window.log = []; for (const t of ['change', 'add']) addEventListener(t, e => log.push([t, e.detail]))</script>"
        page.route("**/_day.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_day.html")
        page.clock.run_for(100)
        return page, page.locator("curio-daylist")

    return open_


def go(page, at, day=5):
    page.clock.set_fixed_time(f"2027-01-{day:02d}T{at}:00+08:00")
    page.clock.run_for(61_000)


def rows(e):
    """每一列的第一行字；正在做的前面加 *。"""
    return e.evaluate("e => [...e.root.querySelectorAll('ol>li:not(.out)')].map(li => (li.classList.contains('on') ? '*' : '') + li.querySelector('.t,.w').textContent.trim())")  # fmt: skip


def now(e):
    return e.locator(".on .lf").all_inner_texts()


def log(page):
    return page.evaluate("log.splice(0)")


def test_the_current_one_is_big_and_says_how_long_is_left(today):
    page, e = today("10:20")
    check("照時間排，空檔也列", rows(e) == ["站會", "*寫企劃", "午餐前有 45 分空檔", "午餐", "對稿"], rows(e))  # fmt: skip
    check("到幾點、還有多久", now(e) == ["到 11:00，還有 40 分"], now(e))
    size = (
        "e => [...e.root.querySelectorAll('.t')].map(n => parseFloat(getComputedStyle(n).fontSize))"
    )
    sizes = e.evaluate(size)
    check("只有正在做的放大", sizes[1] > 20 and max(sizes[:1] + sizes[2:]) < 17, sizes)
    check("過了沒勾的會說", "還沒勾" in e.locator("ol>li").first.inner_text())
    go(page, "10:45")
    check("自己倒數", now(e) == ["到 11:00，還有 15 分"], now(e))


def test_moves_on_by_itself(today):
    page, e = today("10:20")
    go(page, "11:20")
    page.clock.run_for(400)
    check("中間空著就說離下一件多久", rows(e)[2] == "再 25 分就是午餐", rows(e))
    go(page, "11:45")
    page.clock.run_for(400)
    check("換下一件", rows(e) == ["站會", "寫企劃", "*午餐", "對稿"], rows(e))
    check("報讀換誰了", e.locator(".sr[role=status]").inner_text() == "現在輪到午餐，到 12:45")
    go(page, "14:00")
    check("都過了但沒勾完", rows(e)[-1] == "排好的時間都過了", rows(e))
    for box in e.locator(".ck input").all():
        box.check(force=True)
    page.clock.run_for(400)
    check("全部做完", rows(e)[-1] == "4 件都做完了", rows(e))


@pytest.mark.parametrize(
    ("at", "row"),
    [("11:45", "*午餐"), ("11:05", "現在有 40 分空檔"), ("14:30", "排好的時間都過了")],
)
def test_height_changes_smoothly(today, at, row):
    """換下一件、補上「現在」那一列時，高度要一路變過去，不能一下子跳。"""
    page, e = today("10:59")
    page.clock.resume()
    page.evaluate("() => { const e = document.querySelector('curio-daylist'); window.H = []; const t = () => { H.push([[...e.root.querySelectorAll('ol>li')].map(li => li.dataset.k + li.className).join(), e.offsetHeight]); requestAnimationFrame(t); }; requestAnimationFrame(t); }")  # fmt: skip
    page.wait_for_timeout(50)
    page.clock.set_system_time(f"2027-01-05T{at}:00+08:00")
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(900)
    seen = page.evaluate("H")
    check("真的換了", row in rows(e) and seen[0][1] != seen[-1][1], (rows(e), seen[0], seen[-1]))
    # 列增減或換狀態的那一格，高度要接得上前一格
    jump = max(abs(b[1] - a[1]) for a, b in pairwise(seen) if b[0] != a[0])
    check("換的那一刻高度接得上", jump < 30, jump)


def test_gap_hands_over_what_duration_needs(today):
    page, e = today("10:20")
    e.locator(".g .add").click()
    want = {"start": "2027-01-05T11:00", "end": "2027-01-05T11:45", "minutes": 45, "around": {"at": "11:00", "before": ["寫企劃", "11:00"], "after": ["午餐", "11:45"]}}  # fmt: skip
    check("帶開始時間與長度", log(page) == [["add", want]], want)
    go(page, "11:07")
    e.locator(".f0 .add").click()
    got = log(page)[0][1]
    check("現在就是空檔：從下一個五分算起", got["start"].endswith("11:10") and got["minutes"] == 35, got)  # fmt: skip
    e.evaluate("e => e.setAttribute('gap', '60')")
    page.clock.run_for(300)
    check("空檔太短就不列", "現在有" not in "".join(rows(e)) and e.locator(".add").count() == 0, rows(e))  # fmt: skip


def test_odd_days(today):
    _, e = today("10:20", [on("10:00", "11:00", "週會"), on("10:10", "12:00", "訪談")])
    check("重疊的都放大", rows(e) == ["*週會", "*訪談"] and len(now(e)) == 2, rows(e))
    _, e = today("00:30", [on("23:00", "01:30", "夜車", 4), on("23:00", "01:30", "回程")])
    check("昨晚開始的還在做", rows(e)[0] == "*夜車" and now(e) == ["到 01:30，還有 1 小時"], (rows(e), now(e)))  # fmt: skip
    check("到隔天的寫明", "23:00–隔天 01:30" in e.locator("ol>li").last.inner_text().replace("\u2060", ""))  # fmt: skip
    page, e = today("10:20", [])
    check("整天沒事", rows(e) == ["今天沒有排事"], rows(e))
    e.locator(".add").click()
    got = log(page)[0][1]
    check("從現在排一小時", got["start"].endswith("10:20") and got["minutes"] == 60 and "after" not in got["around"], got)  # fmt: skip
    _, e = today("10:20", [{"title": "出差", "start": "2027-01-04", "end": "2027-01-06"}, {"title": "壞的", "start": "亂寫"}])  # fmt: skip
    check("整天的放最上面，看不懂的略過", rows(e) == ["出差", "現在沒有排事"], rows(e))
    _, e = today("10:20", [on("10:20", "24:00", "值班")])
    check("到午夜", now(e) == ["到 24:00，還有 13 小時 40 分"], now(e))


def test_other_days_have_no_now(today):
    _, e = today("10:20", [on("09:00", "10:00", "甲", 6), on("11:00", "12:00", "乙", 6)], "date=2027-01-06")  # fmt: skip
    check("明天只列空檔", rows(e) == ["甲", "乙前有 1 小時空檔", "乙"], rows(e))
    _, e = today("10:20", [on("09:00", "10:00", "甲", 4), on("11:00", "12:00", "乙", 4)], "date=2027-01-04")  # fmt: skip
    check("過去的不列空檔", rows(e) == ["甲", "乙"], rows(e))


def test_done_steps_and_undo(today):
    page, e = today("10:20")
    e.locator(".on .s label").first.click()
    kind, got = log(page)[0]
    check("勾步驟", kind == "change" and got["type"] == "step" and got["item"]["steps"] == [{"title": "整理", "done": True}, {"title": "方案", "done": True}], got)  # fmt: skip
    e.locator(".on .ck").click()
    page.clock.run_for(400)
    check("勾完就收起來", rows(e)[1] == "寫企劃" and e.locator("small").first.inner_text() == "完成 1／4 件", rows(e))  # fmt: skip
    check("後面補上現在", rows(e)[2] == "現在有 1 小時 25 分空檔", rows(e))
    log(page)
    e.locator("[aria-label='刪除「午餐」']").click()
    page.clock.run_for(400)
    focus = "e => e.root.activeElement.getAttribute('aria-label')"
    check("焦點到下一件", e.evaluate(focus) == "刪除「對稿」", e.evaluate(focus))
    check("說刪了哪一件", log(page)[0][1]["type"] == "remove")
    e.locator("[aria-label='刪除「對稿」']").click()
    check("最後一件刪掉就到復原", "復原「對稿」" in e.evaluate(focus), e.evaluate(focus))
    e.locator(".undoall").click()
    page.clock.run_for(400)
    check("兩件都回來", [r for r in rows(e) if "空檔" not in r] == ["站會", "寫企劃", "午餐", "對稿"], rows(e))  # fmt: skip


def test_readonly_and_midnight(today):
    page, e = today("23:58", [*DAY, on("09:00", "10:00", "明早", 6)], "readonly")
    check("唯讀沒有新增和刪除", e.locator("button:visible").count() == 0)
    check("唯讀勾不動", e.locator(".ck input").first.is_disabled())
    go(page, "00:05", 6)
    check("過午夜換成新的一天", e.locator(".h b").inner_text() == "1 月 6 日 星期三" and "明早" in rows(e), rows(e))  # fmt: skip


def test_clock_change_days(today):
    """紐約 3 月 14 日跳過兩點：時間照牆上的鐘寫，不差一小時。"""
    page, e = today("10:20", [{"title": "早班", "start": "2027-03-14T01:00", "end": "2027-03-14T05:00"}], zone="America/New_York")  # fmt: skip
    page.clock.set_fixed_time("2027-03-14T03:30:00-04:00")
    page.clock.run_for(3_700_000)
    check("還有一小時半", now(e) == ["到 05:00，還有 1 小時 30 分"], (now(e), rows(e)))


def test_gap_times_are_plain_for_duration(today):
    """12 小時制顯示，交出去的時間照樣是 24 小時制，duration 才讀得懂。"""
    page, e = today("10:20", [on("10:00", "11:00", "站會"), on("12:00", "13:00", "午餐")], "hours=12")  # fmt: skip
    e.locator(".g .add").click()
    want = {"at": "11:00", "before": ["站會", "11:00"], "after": ["午餐", "12:00"]}
    got = log(page)[0][1]["around"]
    check("交出去的時間", got == want, got)


def test_reconnect_keeps_what_was_done(today):
    page, e = today("10:20")
    e.locator(".on .s label").first.click()
    e.locator("[aria-label='刪除「午餐」']").click()
    page.clock.run_for(400)
    now = rows(e)
    page.evaluate("async () => { const e = document.querySelector('curio-daylist'); e.remove(); await new Promise(r => setTimeout(r)); document.body.append(e); }")  # fmt: skip
    page.clock.run_for(100)
    check("拔掉再接回，樣子一樣", rows(e) == now, (now, rows(e)))
    check("步驟也還在", e.locator(".on .s input:checked").count() == 2)
    items = e.evaluate("e => e.items.map(x => x.title)")
    check("讀得到目前的內容", items == ["站會", "寫企劃", "對稿"], items)


def test_focus_stays_when_the_time_is_up(today):
    page, e = today("10:59", [on("10:00", "11:00", "寫企劃", steps=["整理"]), on("11:00", "12:00", "週會")])  # fmt: skip
    e.locator(".on .s input").focus()
    go(page, "11:00")
    page.clock.run_for(400)
    check("換成下一件", rows(e) == ["寫企劃", "*週會"], rows(e))
    focus = e.evaluate("e => e.root.activeElement?.getAttribute('aria-label')")
    check("焦點留在剛剛那一件", focus == "完成「寫企劃」", focus)


def test_any_id_works(today):
    page, e = today("10:20", [{**on("08:00", "09:00", "甲"), "id": "now"}, {**on("12:00", "13:00", "乙"), "id": "now"}])  # fmt: skip
    first = rows(e)
    for at in ("10:21", "10:22", "10:23"):
        go(page, at)
    page.clock.run_for(400)
    check("每件只列一次", len(rows(e)) == len(first) == 3, rows(e))


def test_items_keep_their_own_shape(today):
    """讀回來的資料只有動過的那件變了，編號還是原本的型別。"""
    page, e = today("10:20", [{**DAY[1], "id": 1}, {**DAY[0], "id": 2, "start": "2027-01-06T09:00", "end": "2027-01-06T10:00", "room": "三樓"}])  # fmt: skip
    was = e.evaluate("e => e.items")
    e.locator(".on .ck").click()
    got = e.evaluate("e => e.items")
    check("沒動過的一模一樣", got[1] == was[1], got[1])
    check("動過的編號不變", got[0]["id"] == 1 and got[0]["done"], got[0])
    check("事件帶的也是", log(page)[0][1]["item"]["id"] == 1)
