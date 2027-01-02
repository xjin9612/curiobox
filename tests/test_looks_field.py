"""輸入框款式測試：外觀回饋、無障礙連結、輸入法保護、外部同步與狀態切換。"""

import pytest
from support import LOOKS, check

FIELDS = pytest.mark.parametrize("look", LOOKS["field"])
BOX_STATE = """e => ['.box', '.st', '.fx', '.lb'].map(q => {
  const n = e.shadowRoot.querySelector(q);
  if (!n) return '';
  return [null, '::before', '::after'].map(p => {
    const s = getComputedStyle(n, p);
    return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderColor, s.borderLeftWidth, s.opacity, s.clipPath].join();
  }).join(',');
}).join('|')"""


@pytest.fixture
def field(dress):
    def open_(look, attrs='label="顯示名稱" value="林書安" clear count max="20" hint="公開顯示"'):
        host = dress("field", look, f"<curio-field {attrs}></curio-field>")
        return host, host.locator(".box"), host.locator(".in")

    return open_


@FIELDS
def test_field_feedback_and_states(page, field, look):
    host, box, inp = field(look)
    r = box.bounding_box()
    check("觸控區高度", r["height"] >= 44, r)
    rest = host.evaluate(BOX_STATE)
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    check("滑過有變化", lambda: host.evaluate(BOX_STATE) != rest)
    page.wait_for_timeout(250)
    hover = host.evaluate(BOX_STATE)
    page.mouse.down()
    check("按下有變化", lambda: host.evaluate(BOX_STATE) != hover)
    page.mouse.up()
    page.mouse.move(2, 2)
    inp.focus()
    page.keyboard.press("Shift")
    check("看得到焦點框", box.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")
    host.evaluate("e => e.setAttribute('error', '格式錯誤')")
    err = host.evaluate(BOX_STATE)
    check("錯誤狀態有區別", err != rest)
    host.evaluate("e => { e.removeAttribute('error'); e.setAttribute('disabled', ''); }")
    check("停用狀態有區別", lambda: host.evaluate(BOX_STATE) not in (rest, err))
    host.evaluate("e => { e.removeAttribute('disabled'); e.setAttribute('busy', ''); }")
    check("載入中顯示轉圈", host.locator(".sp").is_visible())


def test_field_label_aria_and_external_value(page, field):
    host, _, inp = field("industrial", 'label="電子郵件" type="email" hint="收登入連結"')
    check(
        "標籤連結輸入框",
        host.evaluate(
            "e => e.shadowRoot.querySelector('label').htmlFor === e.shadowRoot.querySelector('#inp').id"
        ),
    )
    check("說明已連結", inp.get_attribute("aria-describedby") == "msg")
    inp.fill("bad")
    inp.blur()
    check("失焦驗證錯誤", lambda: inp.get_attribute("aria-invalid") == "true")
    check("錯誤文字", lambda: "少了" in host.locator(".msg").inner_text())
    inp.fill("ok@example.com")
    check("修正後解除錯誤", lambda: inp.get_attribute("aria-invalid") is None)
    host.evaluate("e => e.setAttribute('value', 'a@b.co')")
    check("外部改 value 同步", lambda: inp.input_value() == "a@b.co")


def test_field_typing_ime_busy_and_controls(page, field):
    host, _, inp = field("celestial", 'type="text" label="暱稱" clear count max="10" value="hello"')
    host.evaluate(
        "e => { window.events = []; e.addEventListener('clear', () => events.push('clear')); }"
    )
    at = "e => +getComputedStyle(e.shadowRoot.querySelector('.k')).getPropertyValue('--at')"
    check("字數比例", lambda: abs(host.evaluate(at) - 0.5) < 0.01)
    # 確認打字中游標不跳到尾端
    inp.focus()
    inp.evaluate("e => e.setSelectionRange(2, 2)")
    page.keyboard.type("X")
    check("打字游標沒跳走", inp.evaluate("e => e.selectionStart") == 3)
    # 輸入法組字中不觸發驗證
    host.evaluate("e => { e.setAttribute('type', 'email'); e.setAttribute('value', ''); }")
    inp.focus()
    inp.dispatch_event("compositionstart")
    inp.fill("注")
    inp.blur()
    check("組字中不報錯", inp.get_attribute("aria-invalid") is None)
    inp.dispatch_event("compositionend")
    # busy 用 readOnly 保留焦點
    inp.focus()
    host.evaluate("e => e.setAttribute('busy', '')")
    check("載入中用 readOnly", inp.evaluate("e => e.readOnly && !e.disabled"))
    check("載入中保留焦點", host.evaluate("e => e.shadowRoot.activeElement?.id === 'inp'"))
    host.evaluate("e => e.removeAttribute('busy')")
    # 清除鈕
    clr = host.locator(".clr")
    check("清除鈕觸控區", clr.bounding_box()["width"] >= 44)
    clr.click()
    check("清除後歸空", lambda: inp.input_value() == "")
    check("清除送事件", host.evaluate("() => events") == ["clear"])
    check("清除後焦點在輸入框", host.evaluate("e => e.shadowRoot.activeElement?.id === 'inp'"))


def test_field_password_and_textarea(page, field):
    host, _, inp = field("nightglass", 'label="密碼" type="password" value="secret12"')
    eye = host.locator(".eye")
    check("預設隱藏", inp.get_attribute("type") == "password")
    check("切換鈕觸控區", eye.bounding_box()["height"] >= 44)
    eye.click()
    check("切換顯示", lambda: inp.get_attribute("type") == "text")
    check("aria-pressed 同步", eye.get_attribute("aria-pressed") == "true")
    host.evaluate("e => e.setAttribute('area', '')")
    area = host.locator("textarea#inp")
    h0 = area.bounding_box()["height"]
    area.fill("一\n二\n三\n四\n五\n六")
    check("多行自動長高", lambda: area.bounding_box()["height"] > h0)


def test_field_without_look_unchanged(page, site):
    body = (
        "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
        "<script src='effects/core.js'></script><script src='components/ui.js'></script>"
        "<script src='components/field.js'></script><curio-field label='電子郵件'></curio-field>"
    )
    page.route("**/_field_plain.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_field_plain.html")
    host = page.locator("curio-field")
    check("保留 fieldset 缺口結構", host.locator("fieldset legend").count() == 1)
    host.locator("input").fill("abc")
    host.locator("input").blur()
    check("原本驗證正常", lambda: "少了" in host.locator("small").inner_text())
