"""AI 工作介面第二批：核准、計畫、變更紀錄、放手程度、上下文、離開期間。"""

import pytest
from support import check
from test_data import blank as blank


@pytest.fixture
def put(blank):
    """放上元件並換資料；回傳頁面、元件、收到的事件。"""

    def open_(name, data=None, events=(), attrs="", setup="", clock=False):
        page, errors = blank(name)
        if clock:
            page.clock.install()
        page.evaluate(
            """([n, data, E, attrs, setup]) => { document.body.innerHTML = `<div style="width:420px"><curio-${n} ${attrs}></curio-${n}></div>`; const e = document.querySelector('curio-' + n); window.log = []; for (const k of E) e.addEventListener(k, v => log.push([k, v.detail]));
              if (setup) eval(setup)(e); if (data) e[data[0]] = data[1]; }""",
            [name, data, list(events), attrs, setup],
        )
        (page.clock.run_for if clock else page.wait_for_timeout)(200)
        check("沒有錯誤", not errors, errors)
        return page, page.locator(f"curio-{name}"), lambda: page.evaluate("log")

    return open_


# ---------- 核准 ----------

ASK = [
    {"id": "low", "who": "工程", "what": "關掉測試機", "risk": "low", "since": 0},
    {"id": "mid", "who": "客服", "what": "寄信", "effect": "寄給 20 人", "risk": "mid", "text": "原本的信"},
    {"id": "high", "who": "財務", "what": "付款", "risk": "high", "why": "收不回來"},
]  # fmt: skip


def test_approvals_one_at_a_time_dangerous_first(put):
    page, e, log = put("approvals", ["items", ASK], ["decide"], clock=True)
    check("危險的先", e.locator(".k:not([inert]) h3").inner_text() == "付款")
    check("誰、等多久", "財務" in e.locator(".w").inner_text())
    e.locator(".ok").click()
    check("還沒送出", log() == [])
    page.clock.run_for(3_000)
    e.locator(".un").click()
    check("反悔後回到最上面", e.locator(".k:not([inert]) h3").inner_text() == "付款")
    page.clock.run_for(9_000)
    check("反悔是真的沒做", log() == [])
    e.locator(".k:not([inert]) .no").click()
    page.clock.run_for(5_200)
    check(
        "時間到才送", [x[1]["id"] for x in log()] == ["high"] and log()[0][1]["choice"] == "reject"
    )
    check("送出後沒有反悔", not e.locator(".un").is_visible())


def test_approvals_edit_then_approve(put):
    _page, e, log = put("approvals", ["items", ASK[1:2]], ["decide"], attrs="grace=0")
    e.locator(".ed").click()
    e.locator("textarea").fill("改過的信")
    e.locator(".ok").click()
    check("送出改過的", lambda: log()[0][1]["text"] == "改過的信", log())
    check("處理完一句話", "都處理完了" in e.locator(".k").first.inner_text())


def test_approvals_timeout_rejects(put):
    page, _e, log = put(
        "approvals", None, ["decide"], clock=True,
        setup="e => { e.items = [{ id: 'x', what: '發布', expires: Date.now() + 60e3 }]; }",
    )  # fmt: skip
    page.clock.run_for(70_000)
    got = log()
    check("逾時當作拒絕", got and got[0][1]["choice"] == "reject" and got[0][1]["timeout"], got)


def test_approvals_new_request_does_not_swap_under_the_finger(put):
    _page, e, _ = put("approvals", ["items", ASK[:1]])
    e.locator(".ok").focus()
    e.evaluate("e => e.add({ id: 'n', what: '更急的', risk: 'high' })")
    check("正要按的不換掉", e.locator(".k:not([inert]) h3").inner_text() == "關掉測試機")
    check("數量有更新", "2" in e.locator(".ct").inner_text())


# ---------- 計畫 ----------

STEPS = [
    {"id": "a", "name": "讀檔"},
    {"id": "b", "name": "整理", "needs": ["a"]},
    {"id": "c", "name": "寄出", "needs": ["b"]},
    {"id": "d", "name": "記帳"},
]


RUN = "(e => { window.ran = []; e.run = s => new Promise(r => { ran.push(s.name); window.next = r; }); })"


def names(e):
    return e.locator("li textarea").evaluate_all("L => L.map(i => i.value)")


def test_plan_edit_before_running(put):
    page, e, log = put("plan", ["items", STEPS], ["change"])
    e.locator("li textarea").nth(3).fill("記到帳本")
    page.keyboard.press("Enter")
    check("改名", lambda: log()[-1][1]["steps"][3]["name"] == "記到帳本")
    e.locator(".n").nth(3).focus()
    page.keyboard.press("ArrowUp")
    check("換順序", names(e) == ["讀檔", "整理", "記到帳本", "寄出"], names(e))
    e.locator(".in").nth(0).focus()
    page.keyboard.press("Enter")
    page.keyboard.type("檢查格式")
    page.keyboard.press("Enter")
    check("插入", names(e)[1] == "檢查格式", names(e))
    e.locator(".rm").nth(1).click()
    check("沒人用到的直接刪", lambda: len(names(e)) == 4)
    e.locator(".rm").nth(0).click()
    ask = e.locator(".ask")
    check("提醒誰要用到", "整理" in ask.inner_text() and "寄出" in ask.inner_text())
    ask.get_by_role("button", name="先不刪").click()
    check("留著", len(names(e)) == 4)
    e.locator(".rm").nth(0).click()
    e.get_by_role("button", name="一起刪掉").click()
    check("一起刪", lambda: names(e) == ["記到帳本"], lambda: names(e))


def test_plan_names_wrap_instead_of_being_cut(put):
    page, e, _ = put("plan")
    page.evaluate("document.body.firstChild.style.width = '272px'")
    rows = "e => [...e.root.querySelectorAll('li textarea')].map(t => [t.clientHeight, t.scrollHeight, t.scrollWidth - t.clientWidth])"
    check("變窄後長高，整個名稱都在", lambda: all(h >= s and w <= 0 for h, s, w in e.evaluate(rows)) and max(h for h, _, _ in e.evaluate(rows)) > 50, lambda: e.evaluate(rows))  # fmt: skip
    e.locator(".add").click()
    check("新增那一列的提示也看得完", lambda: all(h >= s for h, s, _ in e.evaluate(rows)), lambda: e.evaluate(rows))  # fmt: skip
    page.evaluate("document.body.firstChild.style.width = '420px'")
    check("變寬後縮回一行", lambda: all(h < 50 for h, _, _ in e.evaluate(rows)), lambda: e.evaluate(rows))  # fmt: skip


def test_plan_name_stays_one_line_of_text(put):
    page, e, log = put("plan", ["items", STEPS], ["change"])
    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
    first = e.locator("li textarea").first
    first.evaluate("t => { t.focus(); t.select(); }")
    page.evaluate("navigator.clipboard.writeText('找出\\r\\n照片\\n和影片')")
    page.keyboard.press("Control+v")
    check(
        "貼進來的換行變成空格", lambda: first.input_value() == "找出 照片 和影片", first.input_value
    )
    page.keyboard.press("Control+z")
    check("復原就回到原本", first.input_value() == "讀檔", first.input_value())
    first.evaluate("t => t.select()")
    keys = page.context.new_cdp_session(page)
    keys.send("Input.imeSetComposition", {"text": "中文", "selectionStart": 2, "selectionEnd": 2})
    page.keyboard.press("Enter")
    check("選字的 Enter 不算改好", not log(), log())
    keys.send("Input.insertText", {"text": "中文"})
    page.keyboard.press("Enter")
    check("名稱只有選到的字", lambda: names(e)[0] == "中文" and log()[-1][1]["steps"][0]["name"] == "中文", lambda: names(e))  # fmt: skip


def test_plan_wrong_order_cannot_start(put):
    page, e, _ = put("plan", ["items", STEPS])
    e.locator(".n").nth(0).focus()
    page.keyboard.press("ArrowDown")
    check("說明要排在誰後面", "後面" in e.locator("li").nth(0).inner_text())
    check("不能開始", e.locator(".go").is_disabled())


def test_plan_drag(put):
    page, e, _log = put("plan", ["items", STEPS], ["change"])
    a, b = e.locator(".n").nth(3).bounding_box(), e.locator(".n").nth(0).bounding_box()
    page.mouse.move(a["x"] + 14, a["y"] + 14)
    page.mouse.down()
    page.mouse.move(a["x"] + 14, b["y"] + 4, steps=14)
    page.mouse.up()
    check("拖到最前面", lambda: names(e) == ["記帳", "讀檔", "整理", "寄出"], lambda: names(e))
    check("位置歸位", e.locator("li").evaluate_all("L => L.every(l => !l.style.translate)"))


def test_plan_drag_past_a_tall_step(put):
    long = [{"id": "a", "name": "名稱很長的步驟" * 9}, *({"id": i, "name": i} for i in "bcd")]
    page, e, _ = put("plan", ["items", long])
    knob = e.locator(".n")
    order = "e => [...e.root.querySelectorAll('li')].map(l => l.dataset.k).join('')"
    for start, end, want in ((0, 1, "bacd"), (1, 0, "abcd"), (3, 0, "dabc")):
        a, b = knob.nth(start).bounding_box(), knob.nth(end).bounding_box()
        x = a["x"] + 14
        page.mouse.move(x, a["y"] + 14)
        page.mouse.down()
        page.mouse.move(x, b["y"] + 14, steps=12)
        page.mouse.up()
        page.wait_for_timeout(300)
        check("放在把手指到的那一列", e.evaluate(order) == want, (want, e.evaluate(order)))


def test_plan_running_step_survives_an_empty_name(put):
    page, e, log = put("plan", ["items", STEPS[:2]], ["step", "finish"], setup=RUN)  # fmt: skip
    e.locator(".go").click()
    e.locator("li textarea").nth(1).fill("")
    page.evaluate("next()")
    check("第二步在跑", lambda: e.locator("li").nth(1).get_attribute("class") == "s run lock")
    page.keyboard.press("Tab")
    page.evaluate("next()")
    check("做完了，步驟還在，名稱也還在", lambda: log()[-1][0] == "finish" and names(e) == ["讀檔", "整理"], lambda: (names(e), log()))  # fmt: skip


def test_plan_readonly(put):
    page, e, log = put("plan", ["items", STEPS], ["change"], attrs="readonly")
    locked = "e => [...e.root.querySelectorAll('li')].every(l => l.querySelector('textarea').readOnly && l.querySelector('.n').disabled)"
    check("名稱與順序都鎖住", e.evaluate(locked))
    check("沒有新增與刪除", not e.locator(".add").is_visible() and not e.locator(".rm").first.is_visible())  # fmt: skip
    check("還是能執行", e.locator(".go").is_enabled())
    e.evaluate("e => e.removeAttribute('readonly')")
    first = e.locator("li textarea").first
    first.fill("改到一半")
    e.evaluate("e => e.setAttribute('readonly', '')")
    page.keyboard.press("Tab")
    check("改到一半變唯讀就放回原本", names(e)[0] == "讀檔" and not log(), (names(e), log()))
    check("又鎖住了", e.evaluate(locked))
    e.evaluate("e => e.removeAttribute('readonly')")
    e.locator(".add").click()
    page.keyboard.type("還沒加好")
    e.evaluate("e => e.setAttribute('readonly', '')")
    check("還沒加好的那一步拿掉", names(e) == ["讀檔", "整理", "寄出", "記帳"], names(e))


def test_plan_readonly_keeps_a_step_that_came_without_a_name(put):
    _, e, _ = put("plan", ["items", [STEPS[0], {"id": "x", "name": ""}, STEPS[3]]])
    e.locator("li textarea").nth(1).fill("打到一半")
    e.evaluate("e => e.setAttribute('readonly', '')")
    check("步驟還在，名稱放回原本的空白", names(e) == ["讀檔", "", "記帳"], names(e))


def test_plan_works_again_after_disabled(put):
    page, e, log = put("plan", ["items", STEPS], ["change"], attrs="disabled")
    e.evaluate("e => e.removeAttribute('disabled')")
    e.locator("li textarea").first.fill("改好的")
    page.keyboard.press("Enter")
    check("解除停用就能改", lambda: log() and names(e)[0] == "改好的", lambda: names(e))
    e.locator(".rm").nth(1).click()
    check("先問", e.locator(".ask").is_visible())
    e.evaluate("e => { e.setAttribute('disabled', ''); e.removeAttribute('disabled'); }")
    check("停用過就不再問", e.locator(".ask").count() == 0)


def test_plan_runs_in_the_order_it_had_before_an_unfinished_drag(put):
    page, e, log = put("plan", ["items", STEPS[:3]], ["change"], setup=RUN)
    e.locator(".go").click()
    a, b = (e.locator(".n").nth(i).bounding_box() for i in (2, 1))
    page.mouse.move(a["x"] + 14, a["y"] + 14)
    page.mouse.down()
    page.mouse.move(a["x"] + 14, b["y"] + 14, steps=6)
    page.evaluate("next()")
    check("照放手前的順序", lambda: page.evaluate("ran") == ["讀檔", "整理"], lambda: page.evaluate("ran"))  # fmt: skip
    page.mouse.up()
    check("畫面也一樣", names(e) == ["讀檔", "整理", "寄出"] and not log(), names(e))


def test_plan_readonly_while_running(put):
    page, e, _ = put("plan", ["items", STEPS], setup=RUN)
    e.locator(".go").click()
    e.locator("li textarea").nth(1).fill("改過的")
    page.evaluate("next()")
    check("用改過的名稱執行", lambda: page.evaluate("ran") == ["讀檔", "改過的"])
    e.locator(".go").click()
    e.evaluate("e => e.setAttribute('readonly', '')")
    check("名稱照實際執行的", names(e)[1] == "改過的", names(e))
    say = e.locator(".say").inner_text()
    check("停止的要求還在", "做完就停" in say and e.locator(".go").is_disabled(), say)


@pytest.mark.parametrize("what", ["readonly", "disabled", "blink", "started"])
def test_plan_locked_while_dragging(put, what):
    page, e, log = put("plan", ["items", STEPS[:1] + STEPS[3:] + [{"id": "z", "name": "收尾"}]], ["change"], setup=RUN)  # fmt: skip
    was, at = names(e), 1 if what == "started" else 0
    if what == "started":
        e.locator(".go").click()
    b = e.locator(".n").nth(at).bounding_box()
    x, y = b["x"] + 14, b["y"] + 14
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 10)
    if what == "started":
        page.evaluate("next()")
    else:
        e.evaluate("(e, k) => e.setAttribute(k, '')", "disabled" if what == "blink" else what)
    if what == "blink":
        e.evaluate("e => e.removeAttribute('disabled')")
    page.wait_for_timeout(50)
    page.mouse.move(x, y + 70, steps=5)
    page.mouse.up()
    check("順序不變", names(e) == was and not log(), (names(e), log()))


def test_plan_question_closes_when_the_step_starts(put):
    page, e, _ = put("plan", ["items", STEPS[:3]], setup=RUN)
    e.locator(".go").click()
    e.locator(".rm").nth(1).click()
    check("先問要不要一起刪", e.locator(".ask").is_visible())
    page.evaluate("next()")
    check("開始做就不問了", lambda: e.locator(".ask").count() == 0)
    check("步驟都還在", names(e) == ["讀檔", "整理", "寄出"], names(e))


def test_plan_drag_stops_when_the_steps_change(put):
    page, e, log = put("plan", ["items", STEPS], ["change"])
    b = e.locator(".n").first.bounding_box()
    page.mouse.move(b["x"] + 14, b["y"] + 14)
    page.mouse.down()
    page.mouse.move(b["x"] + 14, b["y"] + 90, steps=5)
    e.evaluate("e => { e.items = [{ id: 'x', name: '新的' }]; }")
    page.wait_for_timeout(100)
    page.mouse.up()
    check("不送出舊的順序", names(e) == ["新的"] and not log(), log())


def test_plan_run_fail_retry(put):
    page, e, log = put(
        "plan", ["items", STEPS], ["step", "finish"],
        setup="e => { window.tried = {}; e.run = async s => { tried[s.id] = (tried[s.id] || 0) + 1; await new Promise(r => setTimeout(r, 120)); if (s.id === 'b' && tried.b < 2) throw new Error('格式不對'); return s.id; }; }",
    )  # fmt: skip
    e.locator(".go").click()
    check(
        "跑的時候沒跑的還能改",
        lambda: e.locator("li").nth(0).locator("textarea").evaluate("i => i.readOnly"),
    )
    e.locator("li textarea").nth(3).fill("改到一半")
    check("停在失敗的那一步", lambda: "格式不對" in e.locator("li.fail").inner_text())
    check("做完的鎖住", not e.locator("li.done .rm").is_visible())
    e.get_by_role("button", name="從這一步重試").click()
    check("做完", lambda: log()[-1][0] == "finish", lambda: log()[-1], timeout=5)
    check(
        "前面的不用重來",
        page.evaluate("tried") == {"a": 1, "b": 2, "c": 1, "d": 1},
        page.evaluate("tried"),
    )
    check("跑到一半改的名字還在", names(e)[3] == "改到一半")


# ---------- 變更紀錄 ----------

EDITS = [
    {"id": "4", "what": "寄出報價", "gone": "收不回來", "needs": ["3"]},
    {"id": "3", "what": "算總價", "needs": ["2"]},
    {"id": "2", "what": "加折扣", "before": "無", "after": "9 折"},
    {"id": "1", "what": "改日期"},
]


def test_ledger_shows_what_goes_with_it(put):
    _page, e, log = put("ledger", ["items", EDITS], ["undo", "redo"])
    check("收不回來的沒有復原鈕", e.locator("li").nth(0).locator(".un").count() == 0)
    b = e.get_by_role("button", name="復原「加折扣」")
    b.hover()
    check("先標出會一起動的", lambda: e.locator(".hit").count() == 2)
    say = e.locator(".say").inner_text()
    check("寫出是哪些", "算總價" in say and "寄出報價" in say, say)
    b.click()
    check("一起復原", lambda: log() == [["undo", {"ids": ["3", "2"]}]], lambda: log())
    e.get_by_role("button", name="恢復「算總價」").click()
    check("恢復時把靠的也補回來", lambda: log()[-1] == ["redo", {"ids": ["3", "2"]}], lambda: log())


def test_ledger_failed_undo_changes_nothing(put):
    _page, e, log = put(
        "ledger", ["items", EDITS], ["undo"],
        setup="e => { e.undo = async () => { throw new Error('檔案正在使用中'); }; }",
    )  # fmt: skip
    e.get_by_role("button", name="復原「改日期」").click()
    check("說明原因", lambda: "正在使用" in e.locator(".say").inner_text())
    check("內容沒變", e.locator(".back").count() == 0 and log() == [])


# ---------- 放手程度 ----------


def test_autonomy_up_asks_down_does_not(put):
    page, e, log = put("autonomy", None, ["change"])
    auto = lambda: e.locator(".au li").all_inner_texts()  # noqa: E731
    was = auto()
    e.get_by_role("radio", name="放手去做").click()
    check("先確認", lambda: e.locator(".yes").is_visible() and log() == [])
    check("寫出多了哪些", "套用程式更新" in e.locator(".y p").inner_text())
    e.locator(".no").click()
    check("先不要就維持", auto() == was and e.evaluate("e => e.getAttribute('value')") is None)
    e.get_by_role("radio", name="放手去做").click()
    e.locator(".yes").click()
    check("項目移過去", lambda: len(auto()) == 6, auto)
    check("標出變了哪幾項", e.locator("li.new").count() == 3)
    check("鎖住的還是先問", "付款" in log()[-1][1]["ask"] and "付款" not in log()[-1][1]["auto"])
    e.get_by_role("radio", name="只給建議").click()
    check("調低立刻生效", lambda: auto() == [] and log()[-1][1]["value"] == 0)
    page.keyboard.press("ArrowRight")
    check(
        "鍵盤調高也要確認",
        lambda: e.locator(".yes").is_visible() and log()[-1][1]["value"] == 0,
    )
    page.keyboard.press("Escape")
    check("Esc 取消", lambda: not e.locator(".yes").is_visible())


def test_autonomy_dangerous_names_are_always_locked(put):
    _, e, _ = put(
        "autonomy",
        ["items", [{"name": "刪除帳號", "from": 1}, {"name": "改錯字", "from": 1}]],
        attrs="value=2",
    )
    check("沒寫 lock 也鎖住", "刪除帳號" in e.locator(".l").inner_text())
    check("其他照舊", e.locator(".au li").all_inner_texts() == ["改錯字"])


# ---------- 上下文 ----------


def test_contextmap_areas_match_the_numbers(put):
    data = [
        ["對話", 60000, {"shrink": 1, "note": "最早的 9 則"}],
        ["檔案", 30000],
        ["甲", 900],
        ["乙", 1100],
    ]
    _page, e, log = put("contextmap", ["data", data], ["select"], attrs="max=100000 compact=0.95")
    area = e.evaluate(
        "e => { const m = e.root.querySelector('.m'), A = m.clientWidth * m.clientHeight; return Object.fromEntries([...m.querySelectorAll('button')].map(b => [b.dataset.n, (b.offsetWidth + 4) * (b.offsetHeight + 4) / A])); }"
    )
    check("太小的併成其他", set(area) == {"對話", "檔案", "其他"}, area)
    want = {"對話": 0.6, "檔案": 0.3, "其他": 0.02}
    check("面積等於比例", all(abs(area[k] - v) < 0.012 for k, v in want.items()), area)
    rows = e.locator("li .num:not(em)").all_inner_texts()
    check("相加等於總量", sum(int(r.replace(",", "")) for r in rows) == 92000, rows)
    warn = e.locator(".w").inner_text()
    check("快滿時提前提醒", "3,000" in warn and "最早的 9 則" in warn, warn)
    e.locator(".m").get_by_role("button", name="檔案").click()
    check("點得到", log()[-1][1]["name"] == "檔案")


COVERED = "e => { const m = e.root.querySelector('.m'), f = m.querySelector('.free'), a = f.getBoundingClientRect(); return !!f.textContent && [...m.querySelectorAll('button')].some(b => { const r = b.getBoundingClientRect(); return r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom; }); }"


@pytest.mark.parametrize("width", [252, 272, 304, 520])
@pytest.mark.parametrize("used", [74200, 126000])
def test_contextmap_says_what_is_left_in_the_clear(put, width, used):
    page, e, _ = put("contextmap", ["data", [["對話", used], ["檔案", 41800], ["工具", 9400], ["附圖", 5200]]])  # fmt: skip
    page.evaluate("w => { document.body.firstChild.style.width = w + 'px'; }", width)
    page.wait_for_timeout(200)
    hit = e.evaluate(COVERED)
    check("沒有被色塊蓋住", not hit)
    text = e.locator(".h").inner_text() + e.locator(".free").inner_text()
    left = {74200: "還有 6.9 萬", 126000: "還有 1.8 萬"}[used]
    check("寫出正確的剩餘量，只寫一次", text.count("還有") == 1 and left in text, text)


def test_contextmap_narrowing_never_covers_the_text(put):
    page, _, _ = put("contextmap", ["data", [["對話", 65]]], attrs="max=100")
    page.wait_for_timeout(500)
    frames = """async () => { const e = document.querySelector('curio-contextmap'), out = []; document.body.firstChild.style.width = '300px'; for (let i = 0; i < 20; i++) { await new Promise(r => requestAnimationFrame(() => setTimeout(r))); out.push((%s)(e)); } return out.filter(Boolean).length; }"""
    bad = page.evaluate(frames % COVERED)
    check("縮窄的過程也沒蓋住", bad == 0, bad)


@pytest.mark.parametrize(("data", "says"), [([["對話", 799], ["工具", 1]], "還有 200"), ([["對話", 1000]], ""), ([["對話", 1500]], "")])  # fmt: skip
def test_contextmap_at_the_extremes(put, data, says):
    page, e, _ = put("contextmap", ["data", data], attrs="max=1000")
    page.evaluate("document.body.firstChild.style.width = '432px'")
    page.wait_for_timeout(500)
    hit = e.evaluate(COVERED)
    check("極小的色塊也不蓋住字", not hit)
    small = e.locator(".h small").inner_text()
    text = small + e.locator(".free").inner_text()
    check("剩餘量", (says in text) if says else ("還有" not in text), text)
    check("沒有多餘的逗號", not small.rstrip().endswith("，"), small)


# ---------- 離開期間 ----------

AWAY = [
    {"id": "d", "state": "done", "title": "寫好週報"},
    {"id": "n", "state": "need", "title": "要不要續約？", "actions": ["續約", "不續"], "href": "/log/1"},
    {"id": "f", "state": "fail", "title": "備份", "actions": ["重試"]},
]  # fmt: skip


def test_recap_order_and_acting_in_place(put):
    _page, e, log = put(
        "recap", ["items", AWAY], ["act", "open"], setup="e => { e.act = async () => {}; }"
    )
    top = [e.locator(s).bounding_box()["y"] for s in (".need", ".fail", ".done")]
    check("需要你的先，再來失敗，最後做完的", top == sorted(top), top)
    check(
        "連到原始紀錄", e.get_by_role("link", name="要不要續約？").get_attribute("href") == "/log/1"
    )
    e.get_by_role("button", name="備份", exact=True).click()
    check("沒網址就送出事件", log()[-1] == ["open", {"id": "f"}])
    e.get_by_role("button", name="續約", exact=True).click()
    check("直接處理", lambda: e.locator(".need").is_hidden())
    check("標題跟著換", "沒有成功" in e.locator("h2").inner_text())
    check("收進做完的", "2" in e.locator(".done summary").inner_text())


def test_recap_failure_stays(put):
    _, e, _ = put(
        "recap",
        ["items", AWAY],
        setup="e => { e.act = async () => { throw new Error('對方系統關著'); }; }",
    )
    e.get_by_role("button", name="不續").click()
    check("留在原位並說明", lambda: "系統關著" in e.locator(".need").inner_text())
    check("可以再按", e.get_by_role("button", name="不續").is_enabled())


def test_recap_quiet_day(put):
    _, e, _ = put("recap", ["items", []])
    check("一句話", e.locator("h2").inner_text() == "沒有發生什麼事")
    check("不湊內容", e.locator(".g:visible").count() == 0)
