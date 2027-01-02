"""分頁款式測試：檢查每款的觸控區、互動回饋、焦點框與共用行為。"""

import pytest
from support import LOOKS, check

TABS = pytest.mark.parametrize("look", LOOKS["tabs"])
TAB_STATE = """e => {
  const f = (n, p) => {
    const s = getComputedStyle(n, p);
    return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.color, s.filter, s.opacity, s.textDecorationLine].join();
  };
  return [f(e, null), f(e, '::before'), f(e, '::after')].join('|');
}"""


@pytest.fixture
def tabs(dress):
    def open_(look, attrs='options="總覽,活動,設定,成員" value="總覽"'):
        host = dress("tabs", look, f"<curio-tabs {attrs}></curio-tabs>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('change', v => log.push(v.detail.value)); }"
        )
        return host, host.locator(".tb")

    return open_


@TABS
def test_tabs_feedback(page, tabs, look):
    _, btns = tabs(look)
    second = btns.nth(1)
    r = second.bounding_box()
    check("觸控區", r["height"] >= 44 and r["width"] >= 44, r)
    rest = second.evaluate(TAB_STATE)
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    check("滑過有變化", lambda: second.evaluate(TAB_STATE) != rest)
    page.wait_for_timeout(280)
    hover = second.evaluate(TAB_STATE)
    page.mouse.down()
    check("按下有變化", lambda: second.evaluate(TAB_STATE) != hover)
    page.mouse.up()
    check("點擊切換選中", lambda: second.get_attribute("aria-selected") == "true")
    page.keyboard.press("Shift")
    second.focus()
    check("看得到焦點框", second.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")


def test_tabs_keyboard_and_disabled(page, tabs):
    host, btns = tabs("industrial", 'options="總覽,活動,設定,成員" value="總覽" disabled="設定"')
    check("停用分頁", btns.nth(2).is_disabled())
    btns.nth(0).focus()
    page.keyboard.press("ArrowRight")
    check("右鍵到活動", lambda: btns.nth(1).get_attribute("aria-selected") == "true")
    page.keyboard.press("ArrowRight")
    check("跳過停用項目到成員", lambda: btns.nth(3).get_attribute("aria-selected") == "true")
    check("事件記錄正確", host.evaluate("() => log") == ["活動", "成員"])


def test_tabs_external_value_and_rapid_clicks(page, tabs):
    host, btns = tabs("nightglass")
    btns.nth(1).click()
    btns.nth(2).click()
    btns.nth(3).click()
    check("快速連點停在最後一項", lambda: btns.nth(3).get_attribute("aria-selected") == "true")
    btns.nth(3).focus()
    host.evaluate("e => e.setAttribute('value', '活動')")
    check("外部改 value 有效", lambda: btns.nth(1).get_attribute("aria-selected") == "true")
    check(
        "外部改 value 不掉焦點",
        lambda: host.evaluate("e => e.shadowRoot.activeElement?.dataset?.v === '成員'"),
    )


def test_tabs_overflow_and_data(page, tabs):
    host, _ = tabs("washi", 'options="總覽,最近活動,成員管理,帳單,通知設定,串接" value="總覽"')
    host.evaluate("e => { e.style.width = '240px'; }")
    page.wait_for_timeout(120)
    more = host.locator(".more")
    check("空間不足出現更多按鈕", lambda: more.is_visible())
    more.click()
    # 再點更多必須關閉（驗證 pointerdown 記住 wasOpen）
    more.click()
    check(
        "再點更多關閉", lambda: not host.locator(".pop").evaluate("e => e.matches(':popover-open')")
    )
    more.click()
    host.locator(".pop button").last.click()
    check(
        "選中隱藏分頁後留在外面",
        lambda: (
            host.locator("[aria-selected=true]").is_visible()
            and host.locator("[aria-selected=true]").inner_text() == "串接"
        ),
    )
    # 換資料含 XSS 與空資料
    host.evaluate(
        "e => { e.items = [['<b id=bad>甲</b>', 'home', 5, 'busy'], ['乙', '', '', 'off']]; }"
    )
    page.wait_for_timeout(80)
    check("XSS 跳脫", lambda: host.evaluate("e => !e.shadowRoot.querySelector('#bad')"))
    check("載入狀態生效", lambda: host.locator(".tb").nth(0).get_attribute("aria-busy") == "true")
    host.evaluate("e => { e.items = []; }")
    check("空資料不報錯", lambda: "目前沒有分頁" in host.locator(".empty").inner_text())
