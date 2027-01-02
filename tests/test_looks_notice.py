"""提示通知款式測試：語意角色、倒數與暫停、橫滑關閉、按鈕觸控區與事件細節一致性。"""

import pytest
from support import LOOKS, check

NOTICES = pytest.mark.parametrize("look", LOOKS["notice"])
NT_STATE = """e => ['.k', '.ic', '.act', '.cls', '.deco', '.bar', '.bf'].map(q => {
  const n = e.shadowRoot.querySelector(q);
  if (!n) return '';
  const s = getComputedStyle(n);
  return [s.transform, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderColor, s.color].join();
}).join('|')"""


@pytest.fixture
def notice(dress):
    def open_(
        look,
        attrs='kind="info" heading="已同步 12 筆" action="復原" seconds="8" remain="5" paused closable',
        inner="所有檔案已寫入雲端。",
    ):
        host = dress("notice", look, f"<curio-notice {attrs}>{inner}</curio-notice>")
        host.evaluate(
            "e => { window.events = []; e.addEventListener('action', v => events.push(['action', v.detail.kind])); e.addEventListener('close', v => events.push(['close', v.detail.reason])); }"
        )
        return host, host.locator(".k"), host.locator(".act"), host.locator(".cls")

    return open_


@NOTICES
def test_notice_feedback_and_kinds(page, notice, look):
    host, _k, act, cls = notice(look)
    host.evaluate(
        "e => Promise.all(e.shadowRoot.getAnimations().map(a => a.finished)).then(() => {})"
    )
    ra, rc = act.bounding_box(), cls.bounding_box()
    check("動作鈕觸控區", ra["height"] >= 44 and ra["width"] >= 44, ra)
    check("關閉鈕觸控區", rc["height"] >= 44 and rc["width"] >= 44, rc)
    rest = host.evaluate(NT_STATE)
    page.mouse.move(ra["x"] + ra["width"] / 2, ra["y"] + ra["height"] / 2)
    check("滑過有變化", lambda: host.evaluate(NT_STATE) != rest)
    page.wait_for_timeout(250)
    hover = host.evaluate(NT_STATE)
    page.mouse.down()
    check("按下有變化", lambda: host.evaluate(NT_STATE) != hover)
    page.mouse.up()
    check(
        "送出動作並收起",
        lambda: host.evaluate("() => events") == [["action", "info"], ["close", "action"]],
    )
    check("收起後不佔位置", lambda: not host.is_visible())
    host.evaluate("e => e.show()")
    check("可以再打開", lambda: act.is_visible())
    act.focus()
    page.keyboard.press("Shift")
    check("看得到焦點框", act.evaluate("e => getComputedStyle(e).outlineStyle") == "solid")
    seen = {host.evaluate(NT_STATE)}
    for kind in ("ok", "warn", "danger"):
        host.evaluate(f"e => e.setAttribute('kind', '{kind}')")
        seen.add(host.evaluate(NT_STATE))
    check("四種語意有區別", len(seen) >= 3)


def test_notice_roles_and_countdown_pause(page, notice):
    host, k, act, _ = notice(
        "celestial", 'kind="info" heading="倒數測試" seconds="4" action="查看"'
    )
    at = "e => +getComputedStyle(e.shadowRoot.querySelector('.k')).getPropertyValue('--at')"
    check("一般為 status", k.get_attribute("role") == "status")
    page.wait_for_timeout(220)
    v1 = host.evaluate(at)
    check("倒數進行中", 0 < v1 < 1, v1)
    # 滑入暫停
    r = k.bounding_box()
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    page.wait_for_timeout(120)
    v_hold = host.evaluate(at)
    page.wait_for_timeout(280)
    check("滑入時暫停", abs(host.evaluate(at) - v_hold) < 0.02)
    # 焦點進入也暫停
    page.mouse.move(2, 2)
    act.focus()
    v_foc = host.evaluate(at)
    page.wait_for_timeout(280)
    check("聚焦時暫停", abs(host.evaluate(at) - v_foc) < 0.02)
    # 切換 danger 改 role="alert"
    host.evaluate("e => e.setAttribute('kind', 'danger')")
    check("危險為 alert", k.get_attribute("role") == "alert")
    # 失焦後繼續倒數至 timeout
    page.evaluate("document.activeElement.blur()")
    act.evaluate("e => e.blur()")
    check(
        "倒數結束關閉",
        lambda: host.evaluate("() => events") == [["close", "timeout"]],
        timeout=10,
    )


def test_notice_swipe_and_methods(page, notice):
    host, k, _, cls = notice("industrial", 'kind="info" heading="滑動測試" closable')
    r = k.bounding_box()
    y = r["y"] + r["height"] / 2
    # 沒滑夠彈回
    page.mouse.move(r["x"] + 60, y)
    page.mouse.down()
    page.mouse.move(r["x"] + 95, y, steps=4)
    page.mouse.up()
    page.wait_for_timeout(250)
    check("沒滑夠會彈回", host.evaluate("e => !e.hasAttribute('closed')"))
    # 滑過門檻關閉
    page.mouse.move(r["x"] + 40, y)
    page.mouse.down()
    page.mouse.move(r["x"] + 230, y, steps=6)
    page.mouse.up()
    check("滑走關閉事件", lambda: host.evaluate("() => events") == [["close", "swipe"]])
    # show() 重新打開，關閉鈕送 button
    host.evaluate("e => e.show()")
    check("show() 復原", lambda: host.evaluate("e => !e.hasAttribute('closed')"))
    cls.click()
    check(
        "關閉鈕事件",
        lambda: host.evaluate("() => events") == [["close", "swipe"], ["close", "button"]],
    )


def test_notice_reduced_motion_and_busy(open_page, site):
    page = open_page(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    files = ("effects/core.js", "components/ui.js", "components/notice.js", "looks/notice/swiss.js")
    body = (
        "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
        + "".join(f'<script src="{f}"></script>' for f in files)
        + '<curio-notice look="swiss" heading="忙線中" action="重試" closable busy></curio-notice>'
    )
    page.route("**/_nt_rm.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_nt_rm.html")
    host = page.locator("curio-notice")
    host.evaluate(
        "e => { window.ev = []; e.addEventListener('close', v => ev.push(v.detail.reason)); e.addEventListener('action', () => ev.push('act')); }"
    )
    check("busy 時動作鈕停用", host.locator(".act").is_disabled())
    host.locator(".cls").click()
    check("減少動態 detail 一致", lambda: host.evaluate("() => ev") == ["button"])


def test_notice_leaves_smoothly(page, notice):
    """關閉時先滑出再收高度，下面的內容不能瞬間跳上來。"""
    host, _, _, cls = notice("porcelain", 'heading="備份完成" closable')
    page.wait_for_timeout(400)
    host.evaluate(
        "e => { window.H = []; const f = () => { H.push(e.offsetHeight); if (!e.hasAttribute('closed')) requestAnimationFrame(f); }; f(); }"
    )
    cls.click()
    check("收起", lambda: host.evaluate("e => e.hasAttribute('closed')"))
    steps = host.evaluate("() => new Set(H).size")
    check("高度是漸漸收掉的", steps >= 4, steps)
    host.evaluate("e => { e.show(); e.close(); e.show(); }")
    leaving = "e => e.shadowRoot.querySelector('.k').getAnimations().filter(a => !(a instanceof CSSAnimation)).length"
    check("離場動作停掉", host.evaluate(leaving) == 0)
    page.wait_for_timeout(500)
    check("收到一半再打開會留著", host.is_visible() and host.evaluate("e => e.offsetHeight") > 40)
