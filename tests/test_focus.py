"""用鍵盤拿掉一筆之後，焦點留在元件裡，不掉回頁面最上層。"""

import pytest
from support import check
from test_rule_check import PARTS, groups

WORDS = "刪除|移除|拿掉|拿走|收掉|封存|撕下|清除|清掉|關閉|略過|忽略|全部已讀"
# 整則收掉後元件就不見了，焦點回到進來之前的地方，另外測
GONE = {"notice"}
DEEP = "let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;"
# 找下一顆還能按的，回傳它的名稱；nth 是第幾塊
PICK = (
    """([nth, words]) => {
  const find = root => { for (const x of root.querySelectorAll('*')) { if (x.localName === 'button' && !x.disabled && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !x.closest('[inert]') && new RegExp(words).test(x.getAttribute('aria-label') || x.textContent)) return x; const y = x.shadowRoot && find(x.shadowRoot); if (y) return y; } };
  const b = find(document.querySelectorAll('.spot')[nth].firstElementChild?.shadowRoot || document.createElement('i')); if (!b) return null; b.focus({ preventScroll: true }); """
    + DEEP
    + """ return a === b ? (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 30) : null; }"""
)
KEPT = (
    "nth => { "
    + DEEP
    + " const host = document.querySelectorAll('.spot')[nth].firstElementChild; let n = a; while (n && n !== host) n = n.assignedSlot || n.parentNode || n.host; return !!n && a !== host && a.checkVisibility(); }"
)


@pytest.fixture
def lay(open_page, site):
    def open_(rows):
        page = open_page(viewport={"width": 1000, "height": 900})
        files = dict.fromkeys(
            ["effects/core.js", "components/ui.js", *(f for r in rows for f in r[2])]
        )
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>.spot{width:420px;min-height:300px}</style>"
            + "".join(f"<div class=spot>{html}</div>" for _, html, _ in rows)
            + "".join(f'<script src="{f}"></script>' for f in files)
        )
        page.route("**/_f.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_f.html")
        page.wait_for_timeout(500)
        return page

    return open_


@pytest.mark.parametrize("rows", groups([r for r in PARTS if "components/" in r[2][0]], 24))
def test_focus_survives_removing(lay, rows):
    page = lay(rows)
    lost = []
    for nth, (who, *_) in enumerate(rows):
        if who in GONE:
            continue
        for _ in range(6):
            name = page.evaluate(PICK, [nth, WORDS])
            if not name:
                break
            page.keyboard.press("Enter")
            page.wait_for_timeout(420)
            if not page.evaluate(KEPT, nth):
                lost.append(f"{who}「{name}」")
            page.keyboard.press("Escape")
    check("焦點還在元件裡", not lost, lost)


@pytest.fixture
def one(lay):
    """one("swipe") 只放一個，回傳頁面與「目前焦點的名稱」。"""

    def open_(name, before=""):
        row = next(r for r in PARTS if r[0] == name)
        page = lay([[name, before + row[1], row[2]]])
        now = (
            "() => { "
            + DEEP
            + " return a === document.body ? '頁面' : (a.getAttribute('aria-label') || a.textContent).trim(); }"
        )
        return page, page.locator(f"curio-{name}"), lambda: page.evaluate(now)

    return open_


def test_swipe_moves_to_the_same_button_on_the_next_row(one):
    page, q, now = one("swipe")
    q.locator(".x").first.focus()
    page.keyboard.press("Enter")
    check("移到下一筆的封存", now() == "封存「監控通知」", now())
    page.keyboard.press("Enter")
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    check("沒有下一筆就移到復原", now() == "復原「阿明」", now())
    for _ in range(3):
        page.keyboard.press("Enter")
    check("都救回來，焦點在救回來的那一筆", lambda: q.locator("li").count() == 3 and "小安" in now(), now)  # fmt: skip


def test_swipe_last_row_goes_to_undo(one):
    page, q, now = one("swipe")
    q.locator(".x").last.focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    check("最後一筆封存後在復原", now() == "復原「阿明」", now())


def test_tearlist_and_masonry_hand_over_focus(one):
    page, q, now = one("tearlist")
    q.locator(".tear").first.focus()
    page.keyboard.press("Enter")
    check("撕下後移到下一張", lambda: now() == "撕下 調整滑桿磁吸手感", now)
    q.locator(".tear").last.focus()
    page.keyboard.press("Enter")
    check("沒有下一張就移到貼回", lambda: now().startswith("貼回"), now)
    page.keyboard.press("Enter")
    page.keyboard.press("Enter")
    check("全部貼回後在貼回的那張", lambda: now() == "撕下 整理設計風格色票", now)
    page, q, now = one("masonry")
    q.locator(".g button").first.focus()
    page.keyboard.press("Enter")
    check("移到下一張", now() == "拿走第 2 張", now())
    for _ in range(6):
        page.keyboard.press("Enter")
        page.wait_for_timeout(260)
    check("拿光了移到加一張", now() == "加一張", now())


@pytest.mark.parametrize(
    "name, press, want",
    [
        ("confirm", "[aria-label=刪除舊版首頁]", "保留"),
        ("tour", ".go", "下一個"),
        ("callout", ".x", "已關閉，點此重新顯示提示"),
        ("autonomy", ".s button:nth-of-type(3)", None),
    ],
)
def test_focus_reaches_what_just_opened(one, name, press, want):
    """露出來的東西還在滑，焦點就要到了；按 Esc 或返回再回到原本的按鈕。"""
    page, q, now = one(name)
    q.locator(press).focus()
    page.keyboard.press("Enter")
    if want:
        check("焦點在新出現的按鈕", now() == want, now())
    else:
        check("焦點在新出現的按鈕", q.evaluate("e => e.root.activeElement?.matches('.yes')"), now())
    if name in ("confirm", "tour"):
        page.keyboard.press("Escape")
        check("回到原本的按鈕", q.locator(press).evaluate("(b) => b.getRootNode().activeElement === b"), now())  # fmt: skip


def test_feedback_opens_again_on_the_first_reason(one):
    page, q, _ = one("feedback")
    q.locator(".n").click()
    q.locator(".send").focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(450)
    page.keyboard.press("Enter")
    check("焦點在第一個原因", q.evaluate("e => e.root.activeElement?.type === 'checkbox'"))


def test_closing_a_notice_returns_focus(one):
    page, q, now = one("notice", "<button>儲存</button>")
    page.locator(".spot > button").focus()
    q.locator(".cls").focus()
    page.keyboard.press("Enter")
    check("回到進來之前的按鈕", lambda: now() == "儲存", now)
