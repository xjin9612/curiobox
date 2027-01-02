"""AI 工作介面：並行任務、模型與深度、評價、翻譯、工作狀態、排隊、串到一半的 Markdown、錄音四個狀態。"""

import re

import pytest
from support import check
from test_details import put  # noqa: F401

LISTEN = """([sel, names]) => { window.log = []; const e = document.querySelector(sel); for (const n of names) e.addEventListener(n, x => log.push([n, x.detail])); }"""


def listen(page, selector, *names):
    page.evaluate(LISTEN, [selector, list(names)])
    return lambda: page.evaluate("log")


# ---------- 並行任務 ----------


def test_agents_follow_each_task(put):  # noqa: F811
    page = put("<curio-agents></curio-agents>")
    q = page.locator("curio-agents")
    q.evaluate(
        "e => { e.items = [{ name: '甲', goal: '找資料' }, { name: '乙', goal: '寫程式' }, { name: '丙', state: 'wait' }]; }"
    )
    page.wait_for_timeout(100)
    seen = listen(page, "curio-agents", "retry", "stop", "select")
    q.evaluate(
        "e => { e.act(0, '讀第一份', { sources: 2, tokens: 1500 }); e.act(0, '讀第二份', { sources: 1, tokens: 9000 }); }"
    )
    row = q.locator(".a")
    check("顯示正在做的動作", lambda: "讀第二份" in row.nth(0).locator(".l").inner_text())
    check(
        "做過的都列出來",
        lambda: row.nth(0).locator("li").all_text_contents() == ["讀第一份", "讀第二份"],
    )
    check("不自己攤開，下面的東西才不會動", not row.nth(0).locator("ol").is_visible())
    tall = q.bounding_box()["height"]
    check(
        "來源與用量加總",
        lambda: q.locator("dd").all_inner_texts()[1:] == ["3", "1.1 萬"],
        lambda: q.locator("dd").all_inner_texts(),
    )
    q.evaluate("e => e.finish(0, '找到 3 份')")
    check("做完收成一行結論", lambda: "找到 3 份" in row.nth(0).locator(".l").inner_text())
    check("細節收起來", lambda: not row.nth(0).locator("ol").is_visible())
    row.nth(0).locator(".t").click()
    check("點開還看得到", lambda: row.nth(0).locator("li").count() == 2)
    q.evaluate("e => e.fail(1, '沒有權限')")
    check("失敗寫原因", lambda: "沒有權限" in row.nth(1).inner_text())
    check("只有失敗的能重試", lambda: q.locator(".re:visible").count() == 1)
    row.nth(0).locator(".t").click()
    check(
        "從頭到尾高度沒變",
        lambda: q.bounding_box()["height"] == tall,
        lambda: (tall, q.bounding_box()),
    )
    row.nth(1).locator(".re").click()
    check("單獨重試", lambda: ["retry", {"index": 1, "name": "乙"}] in seen())
    check(
        "只有那一項重跑",
        row.nth(1).get_attribute("class").split()[1] == "run"
        and "done" in row.nth(0).get_attribute("class"),
    )
    check("只有一顆停止", q.locator(".f button:visible").count() == 1)
    q.locator(".stop").click()
    check("沒做完的都停下", lambda: q.locator(".a.fail").count() == 2)
    check("停止後按鈕收起來", lambda: not q.locator(".stop").is_visible())


def test_agents_clock_runs_once_for_parallel_work(put):  # noqa: F811
    """兩個同時跑三秒，總時間是三秒，不是六秒。"""
    page = put("<curio-agents></curio-agents>", clock=True)
    q = page.locator("curio-agents")
    q.evaluate("e => { e.items = [{ name: '甲' }, { name: '乙' }]; }")
    page.clock.run_for(100)
    page.clock.run_for(3000)
    check(
        "各自三秒",
        lambda: all(re.match(r"[34] 秒", t) for t in q.locator("time").all_inner_texts()),
    )
    check("總共也是三秒", lambda: re.match(r"[34] 秒", q.locator(".tm").inner_text()))


# ---------- 模型與深度 ----------


def test_model_says_what_it_costs(put):  # noqa: F811
    page = put("<curio-model inline depth=0></curio-model>")
    q = page.locator("curio-model")
    seen = listen(page, "curio-model", "change")
    fast = q.locator(".ms").inner_text()
    q.locator("input").focus()
    for _ in range(3):
        page.keyboard.press("PageUp")
    check("越深等越久", lambda: q.locator(".ms").inner_text() != fast)
    check(
        "長條亮到對應的位置",
        lambda: abs(q.locator("rect.on").count() - 24 * seen()[-1][1]["depth"] / 100) <= 1,
        lambda: (q.locator("rect.on").count(), seen()[-1]),
    )
    q.locator("[data-v=深入]").click()
    last = seen()[-1][1]
    check("換模型一起重算", last["value"] == "深入" and last["cost"] > 9, last)
    page.keyboard.press("ArrowUp")
    check("方向鍵換模型", lambda: seen()[-1][1]["value"] == "標準")
    q.evaluate("e => { e.guess = () => ({ ms: 90000, cost: 1234 }); e.setAttribute('depth', 10); }")
    check("可以換成自己的算法", lambda: q.locator(".ms").inner_text() == "1 分 30 秒")
    check("用量有單位", lambda: q.locator(".co").inner_text() == "1,234 點")


def test_model_button_sums_it_up(put):  # noqa: F811
    page = put("<curio-model></curio-model>")
    q = page.locator("curio-model")
    q.locator(".k").click()
    q.locator("[data-v=快速]").click()
    page.keyboard.press("Escape")
    check("按鈕寫出模型與時間", lambda: "快速" in q.locator(".k").inner_text() and "約" in q.locator(".k").inner_text())  # fmt: skip


def test_model_draws_the_bars_in_the_slider(put):  # noqa: F811
    page = put("<curio-model></curio-model>")
    q = page.locator("curio-model")
    check("按鈕的箭頭沒被改動", q.locator(".k svg path").count() == 1 and q.locator(".k svg rect").count() == 0)  # fmt: skip
    q.locator(".k").click()
    check("選單裡有 24 條", q.locator(".w svg rect").count() == 24)
    last = q.locator(".w svg rect").last
    check(
        "看得到",
        lambda: (
            last.bounding_box()["height"] > 30
            and last.evaluate("r => r.checkVisibility({ opacityProperty: true })")
        ),
    )


@pytest.mark.parametrize("attrs", ["", "inline"])
def test_model_focus_ring_clears_the_words(put, attrs):  # noqa: F811
    page = put(f"<curio-model {attrs}></curio-model>")
    q = page.locator("curio-model")
    if not attrs:
        q.locator(".k").click()
    q.locator(".r[aria-checked=true]").focus()
    page.keyboard.press("Tab")
    gaps = q.evaluate(
        """e => { const r = s => e.root.querySelector(s), w = r('.w'), c = getComputedStyle(w), out = parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset), b = w.getBoundingClientRect(), text = s => { const g = document.createRange(); g.selectNodeContents(r(s)); return g.getBoundingClientRect(); };
        return [c.outlineStyle, b.top - out - text('.d label').bottom, text('.e').top - b.bottom - out]; }"""
    )
    check("有外框，上下的字都沒被壓到", gaps[0] == "solid" and min(gaps[1:]) >= 2, gaps)


# ---------- 有沒有幫助 ----------


def test_feedback_asks_why_only_when_not(put):  # noqa: F811
    page = put("<curio-feedback></curio-feedback>")
    q = page.locator("curio-feedback")
    seen = listen(page, "curio-feedback", "send")
    q.locator(".y").click()
    check("有：直接收下", lambda: "記下來" in q.locator(".s").inner_text())
    check("不問原因", not q.locator("textarea").is_visible())
    q.locator(".n").click()
    check("沒有：展開原因", lambda: q.locator("textarea").is_visible())
    q.locator(".c label").nth(2).click()
    q.locator("textarea").fill("前兩段重複")
    q.locator(".send").click()
    check("收成一行", lambda: "太長了" in q.locator(".s").inner_text() and not q.locator("textarea").is_visible())  # fmt: skip
    want = {"helpful": False, "reasons": ["太長了"], "note": "前兩段重複"}
    check("送出選的原因", seen()[-1][1] == want, seen()[-1])
    q.locator(".s button").click()
    check("還能改，剛剛寫的還在", q.locator("textarea").input_value() == "前兩段重複")


def test_feedback_steps_back_when_it_fails(put):  # noqa: F811
    page = put("<curio-feedback></curio-feedback>")
    q = page.locator("curio-feedback")
    q.evaluate("e => { e.save = async () => { throw new Error('登入過期了'); }; }")
    q.locator(".y").click()
    check("說明原因", lambda: "登入過期了" in q.locator(".s").inner_text())
    check("退回沒選的樣子", q.locator("[aria-pressed=true]").count() == 0)
    q.evaluate("e => { e.save = async () => {}; }")
    q.get_by_text("再試一次").click()
    check("再試就成功", lambda: q.locator(".y").get_attribute("aria-pressed") == "true")


# ---------- 原文與譯文 ----------


def test_translate_never_moves_the_page(put):  # noqa: F811
    page = put("<curio-translate></curio-translate><p id=after>後面的內容</p>")
    q = page.locator("curio-translate")
    where = page.evaluate_handle(
        "() => () => document.querySelector('#after').getBoundingClientRect().top"
    )
    before = page.evaluate("f => f()", where)
    page.evaluate(
        "f => { window.moved = 0; const y = f(); (function go() { if (Math.abs(f() - y) > .5) moved++; requestAnimationFrame(go); })(); }",
        where,
    )
    for name in ("原文", "譯文", "原文"):
        q.locator(f"[data-v={name}]").click()
        page.wait_for_timeout(120)
    page.wait_for_timeout(400)
    check("切換時下面的內容不動", page.evaluate("moved") == 0, before)
    check("只唸得到顯示的那一種", q.locator(".p >> nth=0 >> .a").get_attribute("aria-hidden") is None)  # fmt: skip
    check(
        "語言標對",
        q.locator(".a").first.get_attribute("lang") == "en"
        and q.locator(".z").first.get_attribute("lang") == "zh-Hant",
    )
    q.locator(".p").nth(1).hover()
    page.mouse.down()
    check("按住看另一種", lambda: "off" not in (q.locator(".z").nth(1).get_attribute("class")))
    check("其他段不變", "off" in q.locator(".z").nth(0).get_attribute("class"))
    page.mouse.up()
    check("放開換回來", lambda: "off" in q.locator(".z").nth(1).get_attribute("class"))


def test_translate_one_paragraph_at_a_time(put):  # noqa: F811
    page = put("<curio-translate></curio-translate>")
    q = page.locator("curio-translate")
    q.evaluate(
        "e => { e.task = async s => { await new Promise(r => setTimeout(r, 150)); if (s === 'two') throw 0; return '譯' + s; }; e.items = [['one'], ['two'], ['three']]; }"
    )
    check("寫出第幾段", lambda: "2／3 段" in q.locator("small").inner_text())
    check("失敗的那段寫明原因", lambda: q.locator(".fail").count() == 1)
    check("其他照樣翻完", lambda: "譯three" in q.locator(".z").nth(2).inner_text())
    check("最後說幾段沒成功", lambda: "1 段沒有翻成功" in q.locator("small").inner_text())


# ---------- 工作狀態 ----------


def test_working_state_keeps_its_size(put):  # noqa: F811
    page = put("<curio-loaders state=search></curio-loaders>")
    q = page.locator("curio-loaders")
    size = q.bounding_box()
    check("預設文字", q.locator(".t").inner_text() == "正在搜尋")
    for state, say in [("read", "讀第 3 份，共 12 份很長很長的合約文件與附件"), ("code", ""), ("done", "好了")]:  # fmt: skip
        q.evaluate("(e, [a, b]) => { e.setAttribute('state', a); e.setAttribute('say', b); }", [state, say])  # fmt: skip
        page.wait_for_timeout(260)
        check(f"{state} 外框不變", q.bounding_box() == size, q.bounding_box())
        check(f"{state} 圖形換了", q.locator(f"svg.{state}").count() == 1)
    check("舊文字清掉", lambda: q.locator(".t span").count() <= 2)


def test_working_state_counts_seconds(put):  # noqa: F811
    page = put("<curio-loaders state=think></curio-loaders>", clock=True)
    q = page.locator("curio-loaders")
    page.clock.run_for(1100)
    check("一開始不寫秒數", q.locator("time").inner_text() == "")
    page.clock.run_for(3000)
    check("久了就寫", lambda: re.match(r"已 [45] 秒", q.locator("time").inner_text()))
    q.evaluate("e => e.setAttribute('state', 'done')")
    check("完成後寫花多久", lambda: re.match(r"[45] 秒", q.locator("time").inner_text()))


# ---------- 提問排隊 ----------


def ask(page, text):
    page.locator("curio-prompt textarea").fill(text)
    page.keyboard.press("Enter")


def test_prompt_says_what_is_missing(put):  # noqa: F811
    page = put("<curio-prompt value=''></curio-prompt>")
    q = page.locator("curio-prompt")
    seen = listen(page, "curio-prompt", "send", "stop")
    check("沒打字也能按", q.locator(".send").is_enabled())
    q.locator(".send").click()
    check("說少了什麼", lambda: "先寫下想問的" in q.locator(".r small").inner_text())
    check("游標移到輸入框", q.evaluate("e => e.root.activeElement?.localName") == "textarea")
    check("什麼都沒送", not seen(), seen())


def test_prompt_queues_while_busy(put):  # noqa: F811
    page = put("<curio-prompt busy value=''></curio-prompt>")
    q = page.locator("curio-prompt")
    seen = listen(page, "curio-prompt", "send", "stop")
    q.locator(".send").click()
    check("沒打字時是停止", lambda: seen() == [["stop", {}]])
    for text in ("第一題", "第二題", "第三題"):
        ask(page, text)
    check("排三則", lambda: q.locator(".q li").count() == 3)
    check("還沒送出", len(seen()) == 1)
    q.locator("[data-e='1']").click()
    page.keyboard.type("第二題改過")
    page.keyboard.press("Enter")
    q.locator("[data-d='2']").click()
    check(
        "可以改也可以刪",
        lambda: q.evaluate("e => e.queue.map(x => x.text)") == ["第一題", "第二題改過"],
    )
    q.evaluate("e => e.removeAttribute('busy')")
    check("回答完送出第一則", lambda: seen()[-1][1]["text"] == "第一題")
    check("一次只送一則", lambda: q.locator(".q li").count() == 1)


def test_prompt_waits_for_an_edit(put):  # noqa: F811
    """改到一半時回答完了，先不送，改好再送。"""
    page = put("<curio-prompt busy value=''></curio-prompt>")
    q = page.locator("curio-prompt")
    seen = listen(page, "curio-prompt", "send")
    ask(page, "原本")
    page.keyboard.press("ArrowUp")
    q.evaluate("e => e.removeAttribute('busy')")
    page.wait_for_timeout(100)
    check("先不送", seen() == [])
    page.keyboard.type("改好了")
    page.keyboard.press("Enter")
    check("改好才送", lambda: [x[1]["text"] for x in seen()] == ["改好了"], seen)


# ---------- 串到一半的 Markdown ----------

PAPER = "# 標題\n**可以改**，[說明](https://a.tw/x)與`code`。*強調*也行 3 * 4 = 12\n\n| 時段 | 時間 |\n|---|--:|\n| 早 | **1** 秒 |\n\n- 一\n- 二\n  - 三\n\n```js\nconst a = '**不是粗體**';\n```\n1. 甲\n2. 乙\n\n> 引用"


@pytest.fixture
def ui(put):  # noqa: F811
    return put("<div id=x class=md></div>")


def test_half_written_markdown_shows_no_marks(ui):
    """一個字一個字進來，任何時候都看不到還沒收尾的符號，區塊也不會變回別的東西。"""
    bad = ui.evaluate(
        r"""text => { const out = [], box = document.createElement('div'); let was = [];
        for (let i = 1; i <= text.length; i++) { const B = Curio.md(Curio.mend(text.slice(0, i))); box.innerHTML = B.map(b => b[1]).join(''); box.querySelectorAll('pre').forEach(e => e.remove());
          if (/\*\*|`|\||\[|\]|--/.test(box.textContent)) out.push([i, box.textContent.slice(-20)]);
          const kind = B.map(b => b[1].match(/^<(\w+)/)[1]); if (was.some((k, n) => n < was.length && kind[n] !== k)) out.push([i, was.join(), kind.join()]); was = kind; }
        return out; }""",
        PAPER,
    )
    check("沒有露出符號，區塊種類不變", not bad, bad[:6])


def test_finished_markdown(ui):
    html = ui.evaluate("t => Curio.md(t).map(b => b[1]).join('')", PAPER)
    for part in ("<strong>可以改</strong>", 'href="https://a.tw/x"', "<code>code</code>", "3 * 4 = 12", "<table>", "<strong>1</strong> 秒", "**不是粗體**", "<ol start=\"1\"><li>甲", "<blockquote>引用"):  # fmt: skip
        check(f"有 {part}", part in html, html)
    risky = ui.evaluate("() => Curio.md('[點我](javascript:alert(1)) <img src=x onerror=1> [a](\"x)').map(b => b[1]).join('')")  # fmt: skip
    check("危險的連結與標籤不會生效", "href" not in risky and "<img" not in risky, risky)


def test_writer_leaves_finished_blocks_alone(ui):
    """前面寫好的段落不重畫，選取的文字與捲動位置才不會跑掉。"""
    r = ui.evaluate(
        "() => { const n = document.querySelector('#x'), w = Curio.writer(n); w.set('第一段\\n\\n第二', true); const first = n.firstElementChild; w.set('第一段\\n\\n第二段寫完', true); w.set('第一段\\n\\n第二段寫完\\n\\n- 清單'); return [n.firstElementChild === first, n.children.length, n.querySelectorAll('.new').length > 0]; }"
    )
    check("第一段是同一個節點", r[0] and r[1] == 3, r)


def test_message_streams_the_answer(put):  # noqa: F811
    page = put("<curio-message></curio-message>")
    q = page.locator("curio-message")
    q.evaluate(
        "e => { e.task = async (s, push) => { for (const c of ['**先', '說', '**：', '可以']) { push(c); await new Promise(r => setTimeout(r, 60)); } }; }"
    )
    q.locator(".re").click()
    check("說在等什麼", lambda: "正在回答" in q.locator("small").inner_text())
    check("粗體一出現就是粗體", lambda: "先" in q.locator("strong").inner_text())
    check("寫完整段", lambda: q.locator(".md").inner_text().strip() == "先說：可以")
    check("沒有露出符號", "*" not in q.locator(".md").inner_text())


# ---------- 錄音四個狀態 ----------


def test_voice_from_recording_to_sending(put):  # noqa: F811
    page = put("<curio-voice review></curio-voice>")
    q = page.locator("curio-voice")
    seen = listen(page, "curio-voice", "start", "send", "redo")
    q.locator(".m").click()
    check("錄音", lambda: "正在聽" in q.locator("p").inner_text())
    page.wait_for_timeout(1500)
    q.locator(".m").click()
    check("處理中", lambda: "正在處理" in q.locator("p").inner_text())
    check("裁剪", lambda: q.locator(".hd").first.is_visible())
    full = float(q.locator(".hd").nth(1).get_attribute("aria-valuemax"))
    check("長度跟錄的差不多", 0.9 < full < 3, full)
    q.locator(".hd").first.focus()
    for _ in range(4):
        page.keyboard.press("ArrowRight")
    check(
        "裁掉前面",
        lambda: q.locator(".hd").first.get_attribute("aria-valuenow") == "0.4",
    )
    q.locator(".pl").click()
    check("可以試聽", lambda: q.locator(".pl").inner_text() == "停止")
    check("播完自己停", lambda: q.locator(".pl").inner_text() == "播放", timeout=6)
    q.locator(".m").click()
    got = seen()[-1]
    check("送出裁好的範圍", got[0] == "send" and abs(got[1]["from"] - 0.4) < 0.02 and got[1]["seconds"] < full, got)  # fmt: skip


def test_voice_handles_never_cross(put):  # noqa: F811
    page = put("<curio-voice review></curio-voice>")
    q = page.locator("curio-voice")
    q.evaluate("e => { e.level = .6; }")
    q.locator(".m").click()
    page.wait_for_timeout(1400)
    q.locator(".m").click()
    check("進到裁剪", lambda: q.locator(".hd").first.is_visible())
    a = q.locator(".hd").first.bounding_box()
    page.mouse.move(a["x"] + 22, a["y"] + 40)
    page.mouse.down()
    page.mouse.move(a["x"] + 900, a["y"] + 40, steps=5)
    page.mouse.up()
    text = q.locator("p").inner_text()
    left, right = (float(q.locator(".hd").nth(i).get_attribute("aria-valuenow")) for i in (0, 1))
    check("最少留半秒", right - left >= 0.4, text)
    check("寫出剩下幾秒", re.match(r"0\.\d 秒", text), text)


def test_voice_says_when_processing_fails(put):  # noqa: F811
    page = put("<curio-voice review></curio-voice>")
    q = page.locator("curio-voice")
    q.evaluate("e => { e.level = .5; e.process = async () => { throw 0; }; }")
    q.locator(".m").click()
    page.wait_for_timeout(500)
    q.locator(".m").click()
    check("說明並讓人再錄", lambda: "再錄一次" in q.locator("p").inner_text())
    check("按鈕可以按", lambda: q.locator(".m").is_enabled())
