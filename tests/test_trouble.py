"""出狀況時的畫面：閒置登出、權限被擋、離線排隊、沒送出去、自動重試、打錯字、重寄、二選一、緩衝。"""

import itertools
import json

import pytest
from support import check
from test_data import blank as blank
from test_rule_check import digits as digits
from test_rule_check import measure, told
from test_rule_check import show as show


def host(page, name):
    return page.locator(f"curio-{name}")


def heard(page, name, *events):
    page.evaluate(
        "([n, E]) => { window.told = []; for (const e of E) document.querySelector('curio-' + n).addEventListener(e, v => told.push([e, v.detail])); }",
        [name, events],
    )
    return lambda: page.evaluate("told")


# ---------- 閒置登出 ----------

IDLE = "<form id=f><input name=note value='寫到一半'><input name=pw type=password value=secret></form><curio-idle minutes=2 warn=60 keep='#f'></curio-idle>"


@pytest.fixture
def idle(blank):
    page, errors = blank("idle")
    page.clock.install()
    page.evaluate("html => { document.body.innerHTML = html; }", IDLE)
    told = heard(page, "idle", "ask", "stay", "expire")
    yield page, page.locator("curio-idle dialog"), told
    assert not errors


def test_idle_asks_then_saves(idle):
    page, dialog, told = idle
    page.clock.run_for(58_000)
    check("還沒問", not dialog.evaluate("d => d.open"))
    page.clock.run_for(3_000)
    check("問還在嗎", dialog.evaluate("d => d.open"))
    says = []
    for _ in range(6):
        says.append(page.locator("curio-idle .sr").text_content())
        page.clock.run_for(10_000)
    check("60、30、10 秒各唸一次", len(set(says)) == 3, says)
    page.clock.run_for(2_000)
    check("時間到", lambda: told()[-1] == ["expire", {"saved": True}], told())
    draft = page.evaluate("document.querySelector('curio-idle').draft()")
    check("草稿有存，密碼沒有", draft == [["note", "寫到一半"]], draft)


def test_idle_stay(idle):
    page, dialog, told = idle
    page.clock.run_for(61_000)
    page.mouse.move(200, 200)
    page.mouse.move(300, 260)
    check("滑鼠晃過不算", dialog.evaluate("d => d.open"))
    page.get_by_role("button", name="我還在").click()
    check("關起來", not dialog.evaluate("d => d.open"))
    page.clock.run_for(55_000)
    check("重新算", not dialog.evaluate("d => d.open") and told()[-1][0] == "stay", told())


def test_idle_wakes_up_late(idle):
    """分頁睡著時計時器不動，醒來用實際時間算。"""
    page, _, told = idle
    page.clock.fast_forward(600_000)
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    check("醒來就登出", lambda: told()[-1:] and told()[-1][0] == "expire", told())


def test_idle_other_tab_keeps_it_open(idle):
    page, dialog, _ = idle
    page.clock.run_for(62_000)
    check("問還在嗎", dialog.evaluate("d => d.open"))
    page.evaluate(
        "() => { localStorage.setItem('curiobox-idle:main', Date.now()); dispatchEvent(new StorageEvent('storage', { key: 'curiobox-idle:main' })); }"
    )
    check("別的分頁有動作就一起延長", lambda: not dialog.evaluate("d => d.open"))


# ---------- 權限 ----------


def fake(page, state, devices=("videoinput",), error=None):
    page.evaluate(
        """([state, devices, error]) => {
          window.q = Object.assign(new EventTarget(), { state }); navigator.permissions.query = async () => q;
          Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { addEventListener() {}, removeEventListener() {}, enumerateDevices: async () => devices.map(kind => ({ kind })), getUserMedia: async () => { if (error) throw Object.assign(new Error('x'), { name: error }); return { getTracks: () => [{ stop() { window.stopped = 1; } }] }; } } }); }""",
        [state, list(devices), error],
    )
    page.evaluate("document.body.innerHTML = '<curio-permission></curio-permission>'")
    return host(page, "permission")


def test_permission_three_states(blank):
    page, _ = blank("permission")
    e = fake(page, "prompt")
    check("還沒問", lambda: "要用相機" in e.locator("h3").inner_text())
    check("替代做法一直在", e.locator(".alt").is_visible())
    e = fake(page, "prompt", devices=("audioinput",))
    check("裝置沒有", lambda: "沒有相機" in e.locator("h3").inner_text())
    check("沒有允許鈕", e.locator(".go").is_hidden() and e.locator(".alt").is_visible())
    e = fake(page, "denied")
    check("被拒絕", lambda: "被擋住" in e.locator("h3").inner_text())
    check(
        "寫出去哪裡開", "網址列" in e.locator("ol").inner_text() and e.locator(".alt").is_visible()
    )
    told = heard(page, "permission", "grant", "alternative")
    page.evaluate("() => { q.state = 'granted'; q.onchange(); }")
    check("開好自己更新", lambda: "可以用了" in e.locator("h3").inner_text())
    check("通知外面", told() == [["grant", {"kind": "camera"}]], told())
    e.locator(".alt").click()
    check("替代做法", told()[-1][0] == "alternative")


@pytest.mark.parametrize(
    "error, want",
    [(None, "可以用了"), ("NotAllowedError", "被擋住"), ("NotFoundError", "沒有相機")],
)
def test_permission_ask(blank, error, want):
    page, _ = blank("permission")
    e = fake(page, "prompt", error=error)
    e.locator(".go").click()
    check(
        "結果", lambda: want in e.locator("h3").inner_text(), lambda: e.locator("h3").inner_text()
    )
    if not error:
        check("拿到就關掉鏡頭", page.evaluate("window.stopped") == 1)


# ---------- 離線排隊 ----------


@pytest.fixture
def queue(blank):
    def open_(attrs="key=a"):
        page, _ = blank("offline", f"<curio-offline off {attrs}></curio-offline>")
        page.evaluate(
            "() => { window.got = []; document.querySelector('curio-offline').send = async x => { got.push(x.name); await new Promise(r => setTimeout(r, 60)); if (window.bad === x.name) throw new Error('伺服器說不行'); }; }"
        )
        return page, host(page, "offline")

    return open_


ADD = "(e, L) => { for (const name of L) e.queue({ name }); }"


def test_queue_sends_in_order(queue):
    page, e = queue()
    e.evaluate(ADD, ["甲", "乙", "丙", "丁"])
    check("都在等", e.locator(".ln li.wait").count() == 4 and page.evaluate("got") == [])
    e.get_by_role("button", name="取消「丁」").click()
    page.evaluate("window.bad = '乙'")
    e.evaluate(
        "e => { e.toggleAttribute('off'); e.toggleAttribute('off'); e.toggleAttribute('off'); }"
    )
    check(
        "照順序送完",
        lambda: page.evaluate("got") == ["甲", "乙", "丙"],
        lambda: page.evaluate("got"),
    )
    fail = e.locator(".ln li.fail")
    check("失敗留著並說原因", lambda: "伺服器說不行" in fail.inner_text())
    check("送完的收掉", lambda: e.locator(".ln li").count() == 1)
    page.evaluate("window.bad = ''")
    fail.get_by_role("button").click()
    check("再試一次", lambda: page.evaluate("got")[-1] == "乙" and e.locator(".ln").is_hidden())


def test_queue_survives_reload_and_two_tabs(queue, site):
    page, e = queue()
    e.evaluate(ADD, ["甲", "乙"])
    kept = page.evaluate("localStorage.getItem('curiobox-queue:a')")
    check("存在裝置上", [x["name"] for x in json.loads(kept)] == ["甲", "乙"], kept)
    page.reload()
    check("重新整理還在", lambda: e.locator(".ln li").count() == 2)
    page.evaluate(
        """async () => { const a = document.querySelector('curio-offline'), b = a.cloneNode(); document.body.append(b); await new Promise(r => setTimeout(r, 100)); window.ids = [];
          for (const e of [a, b]) e.send = async x => { ids.push(x.id); await new Promise(r => setTimeout(r, 50)); }; a.removeAttribute('off'); b.removeAttribute('off'); }"""
    )
    page.wait_for_timeout(900)
    ids = page.evaluate("ids")
    check("兩邊同時恢復也只送一次", len(ids) == 2 and len(set(ids)) == 2, ids)


# ---------- 沒送出去 ----------


def test_message_resend_in_place(blank):
    page, _ = blank("message", "<curio-message></curio-message>")
    e = host(page, "message")
    e.evaluate(
        "e => { window.n = 0; e.task = async s => { if (++n < 2) throw new Error('x'); return '收到：' + s; }; e.items = [{ q: '明天幾點集合？', fail: true }]; }"
    )
    again = e.get_by_role("button", name="沒送出去，點一下重送")
    check("原文還在", lambda: "明天幾點" in e.locator(".bb").inner_text())
    check("不只靠顏色", again.is_visible() and again.locator("svg").count() == 1)
    again.click()
    check("又失敗還是同一則", lambda: page.evaluate("n") == 1 and again.is_visible())
    again.click()
    check("送出去", lambda: "收到：明天幾點" in e.locator(".md").inner_text())
    check("沒有多出一則", e.locator(".bb").count() == 1 and e.locator(".n").count() == 0)


# ---------- 自動重試 ----------


def test_errorpage_backs_off_then_stops(blank):
    page, _ = blank("errorpage")
    page.clock.install()
    page.evaluate(
        "() => { const e = document.createElement('curio-errorpage'); e.setAttribute('auto', ''); window.at = []; e.task = async () => { at.push(Date.now()); throw new Error('x'); }; window.t0 = Date.now(); document.body.append(e); }"
    )
    page.clock.run_for(120_000)
    at = page.evaluate("[t0, ...at]")
    gaps = [round((b - a) / 1000) for a, b in itertools.pairwise(at)]
    check("間隔拉長，最多五次", gaps == [3, 6, 12, 24, 48], gaps)
    e = host(page, "errorpage")
    check("停下等人按", "5 次都不行" in e.locator(".m").inner_text())
    e.get_by_role("button", name="再試一次").click()
    check("按了就試", lambda: page.evaluate("at.length") == 6)


def test_errorpage_try_now(blank):
    page, _ = blank("errorpage", "<curio-errorpage auto></curio-errorpage>")
    e = host(page, "errorpage")
    e.evaluate("e => { e.task = async () => { window.done = 1; }; }")
    e.get_by_role("button", name="現在就試").click()
    check("不用等", lambda: page.evaluate("window.done") == 1)
    check("好了", lambda: "送出了" in e.locator("b").first.inner_text())


def test_errorpage_only_one_block(blank):
    page, _ = blank(
        "errorpage",
        "<curio-errorpage block><div style='height:180px'>今天的訂單</div></curio-errorpage><button id=b onclick='window.ok=1'>別的地方</button>",
    )
    e = host(page, "errorpage")
    was = e.bounding_box()["height"]
    check("平常看到內容", page.get_by_text("今天的訂單").is_visible())
    e.evaluate("e => { e.task = async () => {}; e.fail('訂單讀不到'); }")
    check(
        "換成錯誤",
        page.get_by_text("今天的訂單").is_hidden() and "訂單讀不到" in e.locator(".m").inner_text(),
    )
    check("高度差不多", abs(e.bounding_box()["height"] - was) < 40, e.bounding_box())
    page.click("#b")
    check("其他地方照常", page.evaluate("window.ok") == 1)
    e.get_by_role("button", name="再試一次").click()
    check("成功換回來", lambda: page.get_by_text("今天的訂單").is_visible())


# ---------- 打錯字 ----------


@pytest.mark.parametrize(
    "typed, want",
    [
        ("減少東態", "減少動態"),
        ("毛坡璃", "毛玻璃"),
        ("無障愛", "無障礙"),
        ("標籤交及", "標籤交集"),
        ("stiky", "sticky"),
        ("popovr", "popover"),
        ("mtoion", "motion"),
    ],
)
def test_search_suggests(blank, typed, want):
    page, _ = blank("searchbox", "<curio-searchbox></curio-searchbox>")
    e = host(page, "searchbox")
    e.locator("input").fill(typed)
    got = e.locator("[data-w]").all_inner_texts()
    check("有建議", want in got and len(got) <= 3, got)
    check("沒有改掉打的字", e.locator("input").input_value() == typed)
    e.locator(f"[data-w='{want}']").click()
    check("點了才換", e.locator("input").input_value() == want and e.locator("mark").count() > 0)


def test_search_stays_quiet_when_nothing_is_close(blank):
    page, _ = blank("searchbox", "<curio-searchbox></curio-searchbox>")
    e = host(page, "searchbox")
    for typed in ("火車時刻", "zzzzzz", "貓"):
        e.locator("input").fill(typed)
        check("不亂猜", e.locator("[data-w]").count() == 0, e.locator("li").inner_text())


# ---------- 重寄 ----------


def test_otp_resend(blank):
    page, _ = blank("otp")
    page.clock.install()
    page.evaluate("document.body.innerHTML = '<curio-otp name=login resend=30></curio-otp>'")
    e = host(page, "otp")
    e.evaluate("e => { e.resend = async () => { window.sent = (window.sent || 0) + 1; }; }")
    b = e.locator(".re")
    wide = set()
    for _ in range(4):
        page.clock.run_for(7_000)
        wide.add(b.evaluate("b => b.offsetWidth"))
    check("還不能按", b.is_disabled())
    page.clock.run_for(3_000)
    wide.add(b.evaluate("b => b.offsetWidth"))
    check("寬度不變", len(wide) == 1, wide)
    b.click()
    check("真的寄出", lambda: page.evaluate("window.sent") == 1)
    check("說明舊的不能用", "舊的不能用" in e.locator("small").inner_text())
    page.clock.run_for(12_000)
    page.evaluate("document.body.innerHTML = '<curio-otp name=login resend=30></curio-otp>'")
    check("重新載入接著數", lambda: "18 秒" in b.inner_text(), lambda: b.inner_text())


# ---------- 二選一 ----------


def test_merge_for_people(blank):
    page, _ = blank("merge", "<curio-merge people></curio-merge>")
    e = host(page, "merge")
    told = heard(page, "merge", "resolve")
    check("不預選", e.locator("[aria-checked=true]").count() == 0)
    first = e.locator(".ver").first.inner_text()
    check(
        "誰、什麼時候、改成什麼", all(t in first for t in ("林書安", "十分鐘前", "早上七點")), first
    )
    check("不同的字標出來", e.locator(".ver mark").first.inner_text() == "七")
    e.locator(".ver").nth(0).click()
    check("還沒選完", told() == [])
    e.locator(".ver").nth(3).click()
    got = told()[-1][1]
    check("選的值", got["values"][0].startswith("早上七點") and "頭燈" in got["values"][1], got)
    check("沒選的留著", got["kept"][0]["who"] == "周子維", got)
    e.locator(".ver").nth(1).click()
    check("換回來", told()[-1][1]["values"][0].startswith("早上八點"))
    e.locator(".ver").nth(1).focus()
    page.keyboard.press("ArrowLeft")
    check("方向鍵", e.evaluate("e => e.root.activeElement.innerText").startswith("林"))


# ---------- 緩衝 ----------


@pytest.mark.parametrize("name, tag", [("video", "video"), ("audio", "audio")])
def test_buffering(blank, name, tag):
    page, _ = blank(name)
    page.evaluate(
        """n => { window.media = []; const A = window.Audio; window.Audio = function () { const a = new A(); media.push(a); return a; };
          document.body.innerHTML = `<curio-${n} src="/none.bin"></curio-${n}>`; if (n === 'video') media.push(document.querySelector('curio-video').root.querySelector('video'));
          const m = media[0]; window.stop_ = false; Object.defineProperty(m, 'paused', { get: () => stop_ }); m.play = async () => { window.played = 1; }; }""",
        name,
    )
    text = "() => (document.querySelector('curio-video')?.root.querySelector('.wt span') || document.querySelector('curio-audio').root.querySelector('.wt')).textContent"
    fire = "n => media[0].dispatchEvent(new Event(n))"
    page.evaluate(fire, "waiting")
    page.wait_for_timeout(120)
    page.evaluate(fire, "playing")
    page.wait_for_timeout(350)
    check("短短停一下不顯示", page.evaluate(text) == "")
    page.evaluate(fire, "waiting")
    check("超過 0.3 秒才說", lambda: "正在等" in page.evaluate(text))
    page.evaluate(fire, "playing")
    check("恢復就拿掉", page.evaluate(text) == "")
    page.evaluate("() => { stop_ = true; }")
    page.evaluate(fire, "waiting")
    page.wait_for_timeout(450)
    check("暫停中不顯示", page.evaluate(text) == "" and page.evaluate("window.played") is None)


@pytest.mark.parametrize(
    ("state", "devices", "want"),
    [
        ("prompt", ["videoinput"], "ask"),
        ("prompt", ["audioinput"], "none"),
        ("granted", ["videoinput"], "granted"),
        ("denied", ["videoinput"], "denied"),
    ],
)
def test_permission_follows_the_rules_in_every_state(show, state, devices, want):
    """這台電腦有沒有攝影機，決定自動檢查看到哪一種畫面；四種都固定下來各量一次。"""
    page = show([["permission", "", ["components/permission.js"]]])
    fake(page, state, devices)
    page.evaluate(
        "document.body.innerHTML = '<div class=spot data-who=permission><curio-permission></curio-permission></div>'"
    )
    e = host(page, "permission")
    check("是這一種畫面", lambda: want in e.locator(".o").get_attribute("class").split())
    page.wait_for_timeout(400)
    found = measure(page)
    check("圓角、間距、觸控區、數字", not found, told(found))
