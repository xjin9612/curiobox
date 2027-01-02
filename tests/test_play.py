"""趣味與質感：每個特效都要能用鍵盤操作、減少動態時有替代、沒在動就停止重畫，加上各自的行為。"""

import datetime
import itertools
import json
import re
import subprocess

import pytest
from conftest import ROOT
from support import check
from test_ai import listen
from test_details import put  # noqa: F401
from test_life import drag, middle

STILL = [
    "cosmos", "town", "knob", "seal", "unwrap", "plug", "onoma", "sunrise", "waterline", "planet",
    "underwater", "cloth", "turntable", "filmroll", "halftone", "earth", "showcase",
]  # fmt: skip
# 記下每個畫布畫了幾次
COUNT = """window.drawn = 0;
for (const [p, names] of [[CanvasRenderingContext2D.prototype, ['fillRect', 'drawImage', 'fill', 'stroke', 'clearRect']], [WebGLRenderingContext.prototype, ['drawArrays', 'drawElements']], [WebGL2RenderingContext.prototype, ['drawArrays', 'drawElements']]])
  for (const n of names) { const f = p[n]; p[n] = function (...a) { drawn++; return f.apply(this, a); }; }"""


def shot(page, name):
    return page.locator(f"curio-{name}").screenshot()


@pytest.mark.parametrize("name", STILL)
def test_stops_drawing_when_nothing_moves(put, name):  # noqa: F811
    page = put(f"<curio-{name}></curio-{name}>", COUNT)
    page.wait_for_timeout(3600)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(500)
    n = page.evaluate("drawn")
    check("靜止時不重畫", n == 0, n)


@pytest.mark.parametrize("name", [*STILL, "festival"])
def test_reduced_motion_still_shows_something(put, name):  # noqa: F811
    page = put(f"<curio-{name}></curio-{name}>", COUNT, reduced_motion="reduce")
    page.wait_for_timeout(1200)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(400)
    n = page.evaluate("drawn")
    check("減少動態時不會一直動", n == 0, n)
    h = page.locator(f"curio-{name}").bounding_box()["height"]
    check("內容還在", h > 30, h)


@pytest.mark.parametrize("name", ["cosmos", "town", "knob", "plug"])
def test_toggles_with_the_keyboard(put, name):  # noqa: F811
    page = put(f"<curio-{name}></curio-{name}>")
    seen = listen(page, f"curio-{name}", "change")
    host = page.locator(f"curio-{name}")
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    check("打開", lambda: host.evaluate("e => e.hasAttribute('checked')"))
    page.keyboard.press("Enter")
    check("關掉", lambda: not host.evaluate("e => e.hasAttribute('checked')"))
    check("各送一次事件", len(seen()) == 2, seen())


@pytest.mark.parametrize("name", ["sunrise", "waterline", "planet"])
def test_values_change_with_the_keyboard(put, name):  # noqa: F811
    page = put(f"<curio-{name}></curio-{name}>")
    seen = listen(page, f"curio-{name}", "change")
    page.keyboard.press("Tab")
    page.keyboard.press("Enter" if name == "waterline" else "ArrowRight")
    check("值變了", lambda: len(seen()) == 1, lambda: seen())


@pytest.mark.parametrize("kind", ["tape", "zip", "sign"])
def test_seal_needs_the_whole_way(put, kind):  # noqa: F811
    page = put(f"<curio-seal kind={kind}></curio-seal>")
    seen = listen(page, "curio-seal", "confirm")
    page.keyboard.press("Tab")
    page.keyboard.down("Enter")
    page.wait_for_timeout(120)
    page.keyboard.up("Enter")
    page.wait_for_timeout(700)
    check("太早放開不算", not seen(), seen())
    page.keyboard.down("Enter")
    check("按住到底才算", lambda: len(seen()) == 1, lambda: seen())
    page.keyboard.up("Enter")


def test_unwrap_remembers(put):  # noqa: F811
    page = put("<curio-unwrap once=demo><p>內容</p></curio-unwrap>")
    seen = listen(page, "curio-unwrap", "done")
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    check("撕掉", lambda: len(seen()) == 1, lambda: seen())
    page.reload()
    page.wait_for_timeout(300)
    check(
        "下次不再出現",
        page.evaluate("localStorage.getItem('curio-unwrap:demo')") is not None,
    )
    check("沒有按鈕要按", page.locator("curio-unwrap button:visible").count() == 0)


def test_onoma_goes_away(put):  # noqa: F811
    page = put('<curio-onoma><button data-onoma="叮">按我</button></curio-onoma>')
    seen = listen(page, "curio-onoma", "pop")
    before = page.evaluate("document.documentElement.scrollHeight")
    for _ in range(4):
        page.locator("button").first.click()
    check("每次都有", len(seen()) == 4 and seen()[0][1]["word"] == "叮", seen())
    check("不影響版面", page.evaluate("document.documentElement.scrollHeight") == before)


# ---------- 隔著水 ----------


@pytest.mark.parametrize("native", [True, False], ids=["畫布", "濾鏡"])
def test_underwater_field_still_works(put, native):  # noqa: F811
    before = "" if native else "delete HTMLCanvasElement.prototype.requestPaint;"
    page = put(
        '<curio-underwater><label>名字 <input id=n style="height:40px"></label><button id=b onclick="this.dataset.hit=1">送出</button></curio-underwater>',
        before,
    )
    seen = listen(page, "curio-underwater", "ripple")
    page.wait_for_timeout(200)
    page.mouse.click(*middle(page.locator("#n")))
    page.keyboard.type("abc")
    check("打得了字", page.locator("#n").input_value() == "abc", page.locator("#n").input_value())
    page.mouse.click(*middle(page.locator("#b")))
    check("按得到按鈕", page.locator("#b").get_attribute("data-hit") == "1")
    check("起漣漪", len(seen()) == 2, seen())
    kind = page.evaluate(
        "!!document.querySelector('curio-underwater').shadowRoot.querySelector('canvas')"
    )
    check("走對的那條路", kind == native, kind)


# ---------- 布料、底片、唱片 ----------


def test_cloth_wrinkles_and_springs_back(put):  # noqa: F811
    page = put("<curio-cloth></curio-cloth>")
    flat = shot(page, "cloth")
    x, y = middle(page.locator("curio-cloth"))
    seen = listen(page, "curio-cloth", "release")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 60, y - 30, steps=5)
    page.wait_for_timeout(300)
    check("起皺", shot(page, "cloth") != flat)
    page.mouse.up()
    check("放手有事件", len(seen()) == 1)
    page.wait_for_timeout(2600)
    check("彈回原樣", shot(page, "cloth") == flat)
    check(
        "內容讀得到",
        "河岸電影夜" in page.locator("curio-cloth [role=img]").get_attribute("aria-label"),
    )


def test_filmroll_opens_and_walks(put):  # noqa: F811
    page = put("<curio-filmroll></curio-filmroll>")
    q = page.locator("curio-filmroll")
    toggled, picked = (listen(page, "curio-filmroll", n) for n in ("toggle", "select"))
    page.keyboard.press("Tab")
    page.keyboard.press("Enter")
    check("攤平", lambda: q.locator("canvas").is_hidden())
    for _ in range(5):
        page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    check("選到第六張", picked()[-1][1]["index"] == 5, picked())
    check(
        "捲到看得見",
        lambda: (
            q.locator(".f")
            .nth(5)
            .evaluate(
                "e => { const r = e.getBoundingClientRect(), v = e.closest('.v').getBoundingClientRect(); return r.left >= v.left - 1 && r.right <= v.right + 1; }"
            )
        ),
    )
    page.keyboard.press("Escape")
    check(
        "捲回去",
        lambda: (
            q.locator("canvas").is_visible()
            and [d["open"] for n, d in toggled() if n == "toggle"] == [True, False]
        ),
        lambda: toggled(),
    )


def test_filmroll_can_be_dragged_without_picking(put):  # noqa: F811
    page = put("<curio-filmroll open></curio-filmroll>")
    q = page.locator("curio-filmroll")
    picked = listen(page, "curio-filmroll", "select")
    x, y = middle(q.locator(".v"))
    drag(page, (x + 150, y), (x - 150, y))
    page.wait_for_timeout(100)
    left = q.locator(".v").evaluate("e => e.scrollLeft")
    check("拖得動", left > 250, left)
    check("拖不算選", not picked(), picked())


def test_filmroll_follows_a_flick_out_of_the_box(put):  # noqa: F811
    page = put("<curio-filmroll open></curio-filmroll>")
    v = page.locator("curio-filmroll .v")
    x, y = middle(v)
    left = "e => e.scrollLeft"
    was, below = v.evaluate(left), v.bounding_box()["height"]
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 120, y + below)
    check("甩出框外也跟著捲", lambda: v.evaluate(left) > was + 100, lambda: v.evaluate(left))
    page.mouse.up()
    now = v.evaluate(left)
    page.mouse.move(x, y)
    check("放開後不再跟", v.evaluate(left) == now, v.evaluate(left))


def test_filmroll_only_follows_the_mouse_that_started(put):  # noqa: F811
    page = put("<curio-filmroll open></curio-filmroll>", has_touch=True)
    page.evaluate("document.body.addEventListener('pointermove', v => v.stopPropagation())")
    v = page.locator("curio-filmroll .v")
    x, y = middle(v)
    left = "e => e.scrollLeft"
    page.mouse.move(x, y)
    page.mouse.down()
    finger = page.context.new_cdp_session(page)
    for kind, at in (("Start", 60), ("Move", 160), ("End", None)):
        spots = [] if at is None else [{"x": at, "y": 650, "id": 1}]
        finger.send("Input.dispatchTouchEvent", {"type": f"touch{kind}", "touchPoints": spots})
    check("別的手指不會拉動它", v.evaluate(left) == 0, v.evaluate(left))
    page.mouse.move(x - 100, y, steps=4)
    check("滑鼠還能繼續拖", lambda: v.evaluate(left) > 80, lambda: v.evaluate(left))
    page.mouse.up()


@pytest.mark.parametrize("gone", ["e => e.remove()", "e => { e.items = [['新的', '']]; }"])
def test_filmroll_stops_when_it_is_replaced_mid_drag(put, gone):  # noqa: F811
    page = put(
        "<curio-filmroll open></curio-filmroll>",
        "window.on = new Set(); for (const k of ['addEventListener', 'removeEventListener']) { const f = window[k]; window[k] = function (t, ...a) { on[k === 'addEventListener' ? 'add' : 'delete'](t); return f.call(window, t, ...a); }; }",
    )
    q = page.locator("curio-filmroll")
    x, y = middle(q.locator(".v"))
    page.mouse.move(x, y)
    page.mouse.down()
    check("按住時才聽", page.evaluate("on.has('pointermove')"))
    q.evaluate(gone)
    check("換掉後就不聽", lambda: not page.evaluate("on.has('pointermove')"))
    page.mouse.move(x - 100, y, steps=3)
    page.mouse.up()


def test_turntable_plays_and_pauses(put):  # noqa: F811
    page = put(
        "<curio-turntable></curio-turntable>",
        "window.tape = []; customElements.whenDefined('curio-turntable').then(() => { document.querySelector('curio-turntable').play = i => { tape.push('play ' + i); return () => tape.push('stop'); }; });",
    )
    q = page.locator("curio-turntable")
    seen = listen(page, "curio-turntable", "change")
    check("還沒放唱片時不能按", q.locator(".pl").is_disabled())
    q.locator(".sh button").nth(1).click()
    check("放上去就播", lambda: page.evaluate("tape") == ["play 1"], lambda: page.evaluate("tape"))
    check("寫出曲名", "山路慢車" in q.locator(".tx").inner_text())
    q.locator(".pl").click()
    check("再按暫停", page.evaluate("tape") == ["play 1", "stop"])
    check("事件", [d["playing"] for _, d in seen()] == [True, False], seen())
    q.locator(".sh button").nth(0).click()
    q.locator(".sh button").nth(2).click()
    page.wait_for_timeout(1000)
    check(
        "連點只播最後一張",
        page.evaluate("tape").count("play 2") == 1 and "play 0" not in page.evaluate("tape"),
        page.evaluate("tape"),
    )
    page.evaluate("document.querySelector('curio-turntable').remove()")
    page.wait_for_timeout(100)
    check("移除就停", page.evaluate("tape").count("stop") == 2, page.evaluate("tape"))


# ---------- 點陣顯影 ----------


def test_halftone_waits_then_shows(put):  # noqa: F811
    page = put("<curio-halftone></curio-halftone>")
    seen = listen(page, "curio-halftone", "ready")
    held = []
    page.route("**/slow.png", held.append)
    page.evaluate(
        "e => { const h = document.querySelector('curio-halftone'); h.setAttribute('alt', '紅色方塊'); h.setAttribute('src', '/slow.png'); }"
    )
    q = page.locator("curio-halftone")
    check("載入中先有點陣", q.locator(".o").get_attribute("data-state") == "wait")
    page.wait_for_timeout(200)
    held[0].fulfill(path=ROOT / "brand/icon-180.png")
    check("載好就顯影", lambda: q.locator(".o").get_attribute("data-state") == "ready")
    check("有事件", len(seen()) >= 1)
    check("圖片說明還在", q.locator("img").get_attribute("alt") == "紅色方塊")


def test_halftone_says_when_it_is_broken(put):  # noqa: F811
    page = put('<curio-halftone src="/nope.png" alt="山上的小屋"></curio-halftone>')
    check("寫出說明", lambda: "山上的小屋" in page.locator("curio-halftone .e").inner_text())


def test_halftone_has_nine_patterns(put):  # noqa: F811
    page = put("<curio-halftone></curio-halftone>")
    q = page.locator("curio-halftone")
    names = set()
    for _ in range(9):
        names.add(q.locator("button").inner_text())
        q.locator("button").click()
    check("九種都不同", len(names) == 9, names)


# ---------- 節日 ----------

# 香港天文台的公曆與農曆對照表
KNOWN = {
    2025: {"除夕": "1-28", "春節": "1-29", "元宵節": "2-12", "端午節": "5-31", "中秋節": "10-6"},
    2026: {"除夕": "2-16", "春節": "2-17", "元宵節": "3-3", "端午節": "6-19", "中秋節": "9-25"},
    2027: {"除夕": "2-5", "春節": "2-6", "元宵節": "2-20", "端午節": "6-9", "中秋節": "9-15"},
    2028: {"除夕": "1-25", "春節": "1-26", "元宵節": "2-9", "端午節": "5-28", "中秋節": "10-3"},
    2033: {"除夕": "1-30", "春節": "1-31", "元宵節": "2-14", "端午節": "6-1", "中秋節": "9-8"},
}


def test_lunar_dates_are_right():
    code = "globalThis.Curio={Effect:class{},define(){}};(0,eval)(require('fs').readFileSync('effects/festival.js','utf8'));const o={};for(const y of JSON.parse(process.argv[1]))o[y]=Object.fromEntries(Curio.festival.year(y).map(f=>[f.name,`${f.date.getMonth()+1}-${f.date.getDate()}`]));console.log(JSON.stringify(o))"
    out = subprocess.run(["node", "-e", code, json.dumps([*KNOWN, *range(2000, 2100)])], cwd=ROOT, capture_output=True, text=True, check=True).stdout  # fmt: skip
    got = json.loads(out)
    for year, days in KNOWN.items():
        check(f"{year} 年", days.items() <= got[str(year)].items(), got[str(year)])
    for year, days in got.items():
        when = {n: datetime.date(int(year), *map(int, d.split("-"))) for n, d in days.items()}
        check(f"{year} 八個節日都有", len(when) == 8, when)
        check(f"{year} 除夕的隔天是春節", (when["春節"] - when["除夕"]).days == 1)
        check(f"{year} 春節在一月下旬到二月下旬", datetime.date(int(year), 1, 21) <= when["春節"] <= datetime.date(int(year), 2, 21), when)  # fmt: skip


CALENDAR = "<curio-calendar{}></curio-calendar><curio-festival hidden></curio-festival>"


def at_2027(put, attrs=" festival"):  # noqa: F811
    page = put(CALENDAR.format(attrs), clock=True)
    page.clock.set_fixed_time("2027-02-03T10:00:00")
    page.evaluate("document.querySelector('curio-calendar').redraw()")
    page.clock.run_for(100)
    return page, page.locator("curio-calendar")


def test_calendar_shows_festivals(put):  # noqa: F811
    page, q = at_2027(put)
    marked = q.locator("[data-f]").evaluate_all("l => l.map(e => e.getAttribute('aria-label'))")
    check(
        "二月的節日", marked == ["2 月 5 日，除夕", "2 月 6 日，春節", "2 月 20 日，元宵節"], marked
    )
    head = q.locator(".h b")
    check("還沒點之前就是最近的節日", q.locator(".c").inner_text().split("\n") == ["除夕", "2 月 5 日，星期五，再 2 天"], q.locator(".c").inner_text())  # fmt: skip
    q.locator("[aria-label*=元宵節]").click()
    check("名稱只出現在場景上", "元宵節" in q.locator(".c").inner_text() and head.inner_text() == "2027 年 2 月")  # fmt: skip
    check("場景換了", q.locator("curio-festival .o").get_attribute("data-scene") == "lamp")
    check("周圍有光", "44px" in q.locator(".card").evaluate("e => e.style.boxShadow"))
    q.locator("[aria-label^='2 月 5 日']").focus()
    check("移到除夕", q.locator("curio-festival .o").get_attribute("data-scene") == "fire")
    q.locator("[aria-label*=元宵節]").focus()
    page.keyboard.press("ArrowLeft")
    check("一般日子換回最近的節日", "除夕" in q.locator(".c").inner_text())
    check("周圍的光收掉", q.locator(".card").evaluate("e => e.style.boxShadow") == "")
    q.locator("[aria-label^='2 月 5 日']").focus()
    page.keyboard.press("ArrowRight")
    check("方向鍵移過去也換", "春節" in q.locator(".c").inner_text())


def test_festival_scene_melts_into_the_dates(put):  # noqa: F811
    _, q = at_2027(put)
    alpha = q.locator("curio-festival canvas").first.evaluate(
        "c => [.1, .5, .84].map(k => c.getContext('2d').getImageData(c.width / 2, Math.round(c.height * k), 1, 1).data[3])"
    )
    check("上面是滿的、下面透出月曆", alpha[0] == 255 and alpha[1] == 255 and alpha[2] < 40, alpha)
    box = q.evaluate(
        "e => { const c = e.shadowRoot.querySelector('.card').getBoundingClientRect(), f = e.shadowRoot.querySelector('curio-festival').getBoundingClientRect(), d = e.shadowRoot.querySelector('[data-t]').getBoundingClientRect(); return [f.left - c.left, c.right - f.right, f.top - c.top, d.top - f.bottom]; }"
    )
    check("鋪滿上半部，不蓋到日期", max(map(abs, box[:3])) <= 1 and box[3] > 0, box)


def test_copied_festival_calendar_works_on_a_blank_page(page, site, clip):
    page.goto(site)
    page.fill("#q", "節日月曆")
    page.click(".card[data-id=festival] [data-u]")
    page.wait_for_timeout(200)
    code, errors = clip(), []
    check("複製的是節日月曆", "<curio-calendar festival></curio-calendar>" in code, code)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/blank.html", lambda r: r.fulfill(body=f"<!doctype html>{code}", content_type="text/html"))  # fmt: skip
    page.goto(f"{site}/blank.html")
    check("場景加月曆", lambda: page.locator("curio-calendar curio-festival").is_visible() and page.locator("curio-calendar [data-t]").count() >= 28)  # fmt: skip
    check("沒有錯誤", not errors, errors)
    for word in ("節日", "月曆"):
        page.goto(site)
        page.fill("#q", word)
        check(f"搜尋「{word}」排第一", lambda: page.locator(".card:visible").first.get_attribute("data-id") == "festival")  # fmt: skip


def test_readonly_calendar(put):  # noqa: F811
    page = put('<curio-calendar name="d" readonly value="2027-01-05~2027-01-08"></curio-calendar>')
    q, value = page.locator("curio-calendar"), "e => JSON.stringify(e.value)"
    was = q.evaluate(value)
    check("看得到選取的日期", q.locator("[data-t][aria-pressed=true]").count() == 4 and "共 4 天" in q.locator("p").inner_text())  # fmt: skip
    q.locator("[aria-label^='1 月 12 日']").click()
    check("不能改", q.evaluate(value) == was)
    check("念得出唯讀", "唯讀" in q.locator(".g").get_attribute("aria-label") and q.locator("[data-t]").first.get_attribute("aria-description") == "唯讀")  # fmt: skip
    q.locator("[aria-label=下個月]").click()
    check("照樣能翻月份", q.locator(".h b").inner_text() == "2027 年 2 月")
    check("換月份後仍念唯讀", q.locator("[data-t]").first.get_attribute("aria-description") == "唯讀")  # fmt: skip
    q.evaluate("e => e.removeAttribute('readonly')")
    q.locator("[aria-label^='2 月 12 日']").click()
    check("解除後能改", "2027-02-12" in q.evaluate(value))


def test_calendar_without_festival_is_unchanged(put):  # noqa: F811
    _, q = at_2027(put, "")
    check("沒有場景也沒有小點", q.locator("curio-festival, [data-f], .fest").count() == 0)
    labels = q.locator("[data-t]").evaluate_all("l => l.map(e => e.getAttribute('aria-label'))")
    check("日期照舊", labels[4] == "2 月 5 日" and len(labels) == 28, labels[4])


def test_gallery_loads_the_festival_file(page, at):
    at("calendar")
    page.click("[data-o=calendar]")
    page.wait_for_selector("#dlg[open] #big curio-calendar")
    check("沒開就不用多載入", "festival" not in page.inner_text("#out"), page.inner_text("#out"))
    page.check("#p-festival")
    check("場景出現", lambda: page.locator("#big curio-calendar curio-festival").count() == 1)
    use = page.inner_text("#out")
    check(
        "用法寫出要多載入的檔案",
        "effects/festival.js" in use and "<curio-calendar festival>" in use,
        use,
    )


def test_festival_never_flashes(put):  # noqa: F811
    page = put('<curio-festival day="除夕"></curio-festival>')
    lights = page.evaluate("""async () => { const h = document.querySelector('curio-festival'), L = []; let on = true;
      const c = document.createElement('canvas'); c.width = 8; c.height = 4; const x = c.getContext('2d', { willReadFrequently: true });
      const look = () => { x.clearRect(0, 0, 8, 4); for (const v of h.shadowRoot.querySelectorAll('canvas')) { x.globalAlpha = +getComputedStyle(v).opacity; x.drawImage(v, 0, 0, 8, 4); } const d = x.getImageData(0, 0, 8, 4).data; let s = 0, a = 0; for (let i = 0; i < d.length; i += 4) { s += d[i] + d[i + 1] + d[i + 2]; a = Math.max(a, 255 - d[i + 3]); } L.push([s / 96, a]); if (on) requestAnimationFrame(look); }; look();
      for (const n of ['元宵節', '中秋節', '聖誕節', '除夕', '中秋節', '元宵節']) { h.setAttribute('day', n); await new Promise(r => setTimeout(r, 90)); } on = false; return L; }""")
    check("每一格都是滿的", max(a for _, a in lights) == 0)
    jump = max(abs(a[0] - b[0]) for a, b in itertools.pairwise(lights))
    check("亮度沒有突然跳", jump < 40, jump)


def test_festival_stops_off_screen(put):  # noqa: F811
    page = put(
        '<curio-festival day="除夕"></curio-festival><div style="height:3000px"></div>', COUNT
    )
    page.wait_for_timeout(300)
    check("看得到時會動", page.evaluate("drawn") > 100)
    page.evaluate("scrollTo(0, 2500)")
    page.wait_for_timeout(300)
    page.evaluate("drawn = 0")
    page.wait_for_timeout(400)
    check("離開畫面就停", page.evaluate("drawn") == 0, page.evaluate("drawn"))


# ---------- 下拉更新的機械爪 ----------


def test_claw_brings_the_new_row(put):  # noqa: F811
    page = put("<curio-pull kind=claw></curio-pull>")
    q = page.locator("curio-pull")
    seen = listen(page, "curio-pull", "refresh")
    r = q.locator(".s").bounding_box()
    drag(page, (r["x"] + 200, r["y"] + 30), (r["x"] + 200, r["y"] + 60))
    page.wait_for_timeout(500)
    check("拉不夠就退回", not seen() and q.locator(".s li").count() == 5)
    drag(page, (r["x"] + 200, r["y"] + 30), (r["x"] + 200, r["y"] + 210))
    check("爪子夾著新內容", lambda: q.locator(".cl li").count() == 1)
    check("放進列表", lambda: q.locator(".s li").count() == 6 and q.locator(".cl li").count() == 0)
    check("只更新一次", len(seen()) == 1, seen())
    q.locator(".bt").click()
    check("按鈕也可以", lambda: len(seen()) == 2, lambda: seen())


def test_claw_row_lands_without_a_jump(put):  # noqa: F811
    page = put("<curio-pull kind=claw></curio-pull>")
    q = page.locator("curio-pull")
    q.locator(".bt").click()
    tops = page.evaluate(
        """() => new Promise(done => { const h = document.querySelector('curio-pull').shadowRoot, L = []; (function go() { const g = h.querySelector('.cl li'), n = h.querySelectorAll('.s li'); if (g || n.length > 5) L.push([!!g, (g || n[0]).getBoundingClientRect().top]); L.length && !L.at(-1)[0] ? done(L) : requestAnimationFrame(go); })(); })"""
    )
    check("夾著的和放下的在同一個位置", abs(tops[-1][1] - tops[-2][1]) < 4, tops[-2:])


# ---------- 立體 ----------


def test_earth_knows_where_it_is_day(put):  # noqa: F811
    page = put('<curio-earth at="2027-06-21T04:00Z"></curio-earth>')
    q = page.locator("curio-earth")
    names = q.locator("li button").evaluate_all("l => l.map(e => e.textContent)")
    check("台北中午", "台北12:00，白天" in names, names)
    check("紐約半夜", "紐約00:00，晚上" in names, names)
    check("倫敦夏天五點已經天亮", "倫敦05:00，白天" in names, names)


def test_earth_turns_to_a_place(put):  # noqa: F811
    page = put('<curio-earth at="2027-06-21T04:00Z"></curio-earth>')
    q = page.locator("curio-earth")
    seen = listen(page, "curio-earth", "select")
    q.locator("li button", has_text="紐約").click()
    check(
        "轉到西經 74 度",
        lambda: "西經 74 度" in q.locator(".g").get_attribute("aria-valuetext"),
        lambda: q.locator(".g").get_attribute("aria-valuetext"),
    )
    check("事件帶當地時間", seen()[0][1] == {"name": "紐約", "time": "00:00"}, seen())
    q.locator(".g").focus()
    page.keyboard.press("ArrowRight")
    check(
        "方向鍵轉動",
        lambda: "西經 59 度" in q.locator(".g").get_attribute("aria-valuetext"),
        lambda: q.locator(".g").get_attribute("aria-valuetext"),
    )
    check("離開後不再標著", q.locator("[aria-pressed=true]").count() == 0)


def test_showcase_turns_and_changes(put):  # noqa: F811
    page = put("<curio-showcase></curio-showcase>")
    q = page.locator("curio-showcase")
    seen = listen(page, "curio-showcase", "change")
    page.wait_for_timeout(800)
    front = shot(page, "showcase")
    q.locator(".g").focus()
    for _ in range(3):
        page.keyboard.press("ArrowRight")
    check(
        "轉了 90 度",
        lambda: q.locator(".g").get_attribute("aria-valuetext") == "轉了 90 度",
        lambda: q.locator(".g").get_attribute("aria-valuetext"),
    )
    page.keyboard.press("Home")
    check("回正面", lambda: q.locator(".g").get_attribute("aria-valuetext") == "正面")
    q.locator(".t button", has_text="喇叭").click()
    q.locator("[aria-label=墨綠]").click()
    check(
        "換產品與顏色",
        [(d["name"], d["color"]) for _, d in seen()] == [("喇叭", "#e9e2d3"), ("喇叭", "#2f6f6a")],
        seen(),
    )
    page.wait_for_timeout(1500)
    check("畫面不同", shot(page, "showcase") != front)


def test_showcase_reads_a_model(put):  # noqa: F811
    cube = "\n".join(["v 0 0 0", "v 2 0 0", "v 2 2 0", "v 0 2 0", "v 0 0 2", "v 2 0 2", "v 2 2 2", "v 0 2 2", "f 1 4 3 2", "f 5 6 7 8", "f 1 2 6 5", "f 4 8 7 3", "f 1 5 8 4", "f 2 3 7 6"])  # fmt: skip
    page = put("<curio-showcase id=a></curio-showcase>")
    page.route("**/cube.obj", lambda r: r.fulfill(body=cube, content_type="text/plain"))
    page.route("**/bad.obj", lambda r: r.fulfill(body="v 1 a\nf 1 2 9", content_type="text/plain"))
    page.wait_for_timeout(800)
    q, cup = page.locator("#a"), shot(page, "showcase")
    q.evaluate(
        "e => { window.bad = 0; e.addEventListener('error', () => bad++); e.setAttribute('shape', '/cube.obj'); }"
    )
    page.wait_for_timeout(1500)
    cubed = shot(page, "showcase")
    check("換成模型", cubed != cup)
    q.evaluate("e => e.setAttribute('shape', '/bad.obj')")
    check("讀不懂時有事件", lambda: page.evaluate("bad") == 1)


def test_shaders_measure_distance_safely():
    """acos(dot()) 與 fwidth 在 Windows 的 Direct3D 上會算錯，測試環境的軟體繪圖看不出來。"""
    bad = [
        f"{p.name}：{m}"
        for d in ("effects", "components")
        for p in sorted((ROOT / d).glob("*.js"))
        for m in re.findall(
            r"acos\(clamp\(dot|fwidth\(\w",
            "\n".join(
                line
                for line in p.read_text(encoding="utf-8").splitlines()
                if not line.strip().startswith("//")
            ),
        )
    ]
    check("沒有會算錯的寫法", not bad, bad)
