"""側欄的分組與子項目：對齊、收合後看得出目前頁在哪、鍵盤、重新整理後記得。"""

import pytest

ITEMS = """[['總覽', 'grid'], { group: '營運', items: [['訂單', 'cart', 128, [['待出貨', 7], ['退貨', 12], '已完成']], ['訊息', 'chat', 3]] },
  { group: '管理', open: false, items: [['成員', 'user'], ['設定', 'settings', 0, ['外觀', '通知']]] }]"""


@pytest.fixture
def side(page, site):
    def open_(attrs="", width=900, items=ITEMS):
        page.set_viewport_size({"width": width, "height": 700})
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><script src=effects/core.js></script>"
            f"<script src=components/ui.js></script><script src=components/sidebar.js></script><curio-sidebar {attrs}></curio-sidebar>"
            f"<script>{{ const e = document.querySelector('curio-sidebar'), L = {items}; if (L) {{ e.items = L; e.redraw(); }} }}</script>"
        )
        page.route(
            "**/_side.html", lambda r: r.fulfill(body=body, content_type="text/html"), times=9
        )
        page.goto(f"{site}/_side.html")
        q = page.locator("curio-sidebar")
        q.locator(".n").wait_for()
        page.wait_for_timeout(400)
        return q

    return open_


def lefts(q, css):
    return q.locator(css).evaluate_all(
        "L => L.filter(e => e.checkVisibility({ opacityProperty: true })).map(e => e.getBoundingClientRect().left)"
    )


@pytest.mark.parametrize("attrs", ["", "flat"])
def test_icons_and_words_line_up(side, attrs):
    q = side(attrs)
    q.locator("[data-fold='g:管理']").click()
    # 剛展開的列還在淡入，等它完全出現
    q.locator("[data-s=通知]").evaluate(
        "e => Promise.all(e.getRootNode().getAnimations().map(a => a.finished))"
    )
    icons = lefts(q, ".n button:not(.tw,.gh) > svg")
    words = lefts(q, ".n button > span")
    assert len(icons) == 6 and max(icons) - min(icons) == 0
    assert len(words) == 13 and max(words) - min(words) == 0, words


def test_counts_share_a_right_edge(side):
    q = side()
    right = q.locator(".n em:visible").evaluate_all(
        "L => L.map(e => e.getBoundingClientRect().right)"
    )
    assert len(right) == 4 and max(right) - min(right) == 0
    assert (
        q.locator(".n em:visible")
        .first.evaluate("e => getComputedStyle(e).fontVariantNumeric")
        .startswith("tabular-nums")
    )


def test_line_starts_under_the_icon(side):
    q = side()
    box = q.locator("[data-v=訂單] svg").bounding_box()
    line = q.locator("[data-s=待出貨]").evaluate(
        "e => e.getBoundingClientRect().left + parseFloat(getComputedStyle(e, '::after').left)"
    )
    assert line == pytest.approx(box["x"] + box["width"] / 2, abs=0.5)


def test_closed_group_tells_where_you_are(side):
    q = side("value=訂單 sub=退貨")
    head = q.locator("[data-fold='g:營運']")
    assert head.locator("small").inner_text() == ""
    head.click()
    assert not q.locator("[data-v=訂單]").is_visible()
    assert head.locator("small").inner_text() == "退貨"
    assert head.get_attribute("aria-label") == "營運，目前在退貨，131 則未讀"
    assert q.locator("[data-fold='g:管理'] small").inner_text() == ""
    # 只收上一層時，換成上一層亮著
    head.click()
    assert q.locator("[data-s=退貨]").get_attribute("aria-current") == "page"
    q.locator("[data-fold='i:訂單']").click()
    assert q.locator("[data-v=訂單]").get_attribute("aria-current") == "page"
    assert q.locator("[aria-current]").count() == 1


def test_keyboard_and_memory(side):
    q = side()
    page = q.page
    page.evaluate(
        "window.got = []; document.querySelector('curio-sidebar').addEventListener('change', e => got.push(e.detail))"
    )
    q.locator("[data-fold='g:管理']").focus()
    page.keyboard.press("ArrowRight")
    assert q.locator("[data-v=成員]").is_visible()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowLeft")
    assert not q.locator("[data-s=外觀]").is_visible()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    assert page.evaluate("got") == [{"value": "設定", "sub": "外觀"}]
    q.locator("[data-fold='i:訂單']").focus()
    page.keyboard.press("Space")
    assert not q.locator("[data-s=退貨]").is_visible()
    page.reload()
    q.locator(".n").wait_for()
    assert q.locator("[data-v=成員]").is_visible()
    assert not q.locator("[data-s=退貨]").is_visible()


def test_collapsed_uses_the_floating_list(side):
    q = side("collapsed")
    assert not q.locator(".sub").first.is_visible()
    q.locator("[data-v=訂單]").hover()
    q.locator(".fl [data-s=退貨]").click()
    assert (q.get_attribute("value"), q.get_attribute("sub")) == ("訂單", "退貨")
    q.locator(".tg").click()
    assert q.locator(".sub [data-s=退貨]").get_attribute("aria-current") == "page"


def test_bottom_bar_keeps_every_item(side):
    """手機底部那一排沒有組名，收起來的那一組也要點得到。"""
    q = side("flat", width=360)
    assert q.locator("[data-v]").evaluate_all("L => L.every(e => e.checkVisibility())")
    assert not q.locator(".gh, .sub, .tw").evaluate_all("L => L.some(e => e.checkVisibility())")
    q.locator("[data-v=訂單]").click()
    q.locator(".fl [data-s=退貨]").click()
    assert q.get_attribute("sub") == "退貨"


def test_old_items_look_the_same(side):
    q = side(items="[['首頁', 'home'], ['訂單', 'cart', 3, ['退貨', '出貨']]]")
    assert q.locator(".gh, .tw, .sub").count() == 0
    assert q.locator(".n").bounding_box()["width"] == 196
    q.locator("[data-v=訂單]").hover()
    q.locator(".fl button >> nth=0").click()
    assert q.locator(".p small").inner_text() == "退貨"


@pytest.mark.parametrize(("attrs", "width"), [("", 900), ("collapsed", 900), ("flat", 360)])
def test_big_counts_stay_on_one_line(side, attrs, width):
    q = side(attrs, width)
    q.locator("[data-fold='g:營運']").evaluate("e => e.click()")
    q.locator("[data-v=訂單]").evaluate("e => e.click()")
    tall = q.locator(".n em:visible, .fl.on em").evaluate_all("L => L.map(e => e.offsetHeight)")
    assert tall and max(tall) <= 22, tall
