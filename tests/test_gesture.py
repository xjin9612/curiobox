"""手勢：短距離快甩算數，最後往回甩就取消；瀏覽器中途接手時回到按下前的樣子。"""

import pytest
from support import check
from test_data import blank as blank

# 每個元件從哪裡開始拖
GRAB = {
    "cardindex": "[tabindex='0']",
    "crop": ".r",
    "dayring": "[role=slider]",
    "dial": "[role=slider]",
    "elastic": "[role=slider]",
    "knob": "button",
    "notchdial": "button",
    "pilltabs": "button",
    "planet": "[role=slider]",
    "range": "button",
    "ringrange": "[role=slider]",
    "ruler": "[role=slider]",
    "segment": "button",
    "slider": "[role=slider]",
    "stepper": "[role=spinbutton]",
    "strata": "[role=slider],[tabindex='0']",
    "sunrise": "[role=slider]",
    "switch": "button",
    "tabbar": "nav button",
    "timeslot": "[role=slider],.t",
    "trim": "[role=slider]",
    "wheel": "[role=spinbutton],[tabindex='0']",
    "windows": ".h",
    "xypad": "input,.o",
    "tearlist": ".note",
    "sortable": "li",
    "tree": ".n",
    "kanban": ".k",
    "swipe": ".c",
    "globe": ".g",
    "carousel": ".s",
}
DRAG = """async ([sel, dx, dy, last, end, kind]) => {
  const e = document.querySelector('[data-me]'), t = e.root.querySelector(sel), wait = ms => new Promise(r => setTimeout(r, ms)), r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  Element.prototype.setPointerCapture = () => {};
  const send = (type, a, b) => (e.root.elementFromPoint(x, y) || t).dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 7, pointerType: kind, isPrimary: true, clientX: x + a, clientY: y + b, button: 0, buttons: 1 }));
  send('pointerdown', 0, 0); await wait(260);
  for (let i = 1; i <= 6; i++) { send('pointermove', dx * i / 6, dy * i / 6); await wait(12); }
  let [a, b] = [dx, dy]; for (let i = 1; last && i <= 3; i++) { a = dx + last[0] * i / 3; b = dy + last[1] * i / 3; send('pointermove', a, b); await wait(12); }
  send(end, a, b);
}"""
STATE = """e => JSON.stringify([(() => { try { return e.value ?? null; } catch { return null; } })(), e.hasAttribute('checked'), e.root.querySelectorAll('li').length,
  [...e.root.querySelectorAll('[aria-valuenow],[aria-selected=true],[aria-current],[aria-checked=true],[aria-pressed=true]')].filter(x => x.role !== 'separator').map(x => x.getAttribute('aria-valuenow') || x.textContent.trim())])"""


def mount(blank, name):
    page, errors = blank(
        name, f"<div style='width:420px;padding:40px'><curio-{name} data-me></curio-{name}></div>"
    )
    page.wait_for_timeout(300)
    return page, page.locator(f"curio-{name}"), errors


@pytest.mark.parametrize("way", [(110, 0), (0, 110)], ids=["橫", "直"])
@pytest.mark.parametrize("name", GRAB)
def test_browser_takeover_restores(blank, name, way):
    page, host, errors = mount(blank, name)
    before = host.evaluate(STATE)
    host.evaluate(
        "e => { window.told = []; for (const n of ['archive', 'remove', 'move', 'reorder', 'delete']) e.addEventListener(n, () => told.push(n)); }"
    )
    page.evaluate(DRAG, [GRAB[name], *way, None, "pointercancel", "touch"])
    check("回到原本的樣子", lambda: host.evaluate(STATE) == before, lambda: host.evaluate(STATE))
    page.wait_for_timeout(400)
    check("過一下還是一樣", host.evaluate(STATE) == before, host.evaluate(STATE))
    check("沒有當成放手", page.evaluate("told") == [], page.evaluate("told"))
    check("沒有錯誤", not errors, errors)


# 自己處理指標，或放手才算數的
HOLD = {
    "agenda": ".g .v",
    "deck": "[role=group],[tabindex='0']",
    "filmroll": ".v",
    "hold": "button",
    "lens": "button",
    "panzoom": ".v",
    "plug": "button",
    "plan": ".n",
    "seal": "button,[role=slider]",
    "slide": "button,[role=slider]",
    "split": "[role=separator]",
    "unwrap": ".g,button",
    "video": "[role=slider],input[type=range]",
    "voice": "[role=slider],canvas",
    "wallet": "button",
    "weekdays": "button",
    "rows": "button",
    "gantt": ".t",
    "audio": ".w",
    "calendar": ".g [data-t]",
    "cloth": ".o",
    "cord": ".k",
    "dash": ".mv",
    "deskcal": ".p",
    "dragcancel": "button",
    "heatmap": ".g",
    "liquid": ".o",
    "longlist": ".b2",
    "magnet": "button",
    "panel": "[role=slider]",
    "peel": ".k",
    "popover": ".a",
    "pull": ".s",
    "reactions": ".m",
    "scratch": "canvas",
    "scrub": ".thumb",
    "series": ".g",
    "sign": "canvas",
    "table": "tbody td[tabindex]",
    "ticket": ".s",
    "viewport": ".h",
    "welcome": ".o",
}
# 要加上這些屬性才拖得動
MORE = {"dash": "edit", "filmroll": "open", "switch": "look=swiss"}
TOLD = "e => { window.told = []; const f = e.dispatchEvent.bind(e); e.dispatchEvent = v => { if (v instanceof CustomEvent) told.push([v.type, v.detail?.value ?? null]); return f(v); }; }"
VALUE = """e => { let v = null; try { v = e.value ?? null; } catch {}
  return JSON.stringify([v, e.getAttribute('value'), e.hasAttribute('checked')]); }"""


def center(loc):
    b = loc.bounding_box()
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


@pytest.mark.parametrize("lock", ["disabled", "readonly"])
@pytest.mark.parametrize("way", [(90, 0), (0, 60)], ids=["橫", "直"])
@pytest.mark.parametrize("name", [*GRAB, *HOLD])
def test_locking_midway_stops_the_drag(blank, name, way, lock):
    """拖到一半被停用或變成唯讀：數值停在當下，繼續拖、解除、放手之後都不再變，也不再發事件。"""
    page, errors = blank(
        name,
        f"<form style='width:420px;padding:40px'><curio-{name} name=x {MORE.get(name, '')}></curio-{name}></form>",
    )
    if name == "switch":
        page.add_script_tag(url="looks/switch/swiss.js")
    page.wait_for_timeout(300)
    host = page.locator(f"curio-{name}")
    form = host.evaluate(
        "e => !!e.internals || e.constructor.observedAttributes.includes('readonly')"
    )
    if lock == "readonly" and not form:
        pytest.skip("這個元件不支援唯讀")
    host.evaluate(TOLD)
    first = host.evaluate(STATE)
    x, y = center(host.locator((GRAB | HOLD)[name]).first)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + way[0] / 2, y + way[1] / 2, steps=4)
    page.wait_for_timeout(60)
    value, at, live = host.evaluate(
        f"e => {{ const r = [({VALUE})(e), ({STATE})(e), told.length > 0]; told = []; e.setAttribute('{lock}', ''); return r; }}"
    )
    page.mouse.move(x + way[0], y + way[1], steps=4)
    page.wait_for_timeout(500)
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))
    check("數值停在當下", host.evaluate(VALUE) == value, (value, host.evaluate(VALUE)))
    now = host.evaluate(STATE)
    # 放手才算數的，畫面回到拖之前；邊拖邊改的停在當下
    check("畫面與數值一致", now == at or (not live and now == first), (first, at, now))
    host.evaluate(f"e => e.removeAttribute('{lock}')")
    page.mouse.move(x, y, steps=3)
    page.mouse.up()
    page.wait_for_timeout(100)
    check("解除後不會接著拖，放手也不算點擊", page.evaluate("told") == [] and host.evaluate(VALUE) == value, (page.evaluate("told"), value, host.evaluate(VALUE)))  # fmt: skip
    sent = host.evaluate(
        "e => { const all = () => JSON.stringify([...new FormData(e.closest('form'))]), was = all(); e.tally?.(); return [was, all()]; }"
    )
    check("表單送出的就是停下來的值", sent[0] == sent[1], sent)
    check("沒有錯誤", not errors, errors)


def hear(page, *names):
    """記下頁面上收到的事件與當時的值。"""
    page.evaluate(
        "ns => { window.told = []; for (const n of ns) document.addEventListener(n, e => told.push([n, e.target.localName])); }",
        names,
    )


@pytest.mark.parametrize(
    "lock",
    ["f.disabled = true", "s.setAttribute('disabled', '')", "s.setAttribute('readonly', '')"],
    ids=["fieldset", "停用", "唯讀"],
)
@pytest.mark.parametrize("touch", [False, True], ids=["滑鼠", "手指"])
@pytest.mark.parametrize("name", ["model", "rate", "compare", "color", "pager"])
def test_browser_own_slider_stops_too(blank, name, touch, lock):
    """瀏覽器自己的滑桿不理會 inert，拖到一半一樣要停。"""
    page, _ = blank(
        name,
        f"<form style='width:420px;padding:40px'><fieldset><curio-{name} name=x open></curio-{name}></fieldset></form>",
    )
    page.wait_for_timeout(300)
    host = page.locator(f"curio-{name}")
    takes = host.evaluate(
        "e => [!!e.constructor.formAssociated, e.constructor.observedAttributes.includes('readonly') || !!e.internals]"
    )
    if (lock.startswith("f.") and not takes[0]) or ("readonly" in lock and not takes[1]):
        pytest.skip("這個元件不支援這種鎖定")
    if name == "model":
        host.locator("button").first.click()
        page.wait_for_timeout(500)
    bar = host.locator("input[type=range]").first
    x, y = center(bar)
    now = "e => [e.root.querySelector('input[type=range]').value, e.value ?? null, e.getAttribute('value')].join()"
    cdp = page.context.new_cdp_session(page)

    def to(px, kind="Move"):
        if touch:
            points = [] if kind == "End" else [{"x": px, "y": y}]
            cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": points})
        else:
            page.mouse.move(px, y)
            {"Start": page.mouse.down, "End": page.mouse.up}.get(kind, lambda: None)()

    first = host.evaluate(now)
    to(x, "Start")
    for d in (12, 24, 36, 48):
        to(x + d)
    at = host.evaluate(now)
    check("拖得動", at != first, (first, at))
    hear(page, "change", "input")
    host.evaluate(f"s => {{ const f = s.closest('fieldset'); {lock}; }}")
    check("鎖住的當下不變", host.evaluate(now) == at, (at, host.evaluate(now)))
    for d in (70, 90, 110):
        to(x + d)
    to(x + 110, "End")
    page.wait_for_timeout(150)
    check("之後也不變", host.evaluate(now) == at, (at, host.evaluate(now)))
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))


@pytest.fixture
def sliding(blank):
    """按住一條滑桿拖到一半。回傳頁面、滑桿，和讀值的函式。"""

    def start(body, name="slider", grab="[role=slider]"):
        page, errors = blank(name, f"<form style='width:420px;padding:40px'>{body}</form>")
        page.wait_for_timeout(300)
        host = page.locator(f"curio-{name}")
        x, y = center(host.locator(grab).first)
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 40, y, steps=4)
        return page, host, x, y, errors

    return start


def test_outer_lock_stops_the_inner_drag(sliding, site):
    """包在外面的元件停用時，裡面正在拖的也停在當下。"""
    page, host, x, y, _ = sliding("<div id=o><curio-slider name=x></curio-slider></div>")
    page.mouse.up()
    page.add_script_tag(url="components/split.js")
    page.evaluate(
        "() => { const s = document.createElement('curio-split'), i = document.querySelector('curio-slider'); i.slot = 'a'; o.append(s); s.append(i); }"
    )
    page.wait_for_timeout(300)
    x, y = center(host.locator("[role=slider]"))
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 20, y, steps=4)
    at = host.evaluate("e => e.value")
    hear(page, "change")
    page.evaluate("document.querySelector('curio-split').setAttribute('disabled', '')")
    page.mouse.move(x + 60, y, steps=4)
    page.mouse.up()
    check("停在當下", host.evaluate("e => e.value") == at, (at, host.evaluate("e => e.value")))
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))


@pytest.mark.parametrize("lock", ["disabled", "readonly"])
def test_locking_inside_the_first_change(blank, lock):
    """收到第一次 change 就鎖住：停在那個值。"""
    page, _ = blank("slider", "<form style='width:420px;padding:40px'><curio-slider></curio-slider></form>")  # fmt: skip
    page.wait_for_timeout(300)
    host = page.locator("curio-slider")
    host.evaluate(
        f"e => {{ window.told = []; e.addEventListener('change', v => {{ told.push(v.detail.value); e.setAttribute('{lock}', ''); }}); }}"
    )
    b = host.locator(".ar").bounding_box() if host.locator(".ar").count() else host.bounding_box()
    x, y = b["x"] + b["width"] * 0.9, center(host.locator("[role=slider]"))[1]
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 120, y, steps=5)
    page.mouse.up()
    told = page.evaluate("told")
    check("只發一次", len(told) == 1, told)
    check("停在那個值", host.evaluate("e => e.value") == told[0], (told, host.evaluate("e => e.value")))  # fmt: skip
    check("沒有留下拖曳中的樣子", not host.evaluate("e => e.root.querySelector('.down,.free')"))


def test_redrawn_node_still_stops(sliding):
    """按下的那一塊在拖的時候被重畫，停用一樣停得下來。"""
    page, host, x, y, _ = sliding("<curio-timeslot></curio-timeslot>", "timeslot", ".t")
    page.mouse.up()
    x, y = center(host.locator(".t b").last)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y, steps=3)
    at = host.evaluate("e => JSON.stringify(e.value)")
    hear(page, "change")
    host.evaluate("e => e.setAttribute('disabled', '')")
    page.mouse.move(x + 90, y, steps=4)
    page.mouse.up()
    now = host.evaluate("e => JSON.stringify(e.value)")
    check("停在當下", now == at, (at, now))
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))


def test_second_finger_does_not_hide_the_first(blank):
    """第一指在拖、第二指按在別處時停用：第一指也停。"""
    page, _ = blank("slider", "<form style='width:420px;padding:40px'><curio-slider></curio-slider></form>")  # fmt: skip
    page.wait_for_timeout(300)
    host = page.locator("curio-slider")
    x, y = center(host.locator("[role=slider]"))
    cdp = page.context.new_cdp_session(page)

    def touch(kind, *xs):
        points = [{"x": a, "y": y, "id": i} for i, a in enumerate(xs)]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    touch("touchStart", x)
    touch("touchMove", x + 20)
    touch("touchMove", x + 30)
    touch("touchStart", x + 30, x - 60)
    at = host.evaluate("e => e.value")
    hear(page, "change")
    host.evaluate("e => e.setAttribute('disabled', '')")
    touch("touchMove", x + 60, x - 60)
    touch("touchMove", x + 90, x - 60)
    touch("touchEnd")
    check("停在當下", host.evaluate("e => e.value") == at, (at, host.evaluate("e => e.value")))
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))


def test_stopping_leaves_no_listeners(sliding):
    """停過、放手、移除之後，window 上的監聽回到原本的數量。"""
    page, host, x, y, _ = sliding("<curio-slider></curio-slider>")
    page.mouse.up()
    cdp = page.context.new_cdp_session(page)

    def count():
        node = cdp.send("Runtime.evaluate", {"expression": "window"})["result"]["objectId"]
        L = cdp.send("DOMDebugger.getEventListeners", {"objectId": node})["listeners"]
        return sorted(v["type"] for v in L)

    page.wait_for_timeout(50)
    was = count()
    for lock in ("disabled", "readonly"):
        x, y = center(host.locator("[role=slider]"))
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 20, y, steps=3)
        host.evaluate(f"e => e.setAttribute('{lock}', '')")
        page.mouse.up()
        host.evaluate(f"e => e.removeAttribute('{lock}')")
    page.wait_for_timeout(50)
    check("沒有殘留", count() == was, (was, count()))


def test_writes_while_stopping_are_kept(sliding):
    """停下來之後由程式寫進去的值不會被蓋掉。"""
    page, host, x, y, _ = sliding("<curio-slider></curio-slider>")
    host.evaluate("e => { e.setAttribute('disabled', ''); e.setAttribute('value', 81); }")
    page.mouse.move(x + 90, y, steps=3)
    page.mouse.up()
    check("留著寫進去的值", host.evaluate("e => e.value") == 81, host.evaluate("e => e.value"))


@pytest.mark.parametrize(
    ("name", "grab", "way"),
    [
        ("timeslot", ".t", (60, 0)),
        ("weekdays", "button", (90, 0)),
        ("calendar", ".g [data-t]", (90, 0)),
        ("sign", "canvas", (60, 20)),
        ("slider", "[role=slider]", (40, 0)),
    ],
)
def test_form_sends_the_stopped_value(blank, name, grab, way):
    """整份表單停用再恢復，送出的就是畫面上停下來的值。"""
    page, _ = blank(name, f"<form style='width:420px;padding:40px'><fieldset><curio-{name} name=x></curio-{name}></fieldset></form>")  # fmt: skip
    page.wait_for_timeout(300)
    x, y = center(page.locator(f"curio-{name}").locator(grab).first)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + way[0], y + way[1], steps=5)
    sent, full = page.evaluate(
        """() => { const f = document.querySelector('fieldset'), e = f.firstChild, all = () => [...new FormData(f.form)].map(([k, v]) => [k, String(v)]).join(';');
        f.disabled = true; f.disabled = false; const now = all(); e.tally(); return [now, all()]; }"""
    )
    page.mouse.up()
    check("送出停下來的值", sent and sent == full, (sent, full))


@pytest.mark.parametrize(
    ("name", "key", "told"),
    [
        ("context", " ", "select"),
        ("hold", " ", "confirm"),
        ("slide", "Enter", "confirm"),
        ("seal", "Enter", None),
        ("dragcancel", " ", "confirm"),
    ],
)
def test_locking_stops_a_held_key(blank, name, key, told):
    """按住按鍵到一半被停用，動作一樣取消。"""
    page, _ = blank(
        name, f"<div style='width:420px;padding:40px'><curio-{name}></curio-{name}></div>"
    )
    page.wait_for_timeout(300)
    host = page.locator(f"curio-{name}")
    if name == "context":
        host.locator("[tabindex='0']").first.focus()
        page.keyboard.press("Delete")
    else:
        host.locator("button,[role=slider]").first.focus()
    page.keyboard.down(key)
    page.wait_for_timeout(150)
    host.evaluate(TOLD)
    host.evaluate("e => e.setAttribute('disabled', '')")
    page.wait_for_timeout(1600)
    page.keyboard.up(key)
    check("沒有執行", page.evaluate("told") == [], (told, page.evaluate("told")))


def test_finger_release_after_unlock_is_not_a_tap(blank):
    """手指的點擊比放手晚到，叫停過的那一次也不算。"""
    page, _ = blank("knob", "<div style='padding:60px'><curio-knob></curio-knob></div>")
    page.wait_for_timeout(300)
    host = page.locator("curio-knob")
    host.evaluate(TOLD)
    x, y = center(host.locator("button"))
    cdp = page.context.new_cdp_session(page)

    def touch(kind, *points):
        points = [{"x": a, "y": y} for a in points]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    for _ in range(4):
        touch("touchStart", x)
        touch("touchMove", x + 6)
        host.evaluate(
            "e => { e.setAttribute('disabled', ''); void e.offsetWidth; e.removeAttribute('disabled'); }"
        )
        touch("touchEnd")
        page.wait_for_timeout(450)
    check("沒有切換", page.evaluate("told") == [], page.evaluate("told"))


def test_carousel_stays_on_the_slide_it_reached(blank):
    page, host, _ = mount(blank, "carousel")
    host.evaluate(
        "e => { window.told = []; e.addEventListener('change', v => told.push(v.detail.index)); }"
    )
    x, y = center(host.locator(".s"))
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 200, y, steps=8)
    check("已經換到第二張", lambda: page.evaluate("told") == [1], lambda: page.evaluate("told"))
    host.evaluate("e => e.setAttribute('disabled', '')")
    page.wait_for_timeout(700)
    page.mouse.up()
    check("停在第二張", page.evaluate("told") == [1], page.evaluate("told"))


@pytest.mark.parametrize("kind", ["", "pay"])
def test_carousel_by_finger_stays_too(blank, kind):
    """手指滑是瀏覽器自己捲的，停用一樣要停。"""
    page, _ = blank("carousel", f"<div style='width:420px;padding:40px'><curio-carousel kind='{kind}'></curio-carousel></div>")  # fmt: skip
    page.wait_for_timeout(300)
    host = page.locator("curio-carousel")
    host.evaluate(TOLD)
    x, y = center(host.locator(".s"))
    cdp = page.context.new_cdp_session(page)

    def touch(what, *points):
        points = [{"x": a, "y": y} for a in points]
        cdp.send("Input.dispatchTouchEvent", {"type": what, "touchPoints": points})

    def swipe(*ds):
        for d in ds:
            touch("touchMove", x + 120 - d)
            page.wait_for_timeout(16)

    touch("touchStart", x + 120)
    swipe(20, 50, 80)
    host.evaluate("e => e.setAttribute('disabled', '')")
    swipe(120, 180, 240)
    touch("touchEnd")
    page.wait_for_timeout(600)
    check("沒有換張", page.evaluate("told") == [], page.evaluate("told"))
    host.evaluate("e => e.removeAttribute('disabled')")
    touch("touchStart", x + 120)
    swipe(20, 50, 80, 120, 180, 240)
    touch("touchEnd")
    check("恢復之後照常能滑", lambda: page.evaluate("told") != [])


def test_menu_held_delete(blank):
    """按住刪除時關掉選單就取消；刪除完成後，還按著的鍵不會再打開選單。"""
    page, _ = blank("context", "<curio-context></curio-context>")
    page.wait_for_timeout(300)
    host = page.locator("curio-context")
    host.evaluate(TOLD)

    def hold():
        host.locator("[tabindex='0']").first.focus()
        page.keyboard.press("Delete")
        page.keyboard.down(" ")

    hold()
    page.wait_for_timeout(180)
    page.keyboard.press("Escape")
    page.wait_for_timeout(1300)
    page.keyboard.up(" ")
    check("關掉就取消", page.evaluate("told") == [], page.evaluate("told"))
    hold()
    for _ in range(24):
        page.wait_for_timeout(60)
        page.keyboard.down(" ")
    page.keyboard.up(" ")
    check("只刪除一次", len(page.evaluate("told")) == 1, page.evaluate("told"))


def test_pull_by_finger_goes_back(blank):
    page, host, _ = mount(blank, "pull")
    host.evaluate(TOLD)
    x, y = center(host.locator(".s"))
    y -= 80
    cdp = page.context.new_cdp_session(page)

    def touch(kind, *points):
        points = [{"x": x, "y": a} for a in points]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    touch("touchStart", y)
    for d in (20, 60, 100, 180):
        touch("touchMove", y + d)
    host.evaluate("e => e.setAttribute('disabled', '')")
    for d in (200, 220):
        touch("touchMove", y + d)
    touch("touchEnd")
    page.wait_for_timeout(1600)
    check("沒有更新", page.evaluate("told") == [], page.evaluate("told"))
    check("收回去了", host.evaluate("e => e.root.querySelector('.s').style.transform") in ("", "translateY(0px)"))  # fmt: skip


@pytest.mark.parametrize("how", ["停用", "中斷"])
def test_panel_does_not_save_when_stopped(blank, how):
    page, host, _ = mount(blank, "panel")
    host.evaluate(
        "e => { window.saved = []; e.save = v => { saved.push(v); return Promise.reject(new Error('x')); }; }"
    )
    page.wait_for_timeout(100)
    bar = host.locator("[role=slider]").first
    was = bar.get_attribute("aria-valuenow")
    x, y = center(bar)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 30, steps=4)
    at = bar.get_attribute("aria-valuenow")
    if how == "停用":
        host.evaluate("e => e.setAttribute('disabled', '')")
    else:
        at = was
        page.evaluate(
            "dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' }))"
        )
    page.mouse.up()
    page.wait_for_timeout(200)
    check("沒有去儲存", page.evaluate("saved") == [], page.evaluate("saved"))
    check("停用停在當下，中斷回到拖之前", bar.get_attribute("aria-valuenow") == at)


@pytest.mark.parametrize("how", ["停用", "中斷"])
@pytest.mark.parametrize("name", ["scrollarea", "scratch"])
def test_stopping_does_not_finish_the_action(blank, name, how):
    """停用或被瀏覽器中斷時不照放手處理：不滑出去，也不揭開。"""
    page, host, _ = mount(blank, name)
    host.evaluate(TOLD)
    if name == "scrollarea":
        x, y = center(host.locator(".th, .thumb, [class*=th]").first)
        path = [(x, y + 12), (x, y + 24), (x, y + 38)]
    else:
        b = host.locator("canvas").bounding_box()
        left, right = b["x"] + 2, b["x"] + b["width"] - 2
        one, two, three = (b["y"] + b["height"] * k for k in (0.17, 0.5, 0.83))
        x, y = left, one
        # 刮掉一半以上，但還沒到它自己檢查面積的次數
        path = [(right, one), (right, two), (left, two), (left, three), (right, three)]
    page.mouse.move(x, y)
    page.mouse.down()
    for a, b_ in path:
        page.mouse.move(a, b_)
    top = "e => e.root.querySelector('.vp')?.scrollTop ?? 0"
    stop = {
        "停用": "e.setAttribute('disabled', '')",
        "中斷": "dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' }))",
    }[how]
    at = host.evaluate(f"e => {{ told = []; {stop}; return ({top})(e); }}")
    page.wait_for_timeout(500)
    page.mouse.up()
    check("沒有再發事件", page.evaluate("told") == [], page.evaluate("told"))
    check("沒有再滑", abs(host.evaluate(top) - at) <= 1, (at, host.evaluate(top)))


AGAIN = [
    ("ruler", "[role=slider]", "el.getAttribute('value')"),
    ("notchdial", "button", "el.getAttribute('value')"),
    (
        "wheel",
        "[role=spinbutton] >> nth=1",
        "[el.getAttribute('value'), el.root.querySelectorAll('[role=spinbutton]')[1].getAttribute('aria-valuenow'), el.value].join()",
    ),
]


@pytest.mark.parametrize(("name", "grab", "read"), AGAIN, ids=[a[0] for a in AGAIN])
def test_grabbing_before_it_settles_keeps_the_choice(blank, name, grab, read):
    """剛選好、動畫還沒到位就再按住，這時停用要留在選好的值。"""
    page, host, _ = mount(blank, name)
    part = host.locator(grab).first
    x, y = center(part)
    away = {"ruler": (60, 0), "notchdial": (0, 0), "wheel": (0, 38)}[name]
    page.mouse.click(x + away[0], y + away[1])
    was = host.evaluate(f"el => {read}")
    check("先選了一個值", was is not None, was)
    hear(page, "change")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 7, y + 7, steps=2)
    host.evaluate("e => e.setAttribute('disabled', '')")
    page.mouse.up()
    check("還是那個值", host.evaluate(f"el => {read}") == was, (was, host.evaluate(f"el => {read}")))  # fmt: skip
    check("沒有發事件", page.evaluate("told") == [], page.evaluate("told"))


@pytest.mark.parametrize(
    ("name", "grab", "to"), [("ruler", "[role=slider]", 90), ("notchdial", "button", 2)]
)
def test_old_drag_does_not_touch_the_redrawn_one(blank, name, grab, to):
    """拖到一半整個重畫，舊的拖曳不能蓋掉之後寫進去的值。"""
    page, host, _ = mount(blank, name)
    x, y = center(host.locator(grab).first)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y, steps=4)
    host.evaluate("e => { e.redraw(); }")
    page.wait_for_timeout(100)
    host.evaluate(f"e => {{ e.setAttribute('value', {to}); e.setAttribute('disabled', ''); }}")
    page.mouse.up()
    check("留著新的值", host.evaluate("e => e.getAttribute('value')") == str(to), host.evaluate("e => e.getAttribute('value')"))  # fmt: skip


def test_released_inside_a_frame(blank):
    """在 iframe 裡放開時外面收不到，滑鼠回來也不會接著拖。"""
    page, _ = blank(
        "slider",
        "<div style='width:420px;padding:40px'><curio-slider></curio-slider><iframe style='width:400px;height:200px'></iframe></div>",
    )
    page.wait_for_timeout(300)
    host = page.locator("curio-slider")
    x, y = center(host.locator("[role=slider]"))
    fx, fy = center(page.locator("iframe"))
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 20, y, steps=3)
    page.mouse.move(fx, fy, steps=3)
    page.mouse.up()
    page.mouse.move(x + 20, y)
    at = host.evaluate("e => e.value")
    page.mouse.move(x + 90, y, steps=3)
    check("沒有接著拖", host.evaluate("e => e.value") == at, (at, host.evaluate("e => e.value")))


def test_stream_tells_when_it_ends(blank):
    page, _ = blank("stream", "<curio-stream></curio-stream>")
    hear(page, "end")
    page.locator("curio-stream").evaluate("e => { e.push?.('!'); e.end?.(); }")
    check("播完會發 end", lambda: len(page.evaluate("told")) >= 1, lambda: page.evaluate("told"))


@pytest.fixture
def photo(blank):
    page, host, _ = mount(blank, "lightbox")
    host.locator(".g button").nth(1).click()
    page.wait_for_timeout(700)

    def label():
        return host.locator(".v [aria-label],.v img").first.get_attribute("aria-label")

    return page, host.locator("dialog"), label


@pytest.mark.parametrize(
    "move, last, end, closes",
    [
        ((0, 60), None, "pointerup", True),
        ((0, 130), None, "pointerup", True),
        ((0, 120), (0, -70), "pointerup", False),
        ((0, 130), None, "pointercancel", False),
    ],
    ids=["短而快", "拖很遠", "最後往回甩", "被接手"],
)
def test_lightbox_close(photo, move, last, end, closes):
    page, dialog, _ = photo
    page.evaluate(DRAG, [".v", *move, last, end, "touch"])
    page.wait_for_timeout(700)
    check("有沒有關", (not dialog.evaluate("d => d.open")) == closes)
    if not closes:
        check("回到正中間", lambda: dialog.locator(".v").evaluate("v => !v.style.transform"))


def test_lightbox_flick_sideways(photo):
    page, dialog, label = photo
    before = label()
    page.evaluate(DRAG, [".v", -60, 0, None, "pointerup", "touch"])
    page.wait_for_timeout(400)
    check("快甩換下一張", label() != before)
    now = label()
    page.evaluate(DRAG, [".v", -120, 0, [80, 0], "pointerup", "touch"])
    page.wait_for_timeout(400)
    check("往回甩不換", label() == now)
    check("沒有關掉", dialog.evaluate("d => d.open"))


def test_drawer_takeover_stays(blank):
    page, host, _ = mount(blank, "drawer")
    host.locator(".go").click()
    page.wait_for_timeout(700)
    top = "e => Math.round(e.root.querySelector('dialog').getBoundingClientRect().top)"
    was = host.evaluate(top)
    page.evaluate(DRAG, [".g", 0, 260, None, "pointercancel", "touch"])
    check("回到原本的高度", lambda: abs(host.evaluate(top) - was) <= 1, lambda: host.evaluate(top))
    check("沒有關掉", host.locator("dialog").evaluate("d => d.open"))


def test_carousel_mouse_flick(blank):
    page, host, _ = mount(blank, "carousel")
    now = "e => Math.round(e.root.querySelector('.s').scrollLeft)"
    was = host.evaluate(now)
    # 甩的速度用固定的時鐘算，電腦忙的時候才不會變成慢慢拖
    page.evaluate("let t = performance.now(); performance.now = () => (t += 4)")
    page.evaluate(DRAG, [".s", -34, 0, None, "pointerup", "mouse"])
    page.evaluate("delete performance.now")
    check("短而快會換張", lambda: host.evaluate(now) > was + 60, lambda: host.evaluate(now))
