"""卡片款式測試：外觀回饋、覆蓋連結無巢狀互動、選取切換、骨架屏不跳動。"""

import pytest
from support import LOOKS, check

CARDS = pytest.mark.parametrize("look", LOOKS["card"])
CARD_STATE = """e => ['.k', '.hd', '.deco', '.sel'].map(q => {
  const n = e.shadowRoot.querySelector(q);
  if (!n) return '';
  const s = getComputedStyle(n);
  return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderColor, s.clipPath, s.opacity].join();
}).join('|')"""


@pytest.fixture
def card(dress):
    def open_(
        look,
        attrs='num="01" badge="精選" heading="秋季陶藝展" note="10 月 18 日" selectable',
        inner='展出十二位陶藝家的新作。<button slot="actions" type="button">查看</button>',
    ):
        host = dress("card", look, f"<curio-card {attrs}>{inner}</curio-card>")
        host.evaluate(
            "e => { window.log = []; e.addEventListener('change', v => log.push(v.detail.selected)); }"
        )
        return host, host.locator(".k"), host.locator(".hit")

    return open_


@CARDS
def test_card_feedback_and_states(page, card, look):
    host, k, hit = card(look)
    r = k.bounding_box()
    check("卡片夠大", r["height"] >= 44 and r["width"] >= 44, r)
    rest = host.evaluate(CARD_STATE)
    page.mouse.move(r["x"] + r["width"] * 0.5, r["y"] + 28)
    check("滑過有變化", lambda: host.evaluate(CARD_STATE) != rest)
    page.wait_for_timeout(280)
    hover = host.evaluate(CARD_STATE)
    page.mouse.down()
    check("按下有變化", lambda: host.evaluate(CARD_STATE) != hover)
    page.mouse.up()
    check("點選切換為選中", lambda: hit.get_attribute("aria-pressed") == "true")
    page.mouse.move(2, 2)
    page.wait_for_timeout(250)
    check("選中與平時有差別", host.evaluate(CARD_STATE) != rest)
    hit.focus()
    page.keyboard.press("Shift")
    check("看得到焦點框", k.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")


def test_card_href_and_slotted_actions(page, card):
    host, k, _hit = card(
        "swiss",
        'num="02" heading="作品集" href="#works"',
        '內文說明。<button slot="actions" type="button" id="act">收藏</button>',
    )
    check("連結沒有巢狀按鈕", host.locator("a button, button a").count() == 0)
    host.evaluate(
        "e => { window.hits = []; e.shadowRoot.querySelector('a.hit').addEventListener('click', ev => { ev.preventDefault(); hits.push('card'); }); e.querySelector('#act').addEventListener('click', () => hits.push('act')); }"
    )
    # 點卡片內文空白區會點到覆蓋整卡的連結
    r = k.bounding_box()
    page.mouse.click(r["x"] + r["width"] * 0.5, r["y"] + 18)
    check("整張卡片可點", lambda: host.evaluate("() => hits") == ["card"])
    # 點 slot 按鈕只觸發按鈕，不觸發整卡連結
    host.locator("#act").click()
    check("slot 按鈕獨立觸發", lambda: host.evaluate("() => hits") == ["card", "act"])
    check("按鈕觸控區", host.locator("#act").bounding_box()["height"] >= 44)


def test_card_busy_no_jump_and_disabled(card):
    host, k, hit = card("darkroom")
    h0 = k.bounding_box()["height"]
    w0 = k.bounding_box()["width"]
    host.evaluate("e => e.setAttribute('busy', '')")
    check("載入標示", lambda: k.get_attribute("aria-busy") == "true")
    check("骨架屏顯示", host.locator(".sk").is_visible())
    check("高度不跳動", abs(k.bounding_box()["height"] - h0) < 1)
    check("寬度不跳動", abs(k.bounding_box()["width"] - w0) < 1)
    host.evaluate("e => { e.removeAttribute('busy'); e.setAttribute('disabled', ''); }")
    check("停用不可按", hit.is_disabled())
    check("無圖狀態仍顯示", host.locator(".med").is_hidden() and k.is_visible())


def test_card_keeps_focus_on_external_update(card):
    host, _, hit = card("porcelain")
    hit.focus()
    host.evaluate("e => e.setAttribute('badge', '熱門')")
    check(
        "外部改屬性不丟焦點", host.evaluate("e => e.shadowRoot.activeElement?.className === 'hit'")
    )
    check("徽章更新", host.locator(".bd").inner_text() == "熱門")
