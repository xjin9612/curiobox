"""少見但真的會發生的情況：連點、換資料到一半、隱藏後才顯示、給了不能信任的值。"""

import datetime
import json
import re
import subprocess

import pytest
from conftest import ROOT
from support import check
from test_data import CASES
from test_data import blank as blank

BAD = "<img src=x onerror=window.hacked=1>"


@pytest.fixture
def put(blank):
    """put('ticket', '<curio-ticket></curio-ticket>') 回傳頁面、元件與錯誤清單。"""

    def open_(name, body=None):
        page, errors = blank(name, body or f"<curio-{name}></curio-{name}>")
        return page, page.locator(f"curio-{name}").first, errors

    return open_


@pytest.mark.parametrize(
    "name, data",
    [
        ("toolcard", [[BAD, "a.js"]]),
        ("trace", [["根", 0, 0, 2, "i", "o"], ["子", f'">{BAD}', 0, BAD, "i", "o"]]),
        ("commits", [["甲", "乙", f'">{BAD}', [], "", []]]),
    ],
)
def test_text_never_becomes_markup(put, name, data):
    page, host, _ = put(name)
    host.evaluate("(e, [k, v]) => { e[k] = v; }", ["data" if name == "trace" else "items", data])
    page.wait_for_timeout(200)
    check("沒有執行", page.evaluate("window.hacked") is None)
    check("沒有多出圖片", host.locator("img").count() == 0)


@pytest.mark.parametrize("name", ["liquid", "cardindex", "kvlist"])
def test_colour_cannot_load_a_file(put, name):
    page, host, _ = put(name)
    seen = []
    page.on("request", lambda r: seen.append(r.url))
    host.evaluate(
        "(e, u) => { e.items = [['甲', '乙', u, u], ['丙', '丁', u, u]]; }", "url(/track.png)"
    )
    page.wait_for_timeout(200)
    check("沒有連出去", not [u for u in seen if "track" in u], seen)


@pytest.mark.parametrize(
    "url, ok",
    [
        ("javascript:alert(1)", False),
        ("java\tscript:alert(1)", False),
        (" javascript:alert(1)", False),
        ("data:text/html,x", False),
        ("https://example.com/a", True),
        ("/a?b=c:d", True),
        ("guide/start.html#a:b", True),
        ("#top", True),
        ("mailto:a@example.com", True),
    ],
)
def test_card_link(put, url, ok):
    _, host, _ = put("card")
    host.evaluate("(e, u) => e.setAttribute('href', u)", url)
    check("連結", host.locator("a.hit").count() == ok)


@pytest.mark.parametrize("data", [[], [["只有一步", 0, 0, 1, "in", "out"]]])
def test_trace_without_children(put, data):
    page, host, errors = put("trace")
    host.evaluate("(e, d) => { e.data = d; }", data)
    page.wait_for_timeout(100)
    check("有畫出來", host.locator(".l button").count() == len(data))
    check("沒有錯誤", not errors, errors[:2])


def test_commits_with_older_ones_missing(put):
    _, host, _ = put("commits")
    host.evaluate(
        "e => { e.items = [['新的', '甲', 0, [1], '', []], ['舊的', '乙', 0, [5], '', []]]; }"
    )
    check(
        "點與線都在",
        lambda: (
            host.locator("circle").count() == 2 and host.locator("svg path[data-l]").count() == 2
        ),
    )


def test_turntable_double_click(put):
    page, host, errors = put("turntable")
    page.on("pageerror", lambda e: errors.append(str(e)))
    host.locator(".sh button").first.dblclick()
    page.wait_for_timeout(900)
    check("正在播", host.locator(".o.on").count() == 1)
    host.locator(".pl").click()
    page.wait_for_timeout(700)
    check("暫停後安靜", not errors and host.locator(".o.on").count() == 0, errors[:2])


def test_flip_twice_quickly(put):
    page, host, _ = put("flip", '<curio-flip words="甲,乙,丙"></curio-flip>')
    host.locator(".r").click()
    page.wait_for_timeout(150)
    host.locator(".r").click()
    page.wait_for_timeout(1100)
    check(
        "停在第三個",
        host.locator(".a i").first.get_attribute("data-c") == "丙",
        host.locator(".a i").first.get_attribute("data-c"),
    )


def test_ticket_tears_once(put):
    page, host, _ = put("ticket")
    page.evaluate(
        "() => { window.n = 0; document.querySelector('curio-ticket').addEventListener('used', () => n++); }"
    )
    host.locator(".s").focus()
    page.keyboard.press("Enter")
    page.keyboard.press("Enter")
    page.wait_for_timeout(700)
    check("只驗一次", page.evaluate("n") == 1, page.evaluate("n"))
    page.keyboard.press("Enter")
    check("焦點接到再來一張", lambda: host.locator(".o.done").count() == 0)


def focused(page):
    return page.evaluate(
        "() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a === document.body ? '' : a.outerHTML.slice(0, 160); }"
    )


def test_focus_stays_after_redraw(put):
    page, host, _ = put("deploy")
    host.locator(".st").nth(1).focus()
    page.keyboard.press("Enter")
    check("階段按鈕", 'data-i="1"' in focused(page), focused(page))
    page, host, _ = put("message")
    host.evaluate(
        "e => { e.items = [{ q: '一', a: ['1'] }, { q: '二', a: ['2'] }, { q: '三', a: ['3'] }]; }"
    )
    host.locator("[data-p]").focus()
    page.keyboard.press("Enter")
    check("分支按鈕", "data-p" in focused(page), focused(page))


def test_peelcard_hidden_side_is_out_of_reach(put):
    page, _, _ = put("peelcard")
    page.keyboard.press("Tab")
    check("先到正面", "front" in focused(page), focused(page))
    page.keyboard.press("Enter")
    check("掀開後到背面", lambda: "close" in focused(page), lambda: focused(page))


def test_crop_inside_a_hidden_box(put):
    page, host, _ = put("crop", "<div hidden id=box><curio-crop></curio-crop></div>")
    page.evaluate(
        "() => { window.n = 0; document.querySelector('curio-crop').addEventListener('change', () => n++); box.hidden = false; }"
    )
    check("框有大小", lambda: host.locator(".r").evaluate("e => e.offsetWidth > 40"))
    check("沒人動就不發事件", page.evaluate("n") == 0)
    host.locator(".r").focus()
    page.keyboard.press("ArrowLeft")
    check("移動才發", page.evaluate("n") == 1)


def test_scrollshadow_keeps_given_content(put):
    _, host, _ = put("scrollshadow", "<curio-scrollshadow>只有純文字</curio-scrollshadow>")
    check("內容沒被換掉", host.evaluate("e => e.textContent") == "只有純文字")
    host.evaluate("e => { e.innerHTML = '<p>第一段</p><p>第二段</p>'; }")
    check("沒有多出示範", host.locator("slot").evaluate("e => e.assignedElements().length") == 2)


def test_logs_drops_the_demo(put):
    page, host, _ = put("logs")
    host.evaluate("e => e.add('info', '我的紀錄')")
    page.wait_for_timeout(1500)
    check("只剩自己的", host.locator(".s > div").count() == 1, host.locator(".s").inner_text())
    host.evaluate("e => { e.items = [['warn', '第一行'], ['info', '第二行']]; }")
    check("一開始的內容", lambda: host.locator(".s > div").count() == 2)


def test_prompt_queue_moves_on_after_delete(put):
    page, host, _ = put("prompt", "<curio-prompt busy></curio-prompt>")
    page.evaluate(
        "() => { window.sent = []; document.querySelector('curio-prompt').addEventListener('send', e => sent.push(e.detail.text)); }"
    )
    for text in ("甲", "乙"):
        host.locator("textarea").fill(text)
        page.keyboard.press("Enter")
    host.locator("[data-e]").first.click()
    host.evaluate("e => e.removeAttribute('busy')")
    host.locator("[data-d]").first.click()
    check("剩下的接著送出", lambda: page.evaluate("sent") == ["乙"], lambda: page.evaluate("sent"))


def test_video_controls_reachable_when_hidden(put):
    page, host, _ = put("video")
    host.locator(".pl").click()
    page.mouse.move(5, 690)
    page.evaluate("document.activeElement.blur()")
    check("控制列收起", lambda: host.locator(".quiet").count() == 1, timeout=5)
    host.locator(".pl").focus()
    check("聚焦就回來", lambda: host.locator(".quiet").count() == 0)


def test_carousel_short_drag_moves_one(put):
    page, host, _ = put("carousel")
    box = host.locator(".s").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + 60
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 70, y, steps=5)
    page.mouse.up()
    check(
        "到第二張", lambda: host.locator(".n i").nth(1).evaluate("e => e.classList.contains('on')")
    )


@pytest.mark.parametrize(
    "name", ["stream", "readalong", "filecard", "inktitle", "curve", "decode", "empty"]
)
def test_text_property(put, name):
    _, host, errors = put(name)
    host.evaluate("e => { e.text = '自己的內容'; }")

    def seen():
        return host.evaluate(
            "e => [e.shadowRoot.textContent, ...[...e.shadowRoot.querySelectorAll('[aria-label]')].map(x => x.ariaLabel)].join('|')"
        )

    check("換成給的文字", lambda: "自己的內容" in seen(), seen, timeout=6)
    check("沒有錯誤", not errors, errors[:2])


@pytest.mark.parametrize(
    "name",
    ["confetti", "foldcard", "inktitle", "preview", "tabbar", "trim", "video", "voice", "liquid", "lens", "magnet", "dock", "dial", "hold", "sand"],
)  # fmt: skip
def test_still_picture_stops_drawing(put, name):
    """畫面不動時要停下來，不能一直重畫耗電；碰一下要再動起來。"""
    page, host, errors = put(name)
    page.evaluate(
        "() => { window.n = 0; const raf = requestAnimationFrame; window.requestAnimationFrame = f => raf(t => { n++; f(t); }); }"
    )
    host.evaluate("e => e.anim.wake()")
    page.wait_for_timeout(3500)
    page.evaluate("n = 0")
    page.wait_for_timeout(500)
    check("停下來了", page.evaluate("n") == 0, page.evaluate("n"))
    check("沒有錯誤", not errors, errors[:2])


EVERY = sorted(
    p.stem
    for d in ("components", "effects")
    for p in (ROOT / d).glob("*.js")
    if re.search(rf"^.*curio-{p.stem}\b", p.read_text(encoding="utf-8").split("\n")[0])
)
# 內容本來就會隨時間或亂數變動，前後比對沒有意義
MOVING = {
    "agents",
    "banner",
    "countdown",
    "decode",
    "flip",
    "logs",
    "progress",
    "stream",
    "terminal",
    "think",
    "upload",
    "voice",
    "watermark",
}
PAYLOADS = [f'"><{BAD[1:]}', f'var(--a,"><{BAD[1:]}")', f"'><{BAD[1:]}"]


def spoil(value, text):
    if isinstance(value, dict):
        return {k: spoil(v, text) for k, v in value.items()}
    if isinstance(value, list):
        return [spoil(v, text) for v in value]
    return value if isinstance(value, bool) or value is None else text


@pytest.mark.parametrize("name", CASES)
def test_nothing_in_the_data_runs(put, name):
    """每一格資料，連數字與顏色，都換成惡意字串；不能變成標籤，也不能執行。"""
    page, host, _ = put(name)
    for text in PAYLOADS:
        host.evaluate("(e, d) => { Object.assign(e, d); }", spoil(CASES[name][0], text))
        page.wait_for_timeout(80)
    check("沒有執行", page.evaluate("window.hacked") is None)


@pytest.mark.parametrize("name", EVERY)
def test_nothing_in_the_attributes_runs(put, name):
    page, host, _ = put(name)
    host.evaluate(
        "(e, L) => { for (const t of L) for (const a of e.constructor.observedAttributes || []) if (!['src', 'image', 'media', 'poster', 'captions'].includes(a)) e.setAttribute(a, t); }",
        PAYLOADS,
    )
    page.wait_for_timeout(100)
    check("沒有執行", page.evaluate("window.hacked") is None)


SHAPE = """e => { const t = []; const w = n => { if (n.nodeType === 3 && n.data.trim()) t.push(n.data.trim().replace(/\\d+ 秒/g, 'N 秒')); if (n.nodeName === 'STYLE') return; n.childNodes.forEach(w); }; w(e.shadowRoot); return [e.shadowRoot.querySelectorAll('*').length, t.join('|')]; }"""


@pytest.mark.parametrize("name", [n for n in EVERY if n not in MOVING])
def test_same_after_taking_it_out_and_back(put, name):
    page, host, errors = put(name)
    # 時間停住，跨過整分時會走的字才不會被當成內容變了
    page.clock.set_fixed_time(datetime.datetime.now())
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.wait_for_timeout(700)
    before = host.evaluate(SHAPE)
    handle = host.element_handle()
    handle.evaluate("e => { window.home = e.parentNode; e.remove(); }")
    page.wait_for_timeout(60)
    handle.evaluate("e => home.append(e)")
    page.wait_for_timeout(700)
    after = handle.evaluate(SHAPE)
    check("內容跟原本一樣", after == before, f"{before} → {after}"[:600])
    check("沒有錯誤", not errors, errors[:2])


@pytest.mark.parametrize("name, attribute", [("calendar", "unit"), ("card", "heading")])
def test_unit_is_text(put, name, attribute):
    page, host, _ = put(name, f'<curio-{name} kind="bill"></curio-{name}>')
    host.evaluate("(e, [a, t]) => e.setAttribute(a, t)", [attribute, PAYLOADS[0]])
    page.wait_for_timeout(100)
    check("沒有執行", page.evaluate("window.hacked") is None)


def listen(page, name, *events):
    page.evaluate(
        "([n, E]) => { window.got = []; for (const k of E) document.querySelector('curio-' + n).addEventListener(k, e => got.push([k, e.detail])); }",
        [name, events],
    )


def test_theme_value_follows_the_choice(put):
    page, host, _ = put("theme", "<form><curio-theme name=t></curio-theme></form>")
    host.locator("[data-m=light]").click()
    host.locator(".sws button").nth(2).click()
    check(
        "送出的是現在選的",
        lambda: (
            page.evaluate("Object.fromEntries(new FormData(document.forms[0]))")
            == {"t_mode": "light", "t_accent": "#f5a623"}
        ),
        lambda: page.evaluate("Object.fromEntries(new FormData(document.forms[0]))"),
    )


def test_speeddial_fixed_stays_in_the_corner(put):
    body = '<p style="height:3000px"></p><curio-speeddial fixed></curio-speeddial>'
    _, host, _ = put("speeddial", body)
    box = host.locator(".fab").bounding_box()
    check("在視窗右下角", box["y"] > 600 and box["y"] + box["height"] < 700, box)


def test_range_can_leave_the_end(put):
    page, host, _ = put("range")
    host.evaluate("e => { e.value = `${e.p('max')},${e.p('max')}`; }")
    box = host.locator(".hi").bounding_box()
    x, y = box["x"] + 22, box["y"] + 22
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 90, y, steps=5)
    page.mouse.up()
    check("左邊那顆拉得回來", host.evaluate("e => e.read().low < e.read().high"))


def test_settings_accepts_zero(put):
    page, host, _ = put("settings")
    host.evaluate("e => { e.items = [['offset', '偏移', '', 'num', 2, [-10, 10]]]; }")
    listen(page, "settings", "change")
    host.locator("input").fill("0")
    host.locator("input").blur()
    check(
        "是零，不是最小值",
        lambda: page.evaluate("got.at(-1)[1].value") == 0,
        lambda: page.evaluate("got"),
    )


def test_money_keeps_what_was_typed(put):
    page, host, _ = put("money")
    listen(page, "money", "change")
    host.locator("input").fill("100/3")
    host.evaluate("e => e.setAttribute('currency', 'USD')")
    check("換幣別不清掉", host.locator("input").input_value() == "100/3")
    page.keyboard.press("Enter")
    check("事件跟畫面同一個數字", page.evaluate("got.at(-1)[1].value") == 33.33)


def test_bad_time_blocks_the_form(put):
    _, host, _ = put("timepicker", "<form><curio-timepicker name=t></curio-timepicker></form>")
    host.locator(".raw").fill("99:99")
    host.locator(".raw").blur()
    check("擋下來", host.evaluate("e => !e.checkValidity()"))
    host.locator(".raw").fill("0930")
    host.locator(".raw").blur()
    check("改對就放行", host.evaluate("e => e.checkValidity()"))


def test_radio_without_a_choice_shows_no_dot(put):
    _, host, _ = put("radio", "<form><curio-radio name=r></curio-radio></form>")
    check("沒有圓點", not host.locator("i").is_visible())
    host.locator("input").nth(1).check()
    check("選了才有", lambda: host.locator("i").is_visible())


def test_plain_button_shows_it_is_working(put):
    _, host, _ = put("button", '<curio-button kind="danger">送出</curio-button>')
    host.evaluate("e => { e.task = () => new Promise(r => { window.finish = r; }); }")
    host.locator("button").click()
    check("忙碌中", lambda: host.locator("button[aria-busy=true]").count() == 1)
    host.evaluate("() => finish()")
    check("做完了", lambda: host.locator("button[aria-busy=false]").count() == 1)


def test_signature_follows_the_visible_side(put):
    _, host, _ = put("sign")
    host.locator(".r .b").last.click()
    host.locator("input").fill("王小明")
    check("打的字", host.evaluate("e => e.value") == "王小明")
    check("也拿得到圖", len(host.evaluate("e => e.toDataURL()")) > 3000)
    host.locator(".r .b").last.click()
    check("切回手寫就不算", host.evaluate("e => e.value") is None)


def test_three_digit_colour(put):
    _, host, _ = put("pushbtn", '<curio-pushbtn color="#fff"></curio-pushbtn>')
    check(
        "白底配深字",
        host.locator(".key").evaluate("e => e.style.getPropertyValue('--kc')") == "#101318",
    )


def test_combo_scrolls_by_touch_and_keeps_new_options(put):
    _, host, _ = put("combo")
    host.locator("input").fill("全新的項目")
    host.locator("[role=option]").last.click()
    host.evaluate("e => e.setAttribute('label', '別的名稱')")
    check("新增的還在", host.evaluate("e => e.checkValidity() && e.opts.includes('全新的項目')"))


def test_table_without_rows(put):
    page, host, errors = put("table")
    page.on("pageerror", lambda e: errors.append(str(e)))
    host.evaluate("e => { e.data = { head: ['服務', '一月'], rows: [] }; }")
    page.wait_for_timeout(60)
    host.evaluate("e => { e.data = { head: ['服務', '一月'], rows: [['甲', 3]] }; }")
    check("之後換資料畫得出來", lambda: host.locator("tbody tr").count() == 1)
    check("沒有錯誤", not errors, errors[:2])


def test_table_total_is_worked_out(put):
    """合計由元件算：小數不多出尾數、有文字的欄留空、排序與選取都不影響它。"""
    _, host, errors = put("table", "<curio-table accent=金額 sum></curio-table>")
    foot = lambda: host.locator("tfoot :is(th,td)").all_inner_texts()  # noqa: E731
    host.evaluate(
        "e => { e.data = { head: ['品項', '單價', '數量', '金額'], rows: [['濾杯', 0.1, 1, 620], ['濾紙', 0.2, 3, 0.3], ['運費', null, '一趟', 80.25]] }; }"
    )
    check("算得對", lambda: foot() == ["合計", "0.3", "", "700.55"], foot)
    host.locator("th button").nth(3).click()
    check("合計留在最下面", foot() == ["合計", "0.3", "", "700.55"], foot())
    hot = host.locator(".k").all_inner_texts()
    check("整欄都強調", [x.strip() for x in hot] == ["金額", "620", "80.25", "0.3", "700.55"], hot)
    host.evaluate("e => e.setAttribute('sum', '金額')")
    check("只算寫到的欄", lambda: foot() == ["合計", "", "", "700.55"], foot)
    host.evaluate("e => e.removeAttribute('sum')")
    check("拿掉就沒有", lambda: not host.locator("tfoot").is_visible())
    host.evaluate("e => { e.setAttribute('sum', ''); e.data = { head: ['甲', '乙'], rows: [] }; }")
    check("沒有資料不寫 0", lambda: foot() == ["合計", ""], foot)
    host.evaluate("e => { e.setAttribute('sum', '數量'); e.data = { head: ['數量', '比重'], rows: [[3, 1e-7], [5, 2e-7]] }; }")  # fmt: skip
    check("第一欄也算得到", lambda: foot() == ["合計 8", ""], foot)
    host.evaluate("e => e.setAttribute('sum', '比重')")
    check("很小的數字不變成 0", lambda: foot() == ["合計", "3e-7"], foot)
    check("沒有錯誤", not errors, errors[:2])


def test_table_heads_line_up_with_numbers(put):
    _, host, _ = put("table")
    off = host.evaluate(
        "e => { const right = n => { const r = document.createRange(); r.selectNodeContents([...n.childNodes].find(c => c.nodeType === 3)); return r.getBoundingClientRect().right; }; return [1, 2, 3].map(i => right(e.root.querySelectorAll('th button')[i]) - right(e.root.querySelector('tbody tr').cells[i])); }"
    )
    check("欄名跟數字靠右對齊", all(abs(x) < 1 for x in off), off)


def test_plain_progress_says_done(put):
    page, host, _ = put("progress", '<curio-progress value="50"></curio-progress>')
    listen(page, "progress", "done")
    host.evaluate("e => e.setAttribute('value', '100')")
    check("送出一次", lambda: page.evaluate("got.length") == 1)


def test_confirm_deletes_once(put):
    page, host, _ = put("confirm")
    listen(page, "confirm", "delete")
    host.locator("li .x").first.click()
    host.locator("li .bad").first.dblclick(force=True)
    page.wait_for_timeout(500)
    check("只刪一次", page.evaluate("got.length") == 1, page.evaluate("got"))


def test_savestate_tries_again(put):
    page, host, _ = put("savestate")
    host.evaluate("e => { window.n = 0; e.save = async () => { if (++n < 2) throw Error('x'); }; }")
    host.locator("textarea").fill("新的內容")
    check(
        "自己重試成功",
        lambda: page.evaluate("n") == 2 and "已儲存" in host.locator(".s").inner_text(),
        timeout=6,
    )


def test_notice_reopens_by_attribute(put):
    page, host, _ = put("notice", "<curio-notice closable></curio-notice>")
    listen(page, "notice", "close")
    host.evaluate("e => { e.setAttribute('closed', ''); e.removeAttribute('closed'); }")
    host.locator(".cls").click()
    check("關得掉", lambda: page.evaluate("got.length") == 1)


def test_alerts_keep_focus(put):
    page, host, _ = put("alerts")
    host.locator("[data-tog]").nth(1).focus()
    page.keyboard.press("Enter")
    check("標題列", 'data-tog="1"' in focused(page), focused(page))
    host.locator('[data-a=ack][data-i="1"]').focus()
    page.keyboard.press("Enter")
    check("確認後回到標題列", 'data-tog="1"' in focused(page), focused(page))


def test_hovercard_action_by_keyboard(put):
    page, host, _ = put("hovercard")
    listen(page, "hovercard", "action")
    host.locator(".chip").nth(1).focus()
    page.keyboard.press("Enter")
    page.keyboard.press("Enter")
    check(
        "對第二個人", lambda: page.evaluate("got[0]?.[1].index") == 1, lambda: page.evaluate("got")
    )
    page.keyboard.press("Escape")
    check("回到名字", 'data-i="1"' in focused(page), focused(page))


def test_swipe_read_by_keyboard_and_quick_undo(put):
    page, host, _ = put("swipe")
    listen(page, "swipe", "action")
    host.locator(".t").first.focus()
    page.keyboard.press("Enter")
    check("標記已讀", page.evaluate("got[0][1].action") == "read")
    host.evaluate(
        "e => { e.shadowRoot.querySelector('.x').click(); e.shadowRoot.querySelector('.undo1').click(); }"
    )
    page.wait_for_timeout(500)
    check("馬上復原也還在", host.locator("li").count() == 3, host.locator("li").count())


def test_plain_tabs_take_items(put):
    _, host, _ = put("tabs")
    host.evaluate("e => { e.items = [['甲'], ['乙', { disabled: true }], ['丙']]; }")
    check("換成給的", lambda: host.locator("[role=tab]").all_inner_texts() == ["甲", "乙", "丙"])
    check("停用", host.locator("[role=tab]:disabled").count() == 1)


def test_banner_countdown_is_real_time(put):
    page, host, _ = put("banner", "<curio-banner paused></curio-banner>")
    host.evaluate("e => { e.items = [['甲', '', 100], ['乙', '', 0]]; }")
    page.wait_for_timeout(50)
    host.locator(".next").click()
    page.wait_for_timeout(2300)
    host.locator(".prev").click()
    left = host.locator(".cd").inner_text()
    check("沒顯示的時候也在走", left in ("01:37", "01:38"), left)


def test_pull_uses_what_the_task_returns(put):
    page, host, _ = put("pull")
    host.evaluate(
        "e => { e.items = [['舊的', '一']]; e.task = async () => [['新的', '二'], ['更新的', '三']]; }"
    )
    page.wait_for_timeout(60)
    host.locator(".bt").click()
    check(
        "插在最上面",
        lambda: host.locator("ul b").all_inner_texts() == ["新的", "更新的", "舊的"],
        lambda: host.locator("ul b").all_inner_texts(),
    )


def test_late_look_reaches_shadow_dom(put, site):
    page, _, _ = put("button", "<div id=box></div><curio-button></curio-button>")
    page.evaluate(
        "() => { box.attachShadow({ mode: 'open' }).innerHTML = '<curio-button look=industrial>送出</curio-button>'; }"
    )
    page.add_script_tag(url=f"{site}/looks/button/industrial.js")
    check(
        "晚到的款式也套上",
        lambda: page.evaluate(
            "!!box.shadowRoot.querySelector('curio-button').shadowRoot.querySelector('.k')"
        ),
    )


def test_files_load_without_a_charset():
    """頁面沒寫編碼時中文會變成亂碼，但程式本身要讀得進去；中文的屬性名稱要加引號。"""
    code = """const fs=require('fs'),D=new TextDecoder('windows-1252'),bad=[];
      for(const d of ['components','effects','looks','styles','rules'])for(const f of fs.readdirSync(d,{recursive:true}))if(String(f).endsWith('.js')){try{new Function(D.decode(fs.readFileSync(`${d}/${f}`)))}catch(e){bad.push(`${d}/${f}：${e.message}`)}}
      console.log(JSON.stringify(bad))"""
    bad = json.loads(
        subprocess.run(
            ["node", "-e", code], cwd=ROOT, check=True, capture_output=True, text=True
        ).stdout
    )
    check("每個檔案都讀得進去", not bad, bad)


def test_tile_title_without_a_charset(open_page, site):
    """花磚款的標題是自己畫的：整頁都沒寫編碼，月份照樣畫得出來。"""
    page = open_page()
    files = ("effects/core.js", "components/ui.js", "components/deskcal.js", "looks/deskcal/tile.js")  # fmt: skip
    body = "<!doctype html><curio-deskcal look=tile value='2027-12-01'></curio-deskcal>" + "".join(f"<script src={f}></script>" for f in files)  # fmt: skip
    page.route("**/_raw.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.route("**/*.js", lambda r: r.fulfill(body=(ROOT / r.request.url.split(site + "/")[1]).read_bytes(), content_type="text/javascript"))  # fmt: skip
    page.goto(f"{site}/_raw.html")
    page.evaluate("() => { const k = Curio.LOOKS.deskcal.tile, f = k.page; k.page = a => { const s = f(a); if (a.m === 11) window.S = s; return s; }; document.querySelector('curio-deskcal').redraw(); }")  # fmt: skip
    page.wait_for_function("window.S")
    strokes = '[...S.matchAll(/scale\\(0\\.57\\)" d="M\\d/g)].length'
    check("真的被當成別的編碼", page.evaluate("document.characterSet") == "windows-1252")
    check("三個字都有筆畫", page.evaluate(strokes) == 3 and "undefined" not in page.evaluate("S"))


# 按到底、或開始忙的時候會停用自己的按鈕
ENDS = [
    ("seats", "少一張"),
    ("seats", "多一張"),
    ("pager", "上一頁"),
    ("cardindex", "下一張"),
    ("waterline", "減 250 毫升"),
    ("stream", "停止"),
    ("deploy", "執行部署"),
    ("errorpage", "再試一次"),
]


@pytest.mark.parametrize(("name", "label"), ENDS, ids=[" ".join(e) for e in ENDS])
def test_button_keeps_focus_when_it_runs_out(put, name, label):
    """用鍵盤按到停用的按鈕，焦點留在原地，再按沒有反應；焦點離開後就是一般的停用。"""
    page, host, _ = put(name)
    page.wait_for_timeout(300)
    button = host.get_by_role("button", name=label, exact=True)
    b = button.element_handle()
    b.evaluate("b => b.focus({ focusVisible: true })")
    for _ in range(40):
        if b.evaluate("b => b.disabled"):
            break
        page.keyboard.press("Enter")
        page.wait_for_timeout(20)
    check("按到停用了", b.evaluate("b => b.disabled"))
    page.wait_for_timeout(60)
    here = "b => b.getRootNode().activeElement === b"
    check("焦點還在", b.evaluate(here))
    check("說得出不能按", b.get_attribute("aria-disabled") == "true")
    b.evaluate("b => { window.hits = 0; b.getRootNode().addEventListener('click', () => hits++); }")
    page.keyboard.press("Enter")
    check("再按沒有反應", page.evaluate("hits") == 0)
    off = b.evaluate("b => b.disabled")
    b.evaluate("b => b.blur()")
    got = b.evaluate("b => [b.hasAttribute('disabled'), b.hasAttribute('aria-disabled'), b.style.opacity]")  # fmt: skip
    check("離開後回到一般的樣子", got == [off, False, ""], (off, got))


def test_button_works_again_while_still_focused(put):
    """忙完恢復時焦點還在上面，直接再按就有反應。"""
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, b = document.createElement('button'); b.textContent = 'x'; window.hits = 0; b.onclick = () => { hits++; b.disabled = true; setTimeout(() => { b.disabled = false; }, 150); }; r.append(b); b.focus({ focusVisible: true }); }"
    )
    page.keyboard.press("Enter")
    page.keyboard.press("Enter")
    check("忙的時候不算", page.evaluate("hits") == 1)
    page.wait_for_timeout(250)
    page.keyboard.press("Enter")
    check("恢復後直接按得到", page.evaluate("hits") == 2)


@pytest.mark.parametrize(
    "restore",
    ["b.disabled = false", "b.removeAttribute('disabled')", "b.toggleAttribute('disabled', false)", "b.toggleAttribute('disabled')"],
)  # fmt: skip
def test_every_way_of_restoring_works(put, restore):
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, b = document.createElement('button'); b.textContent = 'x'; window.b = b; window.hits = 0; b.onclick = () => { hits++; b.setAttribute('disabled', ''); }; r.append(b); b.focus({ focusVisible: true }); }"
    )
    page.keyboard.press("Enter")
    page.evaluate("b.setAttribute('disabled', '')")
    page.keyboard.press("Enter")
    check("停用時不算", page.evaluate("hits") == 1)
    page.evaluate(f"() => {{ {restore}; }}")
    page.keyboard.press("Enter")
    check("恢復後按得到", page.evaluate("hits") == 2)
    page.evaluate(f"() => {{ {restore}; }}")
    left = page.evaluate("[b.disabled, b.hasAttribute('disabled'), b.hasAttribute('aria-disabled'), b.style.opacity, Object.getOwnPropertyNames(b).join()]")  # fmt: skip
    check("沒有留下東西", left[:4] == [False, False, False, ""] and "Attribute" not in left[4] and "disabled" not in left[4], left)  # fmt: skip


def test_holding_enter_runs_it_once(put):
    """按住 Enter 不放，忙完恢復之後也不會自己再跑一次。"""
    page, host, _ = put("errorpage")
    host.evaluate(
        "e => { window.ran = 0; e.task = () => { ran++; return new Promise(r => setTimeout(r, 120)); }; }"
    )
    host.get_by_role("button", name="再試一次").evaluate("b => b.focus({ focusVisible: true })")
    for _ in range(20):
        page.keyboard.down("Enter")
        page.wait_for_timeout(33)
    page.keyboard.up("Enter")
    check("只跑一次", page.evaluate("ran") == 1, page.evaluate("ran"))


@pytest.mark.parametrize("key", ["Enter", " "])
def test_key_pressed_while_busy_does_not_count(put, key):
    """忙的時候按下去、恢復之後才放開，不算按了一次；放開再按才算。"""
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, b = document.createElement('button'); b.textContent = 'x'; window.b = b; window.hits = 0; b.onclick = () => { hits++; b.disabled = true; }; r.append(b); b.focus({ focusVisible: true }); }"
    )
    page.keyboard.press(key)
    page.keyboard.down(key)
    page.keyboard.down(key)
    page.evaluate("b.disabled = false")
    page.keyboard.press("Shift")
    page.keyboard.down(key)
    page.keyboard.up(key)
    check("忙的時候按的不算", page.evaluate("hits") == 1, page.evaluate("hits"))
    page.keyboard.press(key)
    check("放開再按就算", page.evaluate("hits") == 2, page.evaluate("hits"))


def test_two_buttons_and_one_held_key(put):
    """按住 Enter 用 Tab 換到另一顆再換回來，兩顆都不會多跑。"""
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root; window.hits = [0, 0]; window.B = [0, 1].map(i => { const b = document.createElement('button'); b.textContent = i; b.onclick = () => { hits[i]++; b.disabled = true; }; r.append(b); return b; }); B[0].focus({ focusVisible: true }); }"
    )
    page.keyboard.down("Enter")
    page.evaluate("() => { B[0].disabled = false; B[1].focus({ focusVisible: true }); }")
    page.keyboard.down("Enter")
    page.evaluate("() => { B[1].disabled = false; B[0].focus({ focusVisible: true }); }")
    page.keyboard.down("Enter")
    check("第一顆只算一次", page.evaluate("hits[0]") == 1, page.evaluate("hits"))


def test_key_released_on_another_button(put):
    """按到停用後用 Tab 換到別顆才放開；重新按住再換回來，第一顆照樣有反應。"""
    page, _, _ = put("seats", '<curio-seats count="2" max="6"></curio-seats>')
    page.evaluate(
        "() => { window.log = []; document.querySelector('curio-seats').addEventListener('count', e => log.push(e.detail.count)); }"
    )
    key = page.keyboard
    key.press("Tab")
    key.down("Enter")
    key.press("Tab")
    key.up("Enter")
    for _ in range(3):
        key.down("Enter")
    key.press("Shift+Tab")
    for _ in range(2):
        key.down("Enter")
    key.up("Enter")
    check("減號接著減", page.evaluate("log") == [1, 2, 3, 4, 3, 2], page.evaluate("log"))


def test_works_inside_a_closed_shadow(put):
    """放在外人的封閉 Shadow DOM 裡，按住 Enter 一樣只算一次。"""
    page, _, _ = put("errorpage", "<div id=c></div>")
    page.evaluate(
        "() => { const e = document.createElement('curio-errorpage'); window.e = e; window.ran = 0; e.task = () => { ran++; return new Promise(r => setTimeout(r, 120)); }; c.attachShadow({ mode: 'closed' }).append(e); }"
    )
    page.wait_for_timeout(200)
    page.evaluate("e.root.querySelector('button').focus({ focusVisible: true })")
    for _ in range(20):
        page.keyboard.down("Enter")
        page.wait_for_timeout(33)
    page.keyboard.up("Enter")
    check("只跑一次", page.evaluate("ran") == 1, page.evaluate("ran"))


def test_button_with_its_own_disabled_is_left_alone(put):
    """別人替按鈕自訂了 disabled 存取器，不去動它，照常按得到。"""
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, b = document.createElement('button'); b.textContent = 'x'; window.hits = 0; b.onclick = () => hits++; Object.defineProperty(b, 'disabled', { get: () => false, set() {}, configurable: true }); r.append(b); b.focus({ focusVisible: true }); }"
    )
    for key in ("Enter", " "):
        page.keyboard.press(key)
    check("兩種鍵都有反應", page.evaluate("hits") == 2, page.evaluate("hits"))


def test_another_key_does_not_free_the_held_one(put):
    """按住 Enter 時順手按一下空白鍵，恢復後 Enter 的連發還是不算。"""
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, b = document.createElement('button'); b.textContent = 'x'; window.b = b; window.hits = 0; b.onclick = () => { hits++; b.disabled = true; }; r.append(b); b.focus({ focusVisible: true }); }"
    )
    page.keyboard.down("Enter")
    page.keyboard.press(" ")
    page.evaluate("b.disabled = false")
    page.keyboard.down("Enter")
    check("只算一次", page.evaluate("hits") == 1, page.evaluate("hits"))
    page.keyboard.up("Enter")
    page.keyboard.press("Enter")
    check("放開再按就算", page.evaluate("hits") == 2, page.evaluate("hits"))


@pytest.mark.parametrize("key", ["Enter", " "])
def test_removed_button_leaves_nothing_behind(put, key):
    """按到停用、焦點離開、移除之後，元件可以被回收，也沒有多出監聽。"""
    page, _, _ = put("pager", "<curio-pager page=2></curio-pager><button id=next>x</button>")
    page.wait_for_timeout(200)
    cdp = page.context.new_cdp_session(page)

    def count():
        node = cdp.send("Runtime.evaluate", {"expression": "window"})["result"]["objectId"]
        return len(cdp.send("DOMDebugger.getEventListeners", {"objectId": node})["listeners"])

    was = count()
    page.evaluate(
        "() => { const e = document.querySelector('curio-pager'); window.gone = new WeakRef(e); [...e.root.querySelectorAll('button')].find(b => b.ariaLabel === '上一頁').focus({ focusVisible: true }); }"
    )
    page.keyboard.press(key)
    page.evaluate("() => { next.focus(); gone.deref().remove(); }")
    page.wait_for_timeout(100)
    for _ in range(3):
        cdp.send("HeapProfiler.collectGarbage")
        page.wait_for_timeout(50)
    check("監聽沒有變多", count() <= was, (was, count()))
    check("元件回收了", page.evaluate("gone.deref() === undefined"))


def test_key_released_inside_a_frame_leaves_nothing_behind(put):
    """按住 Enter 後焦點移進 iframe 才放開，外面收不到放開，元件移除後照樣回收。"""
    page, _, _ = put("pager", "<curio-pager page=2></curio-pager><iframe srcdoc='<input>'></iframe>")  # fmt: skip
    page.wait_for_timeout(200)
    page.evaluate(
        "() => { const e = document.querySelector('curio-pager'); window.gone = new WeakRef(e); [...e.root.querySelectorAll('button')].find(b => b.ariaLabel === '上一頁').focus({ focusVisible: true }); }"
    )
    page.keyboard.down("Enter")
    page.frame_locator("iframe").locator("input").focus()
    page.keyboard.up("Enter")
    page.evaluate("gone.deref().remove()")
    cdp = page.context.new_cdp_session(page)
    for _ in range(4):
        page.wait_for_timeout(60)
        cdp.send("HeapProfiler.collectGarbage")
    check("元件回收了", page.evaluate("gone.deref() === undefined"))


@pytest.mark.parametrize("key", ["Enter", " "])
def test_submit_button_disabled_by_its_own_click_does_not_send(put, key):
    page, _, _ = put("slider", "<curio-slider></curio-slider>")
    page.evaluate(
        "() => { const r = document.querySelector('curio-slider').root, f = document.createElement('form'); f.innerHTML = '<button>送出</button>'; window.sent = 0; f.onsubmit = e => { e.preventDefault(); sent++; }; f.firstChild.onclick = e => { e.target.disabled = true; }; r.append(f); f.firstChild.focus({ focusVisible: true }); }"
    )
    page.keyboard.press(key)
    page.wait_for_timeout(50)
    check("沒有送出", page.evaluate("sent") == 0)


def test_mouse_click_still_disables_as_usual(put):
    _, host, _ = put("seats")
    less = host.get_by_role("button", name="少一張", exact=True)
    while less.is_enabled():
        less.click()
    check("一般的停用", less.evaluate("b => b.hasAttribute('disabled')"))
