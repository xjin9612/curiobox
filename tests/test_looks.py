"""款式測試：同一個元件換上每種外觀後，行為、尺寸與無障礙都要維持。"""

import pytest
from conftest import ROOT
from support import LOOKS, check

BUTTONS = pytest.mark.parametrize("look", LOOKS["button"])
VIOLATIONS = """axe.run('#looks', {resultTypes: ['violations'], rules: {region: {enabled: false}}}).then(r =>
  r.violations.map(v => [v.id, v.nodes.slice(0, 8).map(n => JSON.stringify(n.target) + ' ' + (n.any[0]?.message || '').slice(0, 130))]))"""


@pytest.fixture
def button(dress):
    """放一顆換好款式的按鈕，回傳外層元件與裡面的按鈕。"""

    def open_(look, attrs="", text="送出訂單"):
        host = dress("button", look, f"<curio-button {attrs}>{text}</curio-button>")
        return host, host.locator("button")

    return open_


def test_every_look_file_is_listed():
    for zone, looks in LOOKS.items():
        files = {f.stem for f in (ROOT / "looks" / zone).glob("*.js")}
        assert files == set(looks)


@BUTTONS
@pytest.mark.parametrize("kind", ["primary", "quiet"])
def test_icon_sits_closer_to_the_edge(button, look, kind):
    """圖示那一側比文字那一側少 2px；圖示前面有指示燈的不移，只有圖示的停在正中央。"""
    sides = "e => { const r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e.querySelector('.t')); const i = e.querySelector('.ic svg').getBoundingClientRect(); return [i.left - r.left, r.right - t.getBoundingClientRect().right, r.right - i.right]; }"
    _, b = button(look, f'icon="mail" kind="{kind}"')
    icon, text, _ = b.evaluate(sides)
    lamp = look == "industrial" and kind == "primary"
    check("少 2px", icon > text if lamp else abs(text - icon - 2) < 0.6, (icon, text))
    _, b = button(look, f'icon="mail" kind="{kind}" only')
    left, _, right = b.evaluate(sides)
    check("只有圖示時置中", abs(left - right) < 0.6, (left, right))


@BUTTONS
def test_size_and_feedback(page, button, look):
    _, b = button(look)
    r = b.bounding_box()
    check("觸控區", r["height"] >= 44 and r["width"] >= 44, r)
    state = "e => { const f = p => { const s = getComputedStyle(e, p); return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.opacity].join(); }; return [f(null), f('::before'), f('::after')].join('|'); }"
    rest = b.evaluate(state)
    x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
    page.mouse.move(x, y)
    check("滑過有變化", lambda: b.evaluate(state) != rest)
    page.wait_for_timeout(600)
    hover = b.evaluate(state)
    page.mouse.down()
    check("按下有變化", lambda: b.evaluate(state) != hover)
    page.mouse.up()
    page.mouse.move(2, 2)
    check(
        "放開後回到原樣",
        lambda: (
            b.evaluate("e => getComputedStyle(e).transform") in ("none", "matrix(1, 0, 0, 1, 0, 0)")
        ),
    )
    b.focus()
    page.keyboard.press("Shift")
    check("看得到焦點框", b.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")


@BUTTONS
def test_busy_keeps_width_and_blocks_clicks(button, look):
    host, b = button(look)
    host.evaluate(
        "e => { window.n = 0; e.addEventListener('action', () => n++); e.task = () => new Promise(r => { window.finish = r; }); }"
    )
    width = b.bounding_box()["width"]
    b.click()
    check("載入中", lambda: b.get_attribute("aria-busy") == "true")
    check("寬度不變", abs(b.bounding_box()["width"] - width) < 1)
    b.evaluate("e => { e.click(); e.click(); }")
    check("只執行一次", host.evaluate("() => n") == 1)
    host.evaluate("() => finish('ok')")
    check("恢復", lambda: b.get_attribute("aria-busy") == "false")


def test_words_in_the_tag(button):
    host, b = button("industrial")
    check("用標籤裡的文字", lambda: b.inner_text() == "送出訂單", b.inner_text())
    host.evaluate("e => { e.textContent = '再寄一次'; }")
    check("之後改文字也會更新", lambda: b.inner_text() == "再寄一次")


def test_icon_only_has_name(button):
    _, b = button("industrial", 'icon="trash" only label="刪除"', "")
    check("名稱", "刪除" in b.inner_text() and b.bounding_box()["width"] == 44, b.inner_text())


def test_undo_and_disabled(button):
    host, b = button("swiss", 'undo seconds="1"')
    host.evaluate("e => { window.n = 0; e.addEventListener('action', () => n++); }")
    b.click()
    check("倒數中可取消", lambda: "取消" in b.inner_text())
    b.click()
    host.page.wait_for_timeout(1200)
    check("取消後不執行", host.evaluate("() => n") == 0)
    host.evaluate("e => e.setAttribute('disabled', '')")
    check("停用", b.is_disabled())


def test_submits_form(button):
    host, b = button("washi", 'type="submit"')
    host.evaluate(
        "e => { window.sent = 0; e.closest('form').addEventListener('submit', v => { v.preventDefault(); sent++; }); }"
    )
    b.click()
    check("送出表單", lambda: host.evaluate("() => sent") == 1)


def test_unknown_look_keeps_default(button):
    host, b = button("industrial")
    host.evaluate("e => e.setAttribute('look', 'nope')")
    check("回到預設外觀", lambda: "b" in b.get_attribute("class").split())


@pytest.mark.parametrize("width", [1280, 390])
@pytest.mark.parametrize("zone", LOOKS)
def test_zone_page(open_page, site, zone, width):
    page = open_page(viewport={"width": width, "height": 900})
    page.goto(f"{site}/#looks/{zone}")
    page.wait_for_selector(".lk")
    check("款式數", page.locator(".lk").count() == len(LOOKS[zone]))
    check(
        "同用途的元件都存在",
        page.evaluate("ZONES.every(z => z.more.every(id => CATALOG.some(c => c.id === id)))"),
    )
    check("沒有橫向溢出", not page.evaluate("document.documentElement.scrollWidth > innerWidth"))
    page.add_script_tag(path=ROOT / "node_modules/axe-core/axe.min.js")
    page.wait_for_timeout(400)
    assert page.evaluate(VIOLATIONS) == []


def test_take_a_look(page, site, clip):
    page.goto(f"{site}/#looks/button")
    page.click("[data-l=titanium]")
    page.click("#lc input[value=danger]")
    check("層級跟著變", lambda: page.locator("#lp curio-button").get_attribute("kind") == "danger")
    page.fill("#lc input[type=text]", "刪掉")
    check("文字跟著變", lambda: "刪掉" in page.locator("#lp button").inner_text())
    page.click("#lcopy")
    check("複製用法", lambda: 'look="titanium"' in clip() and "looks/button/titanium.js" in clip())
    page.click("#ltabs [data-t=src]")
    check("看原始碼", lambda: "Curio.look('button', 'titanium'" in page.inner_text("#lout"))
    page.click("#lx")
    page.click("[data-go=stamp]")
    check("可以打開其他按鈕", lambda: page.locator("#dlg").evaluate("d => d.open"))


@pytest.mark.parametrize("zone", LOOKS)
def test_take_every_zone(page, site, zone):
    """「取用」視窗：每個調整項目都要真的改到元件，三個分頁的內容都要對。"""
    page.goto(f"{site}/#looks/{zone}")
    look = LOOKS[zone][0]
    page.click(f"[data-l={look}]")
    state = f"() => document.querySelector('#lp curio-{zone}').outerHTML"
    for i in range(page.locator("#lc input").count()):
        item, was = page.locator("#lc input").nth(i), page.evaluate(state)
        kind = item.get_attribute("type")
        if kind == "text":
            item.fill("換過的文字")
        elif kind == "range":
            item.press("End")
        elif kind == "radio" and item.is_checked():
            continue
        else:
            item.click()
        check(f"第 {i + 1} 項有作用", lambda w=was: page.evaluate(state) != w)
    use = page.inner_text("#lout")
    check("用法帶款式", f'<curio-{zone} look="{look}"' in use and f"looks/{zone}/{look}.js" in use)
    page.click("#ltabs [data-t=ai]")
    ask = page.inner_text("#lout")
    check("提示詞完整", len(ask) > 80 and "undefined" not in ask, ask)


# ── 開關 ──
SWITCHES = pytest.mark.parametrize("look", LOOKS["switch"])
KNOB = """e => { const f = (n, p) => { const s = getComputedStyle(n, p); return [s.transform, s.scale, s.width, s.filter, s.textDecorationLine, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderColor, s.opacity].join(); };
  return ['.t', '.tr', '.th'].flatMap(q => [null, '::before', '::after'].map(p => f(e.querySelector(q), p))).join('|'); }"""


@pytest.fixture
def switch(dress):
    def open_(look, attrs="", text="公開頁面"):
        host = dress("switch", look, f"<curio-switch {attrs}>{text}</curio-switch>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('change', v => log.push(v.detail.checked)); }"
        )
        return host, host.locator("button")

    return open_


@SWITCHES
def test_switch_feedback(page, switch, look):
    _, b = switch(look)
    r = b.bounding_box()
    check("觸控區", r["height"] >= 44 and r["width"] >= 44, r)
    rest = b.evaluate(KNOB)
    page.mouse.move(r["x"] + r["width"] - 20, r["y"] + r["height"] / 2)
    check("滑過有變化", lambda: b.evaluate(KNOB) != rest)
    page.wait_for_timeout(400)
    hover = b.evaluate(KNOB)
    page.mouse.down()
    check("按下有變化", lambda: b.evaluate(KNOB) != hover)
    page.mouse.up()
    check("點一下就切換", b.get_attribute("aria-checked") == "true")
    page.mouse.move(2, 2)
    page.wait_for_timeout(700)
    check("開和關看得出差別", b.evaluate(KNOB) != rest)
    page.keyboard.press("Shift")
    b.focus()
    check(
        "看得到焦點框",
        b.evaluate("e => getComputedStyle(e.querySelector('.tr')).outlineStyle") == "solid",
    )


@SWITCHES
def test_switch_drag(page, switch, look):
    host, b = switch(look)
    r = b.locator(".tr").bounding_box()
    y, x = r["y"] + r["height"] / 2, r["x"] + 12
    at = "e => +getComputedStyle(e).getPropertyValue('--at')"
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 7, y, steps=3)
    check("滑塊跟著手指", 0 < b.evaluate(at) < 1, b.evaluate(at))
    page.mouse.move(x + 40, y, steps=4)
    page.mouse.up()
    check("放手停在開，只切一次", lambda: host.evaluate("() => log") == [True])
    check("滑到底", lambda: b.evaluate(at) == 1)
    page.mouse.move(x + 40, y)
    page.mouse.down()
    page.mouse.move(x + 34, y, steps=2)
    page.mouse.up()
    page.wait_for_timeout(80)
    check("拖一點點放手會回去", host.evaluate("() => log") == [True], host.evaluate("() => log"))
    b.press("Space")
    check("拖完鍵盤照常", lambda: host.evaluate("() => log") == [True, False])


def test_switch_waits_for_task(switch):
    host, b = switch("nightglass")
    host.evaluate(
        "e => { e.addEventListener('fail', () => log.push('fail')); e.task = to => new Promise((ok, no) => { window.ok = ok; window.no = no; }); }"
    )
    b.click()
    check("等待中", lambda: b.get_attribute("aria-busy") == "true")
    check(
        "停在中間",
        lambda: b.evaluate("e => +getComputedStyle(e).getPropertyValue('--at')") == 0.5,
    )
    b.evaluate("e => e.click()")
    host.evaluate("() => no(new Error('x'))")
    check("失敗回到關", lambda: b.get_attribute("aria-busy") == "false")
    check("維持原值", b.get_attribute("aria-checked") == "false")
    check("說明原因", "沒有成功" in host.locator("[role=status]").inner_text())
    b.click()
    host.evaluate("() => ok()")
    check("成功才切換", lambda: host.evaluate("() => log") == ["fail", True])


def test_switch_name_and_disabled(switch):
    host, b = switch("swiss", 'only label="夜間提醒"', "")
    check("只留開關時仍有名稱", "夜間提醒" in b.inner_text())
    check("寬度只剩開關", b.bounding_box()["width"] <= 60)
    host.evaluate("e => e.setAttribute('disabled', '')")
    check("停用", b.is_disabled())


# ── 滑桿 ──
SLIDERS = pytest.mark.parametrize("look", LOOKS["slider"])
THUMB = """e => ['.th', '.rail'].flatMap(q => [null, '::before', '::after'].map(p => { const s = getComputedStyle(e.shadowRoot.querySelector(q), p);
  return [s.transform, s.scale, s.filter, s.backgroundColor, s.backgroundImage, s.boxShadow, s.opacity].join(); })).join('|')"""
AT = "e => +getComputedStyle(e.shadowRoot.querySelector('.k')).getPropertyValue('--at')"


@pytest.fixture
def slider(dress):
    def open_(look, attrs='value="40"', text="音量"):
        host = dress("slider", look, f"<curio-slider {attrs}>{text}</curio-slider>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('change', v => log.push(v.detail.value)); }"
        )
        return host, host.locator(".th"), host.locator(".ar")

    return open_


@SLIDERS
def test_slider_feedback(page, slider, look):
    host, th, ar = slider(look)
    r = ar.bounding_box()
    check("觸控區", r["height"] >= 44, r)
    t = th.bounding_box()
    x, y = t["x"] + t["width"] / 2, t["y"] + t["height"] / 2
    rest = host.evaluate(THUMB)
    page.mouse.move(x, y)
    check("滑過有變化", lambda: host.evaluate(THUMB) != rest)
    page.wait_for_timeout(350)
    hover = host.evaluate(THUMB)
    page.mouse.down()
    check("按住有變化", lambda: host.evaluate(THUMB) != hover)
    page.mouse.move(x + 60, y, steps=6)
    now = th.bounding_box()
    check("滑塊跟著手指", abs(now["x"] + now["width"] / 2 - x - 60) < 9, now)
    page.mouse.up()
    check("放開後記得位置", lambda: int(host.get_attribute("value")) > 50)
    page.mouse.move(r["x"] + r["width"] + 900, y)
    page.keyboard.press("Shift")
    check("看得到焦點框", th.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")
    for key, want in (("Home", 0), ("End", 1)):
        page.keyboard.press(key)
        check(f"{key} 到底", lambda w=want: host.evaluate(AT) == w)
        page.wait_for_timeout(50)
        t = th.bounding_box()
        check(
            "滑塊不超出軌道",
            t["x"] > r["x"] - 1.5 and t["x"] + t["width"] < r["x"] + r["width"] + 1.5,
        )


def test_slider_track_press_then_drag(page, slider):
    host, _th, ar = slider("nightglass", 'value="10"')
    r = ar.bounding_box()
    y = r["y"] + 22
    page.mouse.move(r["x"] + r["width"] * 0.7, y)
    page.mouse.down()
    check("點軌道就過去", lambda: 66 <= int(host.get_attribute("value")) <= 74)
    page.mouse.move(r["x"] + r["width"] * 0.3, y, steps=5)
    check("接著拖", lambda: 24 <= int(host.get_attribute("value")) <= 34)
    page.mouse.move(r["x"] - 80, y, steps=5)
    ov = "e => +e.shadowRoot.querySelector('.k').style.getPropertyValue('--ov')"
    check("拉過頭被扯出去", host.evaluate(ov) < -0.3, host.evaluate(ov))
    page.mouse.up()
    check("放手彈回", lambda: host.evaluate(ov) == 0)
    check("停在最小值", host.get_attribute("value") == "0")


def test_slider_keys_steps_and_names(page, slider):
    host, th, _ = slider("swiss", 'value="3" min="1" max="5" unit=" 級" ticks="5"', "風速")
    check("名稱", th.get_attribute("aria-label") == "風速")
    check("讀出單位", th.get_attribute("aria-valuetext") == "3 級")
    check("刻度", host.locator(".tk .on").count() == 3)
    th.focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowUp")
    page.keyboard.press("ArrowRight")
    check("一次一格，不超過上限", host.evaluate("() => log") == [4, 5], host.evaluate("() => log"))
    host.evaluate("e => e.setAttribute('value', '2')")
    check("外部改得動", lambda: th.get_attribute("aria-valuenow") == "2")
    check("焦點還在", host.evaluate("e => !!e.shadowRoot.activeElement"))
    host.evaluate("e => { e.setAttribute('step', '0.1'); e.setAttribute('value', '2.3'); }")
    page.keyboard.press("ArrowRight")
    check(
        "小數不會有尾數", lambda: host.get_attribute("value") == "2.4", host.get_attribute("value")
    )
    host.evaluate("e => { e.setAttribute('disabled', ''); log.length = 0; }")
    page.keyboard.press("ArrowRight")
    r = host.locator(".ar").bounding_box()
    page.mouse.click(r["x"] + 20, r["y"] + 22)
    check("停用時不動", host.evaluate("() => log") == [])


def test_slider_coarse_steps_snap(page, slider):
    host, _, ar = slider("industrial", 'value="0" step="25"')
    r = ar.bounding_box()
    y = r["y"] + 22
    page.mouse.move(r["x"] + 13, y)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] * 0.3, y, steps=8)
    check("卡在格子上", lambda: host.evaluate(AT) == 0.25)
    page.mouse.up()
    check("值是格子", host.get_attribute("value") == "25")


# ── 進度 ──
PROGRESS = pytest.mark.parametrize("look", LOOKS["progress"])
BAR = """e => ['.tr', '.fl'].flatMap(q => [null, '::before', '::after'].map(p => { const s = getComputedStyle(e.shadowRoot.querySelector(q), p);
  return [s.backgroundImage, s.backgroundColor, s.filter, s.content, s.animationName, s.boxShadow, s.borderColor, s.clipPath, s.width].join(); })).join('|')"""


@pytest.fixture
def progress(dress):
    def open_(look, attrs='value="40" left="12" step="上傳圖片"', text="備份進度"):
        return dress("progress", look, f"<curio-progress {attrs}>{text}</curio-progress>")

    return open_


@PROGRESS
def test_progress_states_look_different(progress, look):
    host = progress(look)
    host.page.wait_for_timeout(900)
    seen = {"進行中": host.evaluate(BAR)}
    host.evaluate("e => e.setAttribute('stuck', '')")
    seen["卡住"] = host.evaluate(BAR)
    host.evaluate("e => { e.removeAttribute('stuck'); e.setAttribute('value', '100'); }")
    host.page.wait_for_timeout(900)
    seen["完成"] = host.evaluate(BAR)
    host.evaluate("e => e.removeAttribute('value')")
    seen["不知道還要多久"] = host.evaluate(BAR)
    check("四種狀態看得出差別", len(set(seen.values())) == 4)
    check(
        "不知道還要多久時有東西在動",
        host.evaluate("e => e.shadowRoot.getAnimations().some(a => a.playState === 'running')"),
    )


@PROGRESS
def test_progress_bar_reaches_both_ends(progress, look):
    host = progress(look, 'value="0"')
    empty = host.locator(".tr").screenshot()
    host.evaluate("e => e.setAttribute('value', '50')")
    host.page.wait_for_timeout(900)
    check("一半時看得到", host.locator(".tr").screenshot() != empty)


def test_progress_values_and_events(progress):
    host = progress("nightglass")
    bar = host.locator("[role=progressbar]")
    host.evaluate("e => { window.n = 0; e.addEventListener('done', () => n++); }")
    check("名稱", lambda: bar.get_attribute("aria-label") == "備份進度")
    check("數值", bar.get_attribute("aria-valuenow") == "40")
    check("剩餘時間", "還要 12 秒" in host.locator(".r").inner_text())
    host.evaluate("e => e.set(62, 0, '卡在「上傳圖片」', true)")
    check("卡住的說明", "卡在" in host.locator("[role=status]").inner_text())
    check("比預期久", host.locator(".r").inner_text() == "比預期久")
    host.evaluate("e => { e.set(100); e.set(100); }")
    check("完成只通知一次", host.evaluate("() => n") == 1)
    host.evaluate("e => e.set(null)")
    check("未知時沒有數值", bar.get_attribute("aria-valuenow") is None)
    host.evaluate("e => e.set(250)")
    check("超過上限會夾住", bar.get_attribute("aria-valuenow") == "100")
    host.evaluate("e => e.setAttribute('bare', '')")
    check("只留進度條", not host.locator(".hd").is_visible())


# ── 選單 ──
MENUS = pytest.mark.parametrize("look", LOOKS["menu"])
SHOWN = "e => e.shadowRoot.querySelector('.m').matches(':popover-open')"
ROW = """(e, i) => { const r = e.shadowRoot.querySelectorAll('.r')[i], h = e.shadowRoot.querySelector('.hl');
  return [[r, null], [r, '::before'], [r, '::after'], [h, null]].map(([n, p]) => { const s = getComputedStyle(n, p);
    return [s.transform, s.opacity, s.backgroundColor, s.backgroundImage, s.boxShadow, s.color].join(); }).join('|'); }"""


@pytest.fixture
def menu(dress):
    def open_(look, attrs='label="專案操作"'):
        host = dress("menu", look, f"<curio-menu {attrs}></curio-menu>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('select', v => log.push(v.detail.value)); }"
        )
        return host, host.locator(".k"), host.locator(".r")

    return open_


def middle_of(locator):
    r = locator.bounding_box()
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2


@MENUS
def test_menu_feedback(page, menu, look):
    host, k, rows = menu(look)
    r = k.bounding_box()
    check("觸控區", r["height"] >= 44 and r["width"] >= 44, r)
    page.mouse.click(*middle_of(k))
    check("展開", lambda: host.evaluate(SHOWN))
    check("標示展開", k.get_attribute("aria-expanded") == "true")
    page.wait_for_timeout(350)
    check("每列夠高", all(b["height"] >= 43.5 for b in (x.bounding_box() for x in rows.all())))
    rest = host.evaluate(ROW, 1)
    page.mouse.move(*middle_of(rows.nth(1)))
    check("指到有變化", lambda: host.evaluate(ROW, 1) != rest)
    page.wait_for_timeout(250)
    on = host.evaluate(ROW, 1)
    page.mouse.down()
    check("按下有變化", lambda: host.evaluate(ROW, 1) != on)
    page.mouse.up()
    check("選到", lambda: host.evaluate("() => log") == ["建立副本"])
    check("收起", lambda: not host.evaluate(SHOWN))
    page.mouse.move(2, 2)
    page.keyboard.press("ArrowDown")
    check("按鈕拿回焦點，下鍵再打開", lambda: host.evaluate(SHOWN))
    outline = "e => getComputedStyle(e.shadowRoot.activeElement).outlineStyle"
    check("看得到焦點框", lambda: host.evaluate(outline) == "solid")


def test_menu_press_slide_release(page, menu):
    host, k, rows = menu("titanium")
    page.mouse.move(*middle_of(k))
    page.mouse.down()
    check("按下就展開", lambda: host.evaluate(SHOWN))
    page.wait_for_timeout(200)
    page.mouse.move(*middle_of(rows.nth(1)), steps=5)
    page.mouse.up()
    check("放開就選到", lambda: host.evaluate("() => log") == ["建立副本"])
    check("收起", lambda: not host.evaluate(SHOWN))
    page.mouse.click(*middle_of(k))
    check("點一下會留著", lambda: host.evaluate(SHOWN))
    page.wait_for_timeout(200)
    page.mouse.click(*middle_of(k))
    check("再點一下收起", lambda: not host.evaluate(SHOWN))
    page.mouse.click(*middle_of(k))
    page.mouse.click(5, 5)
    check("點外面收起", lambda: not host.evaluate(SHOWN))


def test_menu_keyboard(page, menu):
    host, k, _ = menu("nightglass")
    at = "e => e.shadowRoot.activeElement?.dataset.v"
    k.focus()
    page.keyboard.press("Enter")
    check("第一項", lambda: host.evaluate(at) == "重新命名")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowDown")
    check("跳過停用的", host.evaluate(at) == "刪除專案", host.evaluate(at))
    page.keyboard.press("ArrowDown")
    check("繞回第一項", host.evaluate(at) == "重新命名")
    page.keyboard.press("End")
    page.keyboard.press("Escape")
    check("Esc 收起", lambda: not host.evaluate(SHOWN))
    check("焦點回到按鈕", host.evaluate("e => e.shadowRoot.activeElement.className") == "k")
    check("沒有選到東西", host.evaluate("() => log") == [])
    host.evaluate("e => { e.items = [['Alpha'], ['Beta'], ['Bravo <b id=bad>']]; }")
    k.press("ArrowUp")
    check("上鍵到最後一項", lambda: host.evaluate(at) == "Bravo <b id=bad>")
    page.keyboard.press("b")
    check("打字跳到", lambda: host.evaluate(at) == "Beta")
    check("特殊字元有跳脫", host.locator("#bad").count() == 0)


def test_menu_pick(page, menu):
    host, k, rows = menu("washi", 'pick label="重複" options="每天,每週一,不重複" value="每週一"')
    check("顯示目前的值", k.inner_text().strip() == "每週一")
    check("讀出用途", k.get_attribute("aria-label") == "重複：每週一")
    k.click()
    check("打勾的那項", lambda: host.locator("[aria-selected=true]").inner_text() == "每週一")
    page.wait_for_timeout(300)
    rows.nth(2).click()
    check("換成新的值", lambda: k.inner_text().strip() == "不重複")
    host.evaluate("e => e.setAttribute('value', '每天')")
    check("外部改得動", lambda: k.inner_text().strip() == "每天")


def test_menu_inline_marks_current(page, menu):
    host, _, rows = menu("celestial", 'inline value="建立副本"')
    on = "e => e.shadowRoot.querySelector('.r.on')?.dataset.v"
    check("目前的項目亮著", lambda: host.evaluate(on) == "建立副本")
    page.mouse.move(*middle_of(rows.nth(0)))
    check("光跟著游標", lambda: host.evaluate(on) == "重新命名")
    page.mouse.move(2, 2)
    check("離開後回到目前的項目", lambda: host.evaluate(on) == "建立副本")
    rows.nth(0).click()
    check("點了就換", lambda: host.get_attribute("value") == "重新命名")


def test_menu_opens_upward_and_on_touch(open_page, site, dress):
    host = dress("menu", "swiss", "<curio-menu></curio-menu>")
    host.evaluate(
        "e => { e.style.position = 'fixed'; e.style.bottom = '20px'; e.style.left = '40px'; }"
    )
    k = host.locator(".k")
    k.dispatch_event("pointerdown", {"pointerType": "touch", "button": 0, "bubbles": True})
    check("手指按著還不展開", not host.evaluate(SHOWN))
    k.dispatch_event("click", {"detail": 1})
    check("點完才展開", lambda: host.evaluate(SHOWN))
    m, b = host.locator(".m").bounding_box(), k.bounding_box()
    check("下面放不下就往上", m["y"] + m["height"] <= b["y"] and m["y"] >= 0, (m, b))


def test_slider_hides_keyboard_ring_while_dragging(page, slider):
    """用滑鼠拖的時候不畫鍵盤焦點框，一按鍵盤就要出現。"""
    host, th, _ = slider("concrete")
    page.keyboard.press("Tab")
    outline = "e => getComputedStyle(e).outlineStyle"
    check("鍵盤進來看得到", th.evaluate(outline) == "solid")
    r = th.bounding_box()
    page.mouse.move(r["x"] + 8, r["y"] + 10)
    page.mouse.down()
    page.mouse.move(r["x"] + 60, r["y"] + 10, steps=4)
    check("拖動時沒有", th.evaluate(outline) == "none")
    page.mouse.up()
    page.keyboard.press("ArrowRight")
    check("按方向鍵又出現", th.evaluate(outline) == "solid")
    check("值有前進", int(host.get_attribute("value")) > 41)
