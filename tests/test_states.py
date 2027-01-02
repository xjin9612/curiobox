"""停用要說原因、唯讀看得清楚也帶得走、刪掉的東西一路救得回來。"""

import re

import pytest
from conftest import ROOT
from support import check
from test_data import blank as blank

FORMS = sorted(
    p.stem
    for p in (ROOT / "components").glob("*.js")
    if re.search(r"^\s+form[:(]", p.read_text(encoding="utf-8"), re.M)
)
# 有初始內容才看得出有沒有被改掉
START = {
    "field": "value='河岸'",
    "password": "value='Abc12345'",
    "otp": "value='1234'",
    "tags": "value='甲,乙'",
}

POKE = """async e => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), read = () => JSON.stringify([e.value, [...new FormData(e.closest('form'))].map(([k, v]) => [k, String(v)])]);
  await wait(250); const was = read(), out = []; let n = 0; e.addEventListener('change', () => n++); e.addEventListener('input', x => { if (x.composedPath()[0].matches?.('input,textarea')) n++; });
  const say = what => { const now = read(); if (now !== was) out.push(`${what}：${was} → ${now}`); };
  for (const b of [...e.root.querySelectorAll('button,label,[role],input')].slice(0, 40)) {
    if (!b.isConnected) continue;
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) b.dispatchEvent(new (t[0] === 'p' ? PointerEvent : MouseEvent)(t, { bubbles: true, composed: true, cancelable: true, clientX: 5, clientY: 5 }));
    b.click(); b.focus?.(); for (const key of ['ArrowRight', 'ArrowUp', 'Enter', ' ', 'Delete', '7', 'Home']) b.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
  }
  await wait(200); say('點過、按過鍵盤'); return [out, n, e.root.querySelectorAll('[popover]:popover-open,dialog[open]').length];
}"""


@pytest.mark.parametrize("name", FORMS)
def test_readonly_keeps_value(blank, name):
    page, errors = blank(
        name,
        f"<form><curio-{name} name='x' readonly {START.get(name, '')}></curio-{name}></form>",
    )
    host = page.locator(f"curio-{name}")
    changed, events, opened = host.evaluate(POKE)
    check("值沒有變", not changed, changed)
    check("沒有送出 change", events == 0, events)
    check("沒有打開選單", opened == 0, opened)
    typed = host.locator("input:visible, textarea:visible")
    if typed.count() and typed.first.evaluate(
        "i => i.matches('input:not([type]),[type=text],textarea')"
    ):
        was = typed.first.input_value()
        typed.first.focus()
        page.keyboard.type("改掉")
        page.keyboard.press("Backspace")
        check("打字沒有作用", typed.first.input_value() == was, typed.first.input_value())
    check(
        "標出唯讀",
        host.locator(".why").inner_text() == ""
        and host.locator(".why span").inner_text() == "唯讀",
    )
    check("字沒有變淡", host.evaluate("e => getComputedStyle(e).opacity") == "1")
    host.evaluate("e => e.removeAttribute('readonly')")
    page.wait_for_timeout(50)
    check("解除後可以改", host.evaluate("e => !e.root.querySelector('[aria-readonly=true],input:read-only:not([type=range],[type=checkbox],[type=radio],[type=file],[type=color])')"))  # fmt: skip
    check("沒有錯誤", not errors, errors)


@pytest.mark.parametrize("name", [*FORMS, "button", "submit", "menu", "slide", "datatable"])
def test_disabled_says_why(blank, name):
    page, errors = blank(
        name,
        f"<button id=before>前</button><form><curio-{name} name='x' disabled why='先選日期，時段才會打開'></curio-{name}></form>",
    )
    host = page.locator(f"curio-{name}")
    note = host.locator(".why span")
    check("看得到原因", lambda: note.is_visible() and note.inner_text() == "先選日期，時段才會打開")
    page.locator("#before").focus()
    page.keyboard.press("Tab")
    check(
        "Tab 直接停在原因",
        host.evaluate("e => e.root.activeElement?.className") == "why",
        host.evaluate("e => e.root.activeElement?.outerHTML.slice(0, 160)"),
    )
    host.evaluate("e => e.removeAttribute('disabled')")
    page.wait_for_timeout(60)
    check("解除後原因收掉", not note.is_visible())
    page.locator("#before").focus()
    page.keyboard.press("Tab")
    check("解除後進得去", host.evaluate("e => !!e.root.activeElement"))
    check("沒有錯誤", not errors, errors)


def test_readonly_can_be_copied(blank):
    page, _ = blank(
        "select",
        "<curio-select name='x' readonly options='甲,乙,丙,丁,戊' value='丙'></curio-select><textarea></textarea>",
    )
    host = page.locator("curio-select")
    host.locator(".t").focus()
    page.keyboard.press("Control+c")
    page.locator("textarea").last.focus()
    page.keyboard.press("Control+v")
    check("複製到目前的值", page.locator("body > textarea").input_value() == "丙")


def test_fieldset_disabled_covers_every_field(blank):
    page, _ = blank(
        "select",
        "<form><fieldset disabled><curio-select name='x'></curio-select></fieldset></form>",
    )
    host = page.locator("curio-select")
    check(
        "整塊關掉",
        host.evaluate(
            "e => [...e.root.children].filter(c => c.localName !== 'style').every(c => c.inert)"
        ),
    )
    page.evaluate("document.querySelector('fieldset').disabled = false")
    check("打開後恢復", host.evaluate("e => [...e.root.children].every(c => !c.inert)"))


UNDO = {
    "confirm": ("li b", "li .x"),
    "dismiss": ("li b", "li:not(.go) .x"),
    "swipe": (".c b", "li .x"),
    "tearlist": (".note b", ".tear"),
}


@pytest.mark.parametrize("name", UNDO)
def test_every_removal_comes_back(blank, name):
    """連刪三筆，一筆一筆救回來，都回到原本的位置。"""
    rows, gone = UNDO[name]
    items = "items='甲,乙,丙'" if name == "confirm" else ""
    page, errors = blank(name, f"<curio-{name} {items}></curio-{name}>")
    host = page.locator(f"curio-{name}")
    names = lambda: host.locator(rows).all_inner_texts()  # noqa: E731
    was = names()
    for i in (1, 0, 0):
        last = names()[i]
        host.locator(gone).nth(i).click()
        if host.locator("li.ask .bad").count():
            page.wait_for_timeout(300)
            host.locator("li.ask .bad").click()
        check("刪掉了", lambda x=last: x not in names(), names())
        page.wait_for_timeout(300)
    back = host.locator(".undo, .undo1")
    check("寫明會救回哪一筆", last in back.inner_text(), back.inner_text())
    for _ in range(3):
        back.click()
        page.wait_for_timeout(80)
    check("全部回到原位", lambda: names() == was, names())
    check("沒有錯誤", not errors, errors)


def test_undo_all_and_shortcut(blank):
    page, _ = blank("dismiss", "<curio-dismiss></curio-dismiss>")
    host = page.locator("curio-dismiss")
    was = host.locator("li b").all_inner_texts()
    for _ in range(3):
        host.locator("li:not(.go) .x").first.click()
    page.keyboard.press("Control+z")
    page.wait_for_timeout(320)
    check("Ctrl+Z 救回最後一筆", host.locator("li b").all_inner_texts() == was[-1:])
    host.locator(".undoall").click()
    page.wait_for_timeout(320)
    check("全部救回", host.locator("li b").all_inner_texts() == was)
    check(
        "救回來的亮一下", host.evaluate("e => e.root.getAnimations().some(a => a.id === 'found')")
    )


def test_table_undoes_across_actions(blank):
    page, _ = blank("datatable", "<curio-datatable></curio-datatable>")
    host = page.locator("curio-datatable")
    was = host.locator("tbody").inner_text()
    for action, rows in (("停用", [0, 1]), ("刪除", [0, 2]), ("刪除", [1])):
        for i in rows:
            host.locator("tbody input").nth(i).check()
        host.locator(f"[data-a={action}]").click()
    for _ in range(3):
        host.locator(".undo1").click()
    check("狀態與順序都復原", host.locator("tbody").inner_text() == was)


@pytest.mark.parametrize("name", ["dismiss", "swipe", "confirm"])
def test_undo_works_wherever_removing_does(blank, name):
    """這幾個元件不支援唯讀；拿得掉就要救得回來。"""
    page, _ = blank(name, f"<curio-{name} readonly></curio-{name}>")
    host = page.locator(f"curio-{name}")
    page.wait_for_timeout(200)
    was = host.locator("li .x").count()
    host.locator("li .x").first.click()
    check("拿掉一筆", lambda: host.locator("li .x").count() == was - 1)
    host.locator(".undo1").click()
    check("復原得回來", lambda: host.locator("li .x").count() == was)
