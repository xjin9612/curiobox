"""核取與單選款式測試：檢查每款的觸控區、互動回饋、焦點框與共用行為。"""

import pytest
from support import LOOKS, check

CHOICES = pytest.mark.parametrize("look", LOOKS["choice"])
ROW_STATE = """e => {
  const f = (n, p) => {
    const s = getComputedStyle(n, p);
    return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderColor, s.opacity, s.clipPath, s.filter, s.inset, s.textDecorationLine].join();
  };
  return [e, ...['.bx', '.mk', '.n'].map(q => e.querySelector(q))].flatMap(n => [null, '::before', '::after'].map(p => f(n, p))).join('|');
}"""


@pytest.fixture
def choice(dress):
    def open_(look, attrs='type="check" options="甲,乙,丙" value="甲" label="通知" all'):
        host = dress("choice", look, f"<curio-choice {attrs}></curio-choice>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('change', v => log.push(v.detail)); }"
        )
        return host, host.locator(".it:not(.all)")

    return open_


@CHOICES
def test_choice_feedback(page, choice, look):
    _, rows = choice(look)
    target = rows.nth(1)
    r = target.bounding_box()
    check("觸控區", r["height"] >= 44 and r["width"] >= 44, r)
    rest = target.evaluate(ROW_STATE)
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    check("滑過有變化", lambda: target.evaluate(ROW_STATE) != rest)
    page.wait_for_timeout(280)
    hover = target.evaluate(ROW_STATE)
    page.mouse.down()
    check("按下有變化", lambda: target.evaluate(ROW_STATE) != hover)
    page.mouse.up()
    check("點整列即可勾選", lambda: target.get_attribute("data-on") == "true")
    page.keyboard.press("Shift")
    target.locator(".in").focus()
    check(
        "看得到焦點框",
        target.locator(".bx").evaluate("e => getComputedStyle(e).outlineStyle") == "solid",
    )


def test_choice_all_and_indeterminate(choice):
    host, rows = choice(
        "porcelain",
        'type="check" options="甲,乙,丙" value="甲" all off="丙"',
    )
    all_row = host.locator(".it.all")
    all_inp = all_row.locator(".in")
    check("初始半選狀態", lambda: all_inp.evaluate("e => e.indeterminate"))
    all_row.click()
    check(
        "全選跳過停用項",
        lambda: (
            rows.nth(1).get_attribute("data-on") == "true"
            and rows.nth(2).get_attribute("data-on") == "false"
        ),
    )
    check("全選後不再半選", lambda: all_inp.evaluate("e => e.checked && !e.indeterminate"))
    all_row.click()
    check("再次點擊取消可編輯項", lambda: rows.nth(0).get_attribute("data-on") == "false")


def test_choice_radio_keyboard_and_external_value(page, choice):
    host, rows = choice("swiss", 'type="radio" options="標準,緊湊,寬鬆" value="標準" label="密度"')
    rows.nth(0).locator(".in").focus()
    page.keyboard.press("ArrowDown")
    check("方向鍵切換單選", lambda: rows.nth(1).get_attribute("data-on") == "true")
    # 使用者選過之後，外部改 value 仍要生效且不掉焦點
    host.evaluate("e => e.setAttribute('value', '寬鬆')")
    check("外部改 value 有效", lambda: rows.nth(2).get_attribute("data-on") == "true")
    check(
        "外部改 value 不掉焦點",
        lambda: host.evaluate(
            "e => e.shadowRoot.activeElement?.closest('.it')?.dataset?.v === '緊湊'"
        ),
    )


def test_choice_rapid_clicks_and_data(page, choice):
    host, rows = choice("nightglass", 'type="check" options="甲,乙,丙" value=""')
    rows.nth(0).click()
    rows.nth(1).click()
    rows.nth(0).click()
    check("快速連點狀態正確", lambda: host.get_attribute("value") == "乙")
    # el.items 含說明、off、busy 與 XSS
    host.evaluate(
        "e => { e.items = [['<b id=bad>甲</b>', '說明甲', 'busy'], ['乙', '說明乙', 'off'], ['丙', '說明丙', '']]; }"
    )
    page.wait_for_timeout(80)
    check("XSS 跳脫", lambda: host.evaluate("e => !e.shadowRoot.querySelector('#bad')"))
    check("載入狀態生效", lambda: host.locator(".it").nth(0).get_attribute("data-busy") == "true")
    check("停用狀態生效", lambda: host.locator(".it").nth(1).get_attribute("data-off") == "true")
    host.locator(".it").nth(0).click()
    check(
        "載入項點了不切換", lambda: host.locator(".it").nth(0).get_attribute("data-on") == "false"
    )
    host.evaluate("e => { e.items = []; }")
    check("空資料不報錯", lambda: "目前沒有選項" in host.locator(".empty").inner_text())


def test_choice_keyboard_skips_loading_item(page, choice):
    """單選的方向鍵會直接選到載入中的項目，畫面不能和 value 對不上。"""
    host, _ = choice("washi", 'type="radio" options="甲,乙,丙" value="甲" busy="乙" label="通知"')
    host.locator(".in").nth(0).focus()
    page.keyboard.press("ArrowDown")
    check("值不變", host.get_attribute("value") == "甲")
    check("畫面也不變", lambda: host.locator(".in").nth(0).is_checked())
