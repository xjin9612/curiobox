"""放進 <form>：值用 name 送出、必填會擋下、重設會復原，和瀏覽器自己的欄位一樣。"""

import re

import pytest
from conftest import ROOT, files_of
from support import check

# 標籤的屬性，以及送出時應該有的欄位。值是 None 的只確認有送，內容每天不同
CASES = {
    "autonomy": ('value="2"', {"x": "2"}),
    "field": ('value="a@example.com"', {"x": "a@example.com"}),
    "inline": ('value="標題"', {"x": "標題"}),
    "inputgroup": ('value="api" suffix=".app"', {"x": "https://api.app"}),
    "select": ('options="甲,乙" value="乙"', {"x": "乙"}),
    "cascader": ('value="台北市 / 大安區"', {"x": "台北市 / 大安區"}),
    "combo": ("", {"x": ""}),
    "treeselect": ('value="前端,設計"', {"x": ["前端", "設計"]}),
    "check": ('items="甲,乙" value="甲"', {"x": "甲"}),
    "choice": ('options="甲,乙,丙" value="甲,丙" off="乙"', {"x": ["甲", "丙"]}),
    "daterange": ('value="2030/1/2到2030/1/5"', {"x_from": "2030-01-02", "x_to": "2030-01-05"}),
    "timepicker": ('value="08:15:00"', {"x": "08:15:00"}),
    "datepick": ('value="2030-01-02"', {"x": "2030-01-02"}),
    "datetime": (
        'value="2030-01-02 09:30" zone="Asia/Taipei"',
        {"x_time": "2030-01-02T09:30:00+08:00", "x_zone": "Asia/Taipei"},
    ),
    "weekdays": ('value="fri,mon"', {"x": ["mon", "fri"]}),
    "repeat": ('value="FREQ=WEEKLY;BYDAY=MO,FR"', {"x": "FREQ=WEEKLY;BYDAY=MO,FR"}),
    "duration": ('value="5400"', {"x": "5400"}),
    "rows": ("", {"x_item": None, "x_qty": None, "x_price": None}),
    "hours": ('value="Mo-Fr 09:00-18:00; Sa-Su off"', {"x": "Mo-Fr 09:00-18:00; Sa-Su off"}),
    "money": ('value="120*3"', {"x": "360"}),
    "password": ("", {"x": ""}),
    "tags": ('value="甲,乙"', {"x": ["甲", "乙"]}),
    "mentions": ('value="找 @林小安"', {"x": "找 @林小安"}),
    "timeslot": ('value="14:00,15:30"', {"x_from": "14:00", "x_to": "15:30"}),
    "address": (
        'value="林書安 0922-333-444 台北市大安區和平東路二段 1 號"',
        {"x_name": "林書安", "x_phone": "0922-333-444", "x_address": None},
    ),
    "longtext": ('value="你好"', {"x": "你好"}),
    "editor": ('value="<p>你好</p>"', {"x": "<p>你好</p>"}),
    "color": ('value="#112233"', {"x": "#112233"}),
    "sign": ("", {}),
    "otp": ("", {"x": ""}),
    "calendar": ("", {}),
    "upload": ("", {}),
    "wheel": ('value="上午,9,30"', {"x": "上午,9,30"}),
    "ruler": ('value="70"', {"x": "70"}),
    "settings": ("", {"x_notify": "true", "x_density": "適中", "x_limit": "25"}),
    "range": ('low="100" high="300"', {"x_low": "100", "x_high": "300"}),
    "acl": ("", {"x": None}),
    "cron": ('value="0 9 * * 1"', {"x": "0 9 * * 1"}),
    "switch": ("checked", {"x": "on"}),
    "segment": ('options="日,週" value="週"', {"x": "週"}),
    "toggles": ('options="左,中" value="中"', {"x": "中"}),
    "radio": ('options="甲,乙" value="乙"', {"x": "乙"}),
    "stepper": ('value="3"', {"x": "3"}),
    "rate": ('value="4.5"', {"x": "4.5"}),
    "slider": ('value="40"', {"x": "40"}),
    "elastic": ('value="40"', {"x": "40"}),
    "cord": ('checked value="燈"', {"x": "燈"}),
    "ringrange": ('start="22:00" end="06:00"', {"x_from": "22:00", "x_to": "06:00"}),
    "seats": ("", {}),
    "xypad": ('x="10" y="20"', {"x_x": "10", "x_y": "20"}),
    "notchdial": ('labels="慢,快" value="1"', {"x": "快"}),
    "scrub": ('value="400"', {"x": "400"}),
    "theme": ("", {"x_mode": "dark", "x_accent": None}),
    "jelly": ("checked", {"x": "on"}),
    "cosmos": ("checked", {"x": "on"}),
    "town": ('checked value="夜"', {"x": "夜"}),
    "knob": ("checked", {"x": "on"}),
    "plug": ('checked value="行事曆"', {"x": "行事曆"}),
    "sunrise": ('value="06:40"', {"x": "06:40"}),
    "waterline": ('value="500"', {"x": "500"}),
    "planet": ('value="24"', {"x": "24"}),
    "model": ('value="深入" depth="70"', {"x_model": "深入", "x_depth": "70"}),
    "trim": ('from="2" to="5"', {"x_from": "2", "x_to": "5"}),
    "tide": ('value="30"', {"x": "30"}),
    "dial": ('value="30"', {"x": "30"}),
}
SENT = """() => { const o = {}; for (const [k, v] of new FormData(document.querySelector('form'))) k in o ? o[k] = [o[k], v].flat() : o[k] = v; return o; }"""


@pytest.fixture
def form(page, site):
    """form('<curio-select name="x">…') 放進一張表單，回傳頁面；送出時把內容記在 window.sent。"""

    def open_(html):
        names = dict.fromkeys(re.findall(r"<curio-(\w+)", html))
        files = files_of(*names)
        body = f"<!doctype html><meta charset=utf-8><body><form>{html}<button id=go>送出</button><button type=reset>重設</button></form>"
        body += "".join(
            f"<script src={s}></script>" for s in ["effects/core.js", "components/ui.js", *files]
        )
        body += "<script>window.sent = 0; document.querySelector('form').addEventListener('submit', e => { e.preventDefault(); sent++; })</script>"
        page.route("**/_form.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_form.html")
        page.wait_for_timeout(120)
        return page

    return open_


def test_every_form_component_is_covered():
    text = (ROOT / "catalog.js").read_text(encoding="utf-8")
    kinds = " ".join(re.findall(r"\['(?:輸入|選擇|滑桿數值|日期時間)', '([^']+)'\]", text)).split()
    # errors 示範的是一整張表單，countdown 只顯示時間，verify 只回報過不過，earth、festival、deskcal 與 ago 只顯示，agenda 與 daylist 是一整份行程，weekstrip 是換頁面看哪一天，review 是送出前的確認頁，都不是欄位
    missing = (
        set(kinds)
        - set(CASES)
        - {
            "errors",
            "countdown",
            "verify",
            "earth",
            "festival",
            "review",
            "deskcal",
            "agenda",
            "daylist",
            "weekstrip",
            "ago",
        }
    )
    check("表單類元件都送得出值", not missing, missing)


@pytest.mark.parametrize("name", CASES)
def test_sends_and_resets(form, name):
    attrs, want = CASES[name]
    page = form(f'<curio-{name} name="x" {attrs}></curio-{name}>')
    got = page.evaluate(SENT)
    check("欄位", got.keys() == want.keys(), got)
    check("內容", all(v is None or got[k] == v for k, v in want.items()), got)
    if name in ("select", "stepper", "slider", "tags", "segment", "color"):
        page.evaluate(
            "document.querySelector('form').firstElementChild.setAttribute('value', '#aabbcc')"
        )
    page.click("[type=reset]")
    page.wait_for_timeout(50)
    check("重設後回到原本的值", page.evaluate(SENT) == got, page.evaluate(SENT))
    page.evaluate(
        "document.querySelector('form').innerHTML = `<fieldset disabled>${document.querySelector('form').innerHTML}</fieldset>`"
    )
    check("停用的欄位組不送", page.evaluate(SENT) == {}, page.evaluate(SENT))


# 用程式寫入的值，以及送出時應該有的欄位。沒列到的欄位名稱都是 x
WRITE = {
    "field": ("b@example.com", None),
    "inline": ("新標題", None),
    "inputgroup": ("https://shop.app", None),
    "select": ("中午", None),
    "cascader": ("台北市 / 大安區", None),
    "combo": ("Python", None),
    "check": (["清除快取", "重新整理索引"], None),
    "choice": (["電子郵件", "每週摘要"], None),
    "daterange": (
        {"from": "2030-01-02", "to": "2030-01-05"},
        {"x_from": "2030-01-02", "x_to": "2030-01-05"},
    ),
    "timepicker": ("08:15:00", None),
    "money": (1250, {"x": "1250"}),
    "password": ("abc", None),
    "tags": (["紅", "藍"], None),
    "mentions": ("找 @林小安", None),
    "timeslot": ({"from": "14:00", "to": "15:30"}, {"x_from": "14:00", "x_to": "15:30"}),
    "address": (
        {"name": "林書安", "phone": "0922", "address": "台北"},
        {"x_name": "林書安", "x_phone": "0922", "x_address": "台北"},
    ),
    "longtext": ("你好", None),
    "editor": ("<h2>標題</h2><p>你好</p>", None),
    "color": ("#112233", None),
    "sign": ("林書安", None),
    "otp": ("123456", None),
    "calendar": (
        {"from": "2030-01-02", "to": "2030-01-05"},
        {"x_from": "2030-01-02", "x_to": "2030-01-05"},
    ),
    "wheel": ("下午,3,15", None),
    "ruler": (70, {"x": "70"}),
    "settings": (
        {"notify": False, "density": "寬鬆", "limit": 50},
        {"x_notify": "false", "x_density": "寬鬆", "x_limit": "50"},
    ),
    "range": ({"low": 100, "high": 300}, {"x_low": "100", "x_high": "300"}),
    "cron": ("0 8 * * 1", None),
    "switch": ("on", None),
    "cord": ("on", None),
    "jelly": ("on", None),
    "cosmos": ("on", None),
    "town": ("on", None),
    "knob": ("on", None),
    "plug": ("on", None),
    "sunrise": ("18:30", None),
    "waterline": (750, {"x": "750"}),
    "planet": (26, {"x": "26"}),
    "segment": ("月", None),
    "toggles": ("靠右", None),
    "radio": ("自己來拿", None),
    "stepper": (3, {"x": "3"}),
    "rate": (4.5, {"x": "4.5"}),
    "slider": (55, {"x": "55"}),
    "elastic": (55, {"x": "55"}),
    "ringrange": ({"from": "21:00", "to": "05:30"}, {"x_from": "21:00", "x_to": "05:30"}),
    "seats": (["A1", "A2"], {"x": ["A1", "A2"]}),
    "xypad": ({"x": 10, "y": 20}, {"x_x": "10", "x_y": "20"}),
    "notchdial": ("深色", None),
    "scrub": (400, {"x": "400"}),
    "theme": ({"mode": "light", "accent": "#112233"}, {"x_mode": "light", "x_accent": "#112233"}),
    "tide": (30, {"x": "30"}),
    "dial": (30, {"x": "30"}),
}


@pytest.mark.parametrize("name", WRITE)
def test_value_can_be_written(form, name):
    """寫 el.value 之後，讀到的、送出的一致；清空之後也是。"""
    value, sent = WRITE[name]
    page = form(f'<curio-{name} name="x"></curio-{name}>')
    host = page.locator(f"curio-{name}")
    host.evaluate("(e, v) => { e.value = v; }", value)
    check(
        "讀回來一樣",
        lambda: host.evaluate("e => e.value") == value,
        lambda: host.evaluate("e => e.value"),
    )
    check("送出的一樣", page.evaluate(SENT) == (sent or {"x": value}), page.evaluate(SENT))
    host.evaluate(
        "(e, v) => { e.remove(); const n = document.createElement(e.localName); n.setAttribute('name', 'x'); n.value = v; document.querySelector('form').append(n); }",
        value,
    )
    check(
        "放進頁面之前就寫好也行",
        lambda: page.evaluate(SENT) == (sent or {"x": value}),
        lambda: page.evaluate(SENT),
    )


def test_typed_text_is_replaced(form):
    page = form(
        '<curio-field name="x" type="text"></curio-field><curio-longtext name="y"></curio-longtext>'
    )
    page.locator("curio-field input").fill("打一半")
    page.evaluate(
        "document.querySelector('curio-field').value = '換掉'; document.querySelector('curio-longtext').value = '換掉'"
    )
    seen = [page.locator(f"curio-{n}").input_value() for n in ("field input", "longtext textarea")]
    check("畫面跟著換", seen == ["換掉", "換掉"], seen)


# 沒給值時本來就停在某一格的元件
ALWAYS = {"autonomy", "color", "ringrange", "wheel", "ruler", "settings", "range", "acl", "segment", "stepper", "slider", "elastic", "xypad", "notchdial", "scrub", "theme", "tide", "dial", "sunrise", "waterline", "planet", "repeat", "hours"}  # fmt: skip


@pytest.mark.parametrize("name", [n for n in CASES if n not in ALWAYS])
def test_demo_content_is_never_sent(form, name):
    page = form(f'<curio-{name} name="x"></curio-{name}>')
    got = page.evaluate(SENT)
    check("沒給值就是空的", not any(v for v in got.values()) or got == {"x": "0"}, got)


def test_no_choice_is_not_an_answer(form):
    page = form(
        '<curio-select name="slot" label="配送時段" options="不指定,上午,下午,晚上,深夜" required></curio-select>'
    )
    page.click("#go")
    check(
        "不指定不算有填",
        page.evaluate("sent") == 0 and page.evaluate(SENT) == {"slot": ""},
        page.evaluate(SENT),
    )
    page.evaluate("document.querySelector('curio-select').value = '上午'")
    page.click("#go")
    check("選了就送出", lambda: page.evaluate("sent") == 1)


def test_user_input_is_sent(form):
    page = form(
        '<curio-switch name="open"></curio-switch><curio-check name="jobs" items="甲,乙"></curio-check>'
        '<curio-tags name="tags" value="甲"></curio-tags><curio-stepper name="n" value="3"></curio-stepper>'
        '<curio-password name="pw"></curio-password><curio-calendar name="day"></curio-calendar>'
    )
    page.click("curio-switch button")
    page.locator("curio-check ul label").nth(1).click()
    page.locator("curio-tags input").fill("乙")
    page.keyboard.press("Enter")
    page.locator("curio-stepper .x").nth(1).click()
    page.locator("curio-password input").fill("abc")
    page.locator("curio-calendar .g button").nth(4).click()
    got = page.evaluate(SENT)
    day = got.pop("day_from"), got.pop("day_to")
    check(
        "畫面上的就是送出的",
        got == {"open": "on", "jobs": "乙", "tags": ["甲", "乙"], "n": "4", "pw": "abc"},
        got,
    )
    check("日期寫成年月日", re.fullmatch(r"\d{4}-\d\d-05", day[0]) and day[0] == day[1], day)


@pytest.mark.parametrize(
    "tag,fill",
    [
        (
            'field label="姓名" type="text" hint=""',
            lambda p: p.locator("curio-field input").fill("林書安"),
        ),
        (
            'field label="姓名" type="text" look="washi"',
            lambda p: p.locator("curio-field input").fill("林書安"),
        ),
        ('switch label="同意條款"', lambda p: p.click("curio-switch button")),
        (
            'tags value=""',
            lambda p: (p.locator("curio-tags input").fill("甲"), p.keyboard.press("Enter")),
        ),
        ("calendar", lambda p: p.locator("curio-calendar .g button").nth(4).click()),
    ],
)
def test_required_stops_the_form(form, tag, fill):
    page = form(f'<curio-{tag} name="x" required></curio-{tag.split()[0]}>')
    if "washi" in tag:
        page.add_script_tag(url="looks/field/washi.js")
    page.click("#go")
    check("沒填就擋下", page.evaluate("sent") == 0)
    check(
        "焦點到那一欄",
        lambda: page.evaluate("document.activeElement.localName").startswith("curio-"),
    )
    check(
        "說得出缺什麼",
        "還沒填"
        in page.evaluate("document.querySelector('form').firstElementChild.validationMessage"),
    )
    fill(page)
    page.click("#go")
    check("填好就送出", lambda: page.evaluate("sent") == 1)


@pytest.mark.parametrize(
    "tag,text,why",
    [
        ('field type="email"', "abc", "格式不對"),
        ("money", "12*", "算式不完整"),
        ("otp", "12", "還差 4 位"),
        ("password", "abc", "還差"),
        ("combo", "不存在的語言", "從清單"),
        ('longtext limit="3"', "太長的一段字", "超過"),
        ("daterange", "隨便", "看不懂"),
        ("cron", "0 9", "5 個欄位"),
    ],
)
def test_wrong_value_stops_the_form(form, tag, text, why):
    page = form(f'<curio-{tag} name="x"></curio-{tag.split()[0]}>')
    page.locator("form > :first-child :is(input,textarea)").first.fill(text)
    page.evaluate("document.querySelector('#go').click()")
    message = page.evaluate("document.querySelector('form').firstElementChild.validationMessage")
    check("擋下並說原因", page.evaluate("sent") == 0 and why in message, message)


def test_enter_and_label(form):
    page = form(
        '<label for="a">姓名</label><curio-field id="a" name="x" type="text" value="甲"></curio-field>'
    )
    page.click("label")
    check("點標籤就能打字", lambda: page.evaluate("document.activeElement.id") == "a")
    page.keyboard.press("Enter")
    check("Enter 送出表單", lambda: page.evaluate("sent") == 1)


ENTER = """(e, code) => { const i = e.shadowRoot.querySelector('input,textarea'); i.focus(); i.value = 'ㄅ';
  i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: code, bubbles: true, composed: true, cancelable: true })); }"""


@pytest.mark.parametrize("name", ["field", "tags", "combo", "inputgroup", "searchbox", "prompt"])
def test_choosing_a_word_does_not_send(form, name):
    """較舊的 Safari 選字時送出的 Enter 沒有組字標記，只有 keyCode 是 229。"""
    page = form(f'<curio-{name} name="x"></curio-{name}>')
    page.evaluate(
        "for (const t of ['change', 'action', 'select', 'send']) document.querySelector('form').addEventListener(t, e => { if (e.target.localName.startsWith('curio-')) sent++; })"
    )
    page.locator(f"curio-{name}").evaluate(ENTER, 229)
    check("選字的 Enter 不算送出", page.evaluate("sent") == 0)
    if name != "combo":
        page.locator(f"curio-{name}").evaluate(ENTER, 13)
        check("真的按 Enter 才算", lambda: page.evaluate("sent") > 0)


@pytest.mark.parametrize("name", ["dialog", "dirtybar", "errors"])
def test_components_with_their_own_form(form, name):
    bad = []
    form(f"<curio-{name}></curio-{name}>").on("pageerror", lambda e: bad.append(str(e)))
    page = form(f"<curio-{name}></curio-{name}>")
    check("自己的表單還在", page.locator(f"curio-{name} form").count() == 1 and not bad, bad)
