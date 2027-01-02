"""整頁範例：真的當成一個頁面來用，檢查版面、換資料與無障礙。"""

import pytest
from conftest import ROOT
from support import check

AXE = """axe.run(document, {resultTypes: ['violations'], rules: {region: {enabled: false}}}).then(r =>
  r.violations.map(v => [v.id, v.nodes.slice(0, 6).map(n => JSON.stringify(n.target) + ' ' + (n.any[0]?.message || '').slice(0, 120))]))"""
# 卡片裡的內容不能超出卡片，也不能橫向溢出
SPILL = """() => { const out = []; const board = document.querySelector('curio-dash');
  for (const k of board.shadowRoot.querySelectorAll('.k')) { const r = k.getBoundingClientRect(), slot = k.querySelector('slot'), e = slot?.assignedElements()[0]; if (!e) continue;
    for (const n of e.shadowRoot.querySelectorAll('*')) { if (n.closest('defs,style,.sr,.w') || n.closest('[hidden]') || !n.checkVisibility({visibilityProperty: true})) continue; const b = n.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (b.bottom > r.bottom + 1 || b.right > r.right + 1.5 || b.left < r.left - 1.5) { out.push([slot.name, n.tagName + '.' + (n.getAttribute('class') || ''), Math.round(b.bottom - r.bottom), Math.round(b.right - r.right)]); break; } } } return out; }"""


@pytest.fixture
def shop(open_page, site):
    def open_(width=1440, height=1000):
        page = open_page(viewport={"width": width, "height": height})
        page.goto(f"{site}/examples/dashboard.html")
        page.wait_for_timeout(1500)
        return page

    return open_


@pytest.mark.parametrize("width", [1440, 1100, 820, 390, 320])
def test_layout(shop, width):
    page = shop(width)
    check("不橫向捲動", not page.evaluate("document.documentElement.scrollWidth > innerWidth"))
    check("內容都在卡片裡", page.evaluate(SPILL) == [], lambda: page.evaluate(SPILL))


@pytest.mark.parametrize("width", [1440, 390])
def test_accessible(shop, width):
    page = shop(width)
    page.add_script_tag(path=ROOT / "node_modules/axe-core/axe.min.js")
    assert page.evaluate(AXE) == []


def test_range_changes_every_card(shop):
    page = shop()
    text = """() => Object.fromEntries([...document.querySelectorAll('curio-dash > *')].map(e => [e.slot, e.shadowRoot.textContent.replace(/\\s+/g, ' ')]))"""
    before = page.evaluate(text)
    page.locator("#range .tb").nth(2).click()
    page.wait_for_timeout(1200)
    after = page.evaluate(text)
    same = [k for k in before if before[k] == after[k] and k != "recent"]
    # 庫存天數四捨五入後可能剛好一樣，換到另一段期間要不同
    page.locator("#range .tb").nth(0).click()
    page.wait_for_timeout(1200)
    third = page.evaluate(text)
    same = [k for k in same if after[k] == third[k]]
    page.locator("#range .tb").nth(2).click()
    page.wait_for_timeout(1200)
    check("每張卡都換了", not same, same)
    check("期間跟著換", "共 90 天" in page.inner_text("#when"))
    check("沒有算出 NaN", "NaN" not in str(after) and "Infinity" not in str(after))


TOTALS = """() => { const v = n => +at(n).getAttribute('value'), add = (L, k = 1) => L.reduce((t, x) => t + x[k], 0), g = n => at(n).data;
  return { revenue: v('revenue') === add(g('source')) && v('revenue') === g('trend')[0][2].reduce((a, b) => a + b, 0), orders: v('orders') === add(g('goods')) && v('orders') === g('path').at(-1)[1],
    basket: v('basket') === Math.round(v('revenue') / v('orders')), parts: [...g('source'), ...g('goods')].every(x => x[1] >= 0) }; }"""


def test_parts_add_up_for_any_range(shop):
    """換哪一段日期，各列加起來都等於總計；比率用總數相除。"""
    page = shop()
    for days in (1, 2, 7, 30, 90, 200, 365):
        page.evaluate("n => last(n)", days)
        got = page.evaluate(TOTALS)
        check(f"{days} 天", all(got.values()), got)
    check(
        "寫出範圍", "共 365 天" in page.inner_text("#when") and "退貨" in page.inner_text("#when")
    )


def test_nothing_to_divide_by_says_no_data(shop):
    page = shop()
    page.evaluate("log.forEach(r => { r.orders = r.revenue = r.back = 0; }); last(7)")
    text = page.evaluate(
        "() => [...document.querySelectorAll('curio-dash > *')].map(e => [e.slot, e.shadowRoot.textContent])"
    )
    check("沒有 NaN", not any(w in t for _, t in text for w in ("NaN", "Infinity")), text)
    for name in ("basket", "returns"):
        shown = page.locator(f"[slot={name}] .v").inner_text()
        check(f"{name} 寫沒有資料", shown.strip() == "沒有資料", shown)
        check(f"{name} 不比上一期", page.locator(f"[slot={name}] .c").is_hidden())


def test_arrange_and_export(shop):
    page = shop()
    page.locator("#arrange button").click()
    grip = page.locator("curio-dash .mv").first
    check("出現把手", lambda: grip.is_visible())
    page.evaluate(
        "document.querySelector('curio-dash').addEventListener('change', e => { window.moved = e.detail.items; })"
    )
    grip.focus()
    page.keyboard.press("ArrowRight")
    check("方向鍵可以移", lambda: page.evaluate("window.moved?.length") == 10)
    with page.expect_download() as d:
        page.locator("#export button").click()
    rows = d.value.path().read_text(encoding="utf-8-sig").splitlines()
    check("匯出目前這段", rows[0].startswith("日期,營收") and len(rows) == 31, len(rows))


def test_custom_dates(shop):
    page = shop()
    page.locator("#pick button").click()
    own = page.locator("#own")
    check("打開日期", lambda: own.is_visible())
    page.locator("#own input").fill("昨天")
    check("換成那一天", lambda: "共 1 天" in page.inner_text("#when"))
    check("一天也畫得出來", lambda: page.locator("[slot=trend] .one").count() >= 1)


def test_listed_in_gallery(page, site):
    page.goto(f"{site}/#examples")
    frame = page.frame_locator("#examples iframe[title=營運儀表板]")
    check("預覽載入", lambda: frame.locator("h1").inner_text() == "晴日選物")
    page.click("#examples [data-go=series]")
    check("可以打開用到的元件", lambda: page.locator("#dlg").evaluate("d => d.open"))


def test_drag_a_card_with_the_mouse(shop):
    page = shop()
    page.locator("#arrange button").click()
    page.evaluate(
        "document.querySelector('curio-dash').addEventListener('change', e => { window.moved = e.detail.items; })"
    )
    r = page.locator("curio-dash .mv").first.bounding_box()
    x, y = r["x"] + 22, r["y"] + 22
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 330, y + 8, steps=10)
    check("先標出落點", lambda: page.locator("curio-dash .d.on").count() == 1)
    page.mouse.up()
    check("兩張卡交換位置", lambda: page.evaluate("moved?.find(i => i.id === 'orders').x") == 0)
    check(
        "把手讀得出是哪一張",
        "營收" in page.locator("curio-dash .mv").first.get_attribute("aria-label"),
    )


# 看得到、但畫面上不到 12px 的文字（SVG 裡的要算上縮放），以及能點卻不到 44px 高的東西；用 ::after 撐大的也算
SMALL = """() => { const out = [];
  document.querySelectorAll('curio-dash > *').forEach(h => h.shadowRoot.querySelectorAll('*').forEach(e => {
    if (!e.checkVisibility() || e.closest('style,.sr')) return; const s = getComputedStyle(e), who = h.localName + ' ' + (e.getAttribute('class') || e.localName);
    const m = e.closest('svg') && e.getScreenCTM?.(), px = parseFloat(s.fontSize) * (m ? Math.hypot(m.b, m.d) : 1);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && px < 11.95) out.push(`${who} 字 ${px.toFixed(1)}`);
    if (e.matches('button,label') && !e.closest('svg')) { const a = getComputedStyle(e, '::after'), more = a.position === 'absolute' && a.content !== 'none' ? -2 * parseFloat(a.top) : 0, tall = e.getBoundingClientRect().height + more; if (tall < 43.5) out.push(`${who} 高 ${tall}`); } }));
  return [...new Set(out)]; }"""


@pytest.mark.parametrize("width", [320, 360, 820, 1001, 1124, 1280, 1440])
def test_easy_to_read_and_tap(shop, width):
    page = shop(width)
    page.wait_for_timeout(900)
    small = page.evaluate(SMALL)
    check("字不小於 12px，能點的有 44px", not small, small)
    if width == 360:
        a, b = (page.locator(f"curio-kpi[slot={n}]").bounding_box() for n in ("revenue", "orders"))
        check("手機上指標卡兩張並排", a["y"] == b["y"] and b["x"] > a["x"])
        ring = page.locator("curio-share[slot=source] .ring-wrap").evaluate(
            "e => { const w = e.getBoundingClientRect(), t = e.querySelector('.ring-box').getBoundingClientRect(), l = e.querySelector('.legend').getBoundingClientRect(); return [t.top - w.top, w.bottom - l.bottom]; }"
        )
        check("圓環卡片上下不留大片空白", max(ring) < 40, ring)
    if width <= 360:
        gap = page.evaluate(
            "() => { const e = document.querySelector('curio-funnel'), k = e.assignedSlot.closest('.k').getBoundingClientRect(); return k.bottom - [...e.shadowRoot.querySelectorAll('.vrow')].at(-1).getBoundingClientRect().bottom; }"
        )
        check("漏斗卡片底部留白跟其他卡片一致", 10 < gap < 24, gap)


def test_order_opens_in_a_side_panel(page, site):
    """點一筆訂單，右側開面板；關掉後回到同一列，捲動位置不變。"""
    page.goto(f"{site}/examples/dashboard.html")
    table = page.locator("curio-datatable")
    table.scroll_into_view_if_needed()
    row = table.locator("tbody .go").nth(5)
    row.scroll_into_view_if_needed()
    name, y = row.inner_text(), page.evaluate("scrollY")
    top = table.locator(".w").evaluate("e => e.scrollTop")
    row.click()
    sheet = page.locator("#order")
    check("面板寫的是那一筆", lambda: name in sheet.locator("h3").inner_text())
    check("其他欄位都在", lambda: sheet.locator("dt").all_inner_texts() == ["商品", "狀態", "金額"])
    check("那一列標起來", table.locator("tr.now").count() == 1)
    page.wait_for_timeout(500)
    page.keyboard.press("Escape")
    check("焦點回到同一列", lambda: row.evaluate("e => e.getRootNode().activeElement === e"))
    check("頁面沒有捲動", page.evaluate("scrollY") == y)
    check("表格沒有捲動", table.locator(".w").evaluate("e => e.scrollTop") == top)
    check("標記拿掉", table.locator("tr.now").count() == 0)


@pytest.mark.parametrize("width", [1200, 390])
def test_today_keeps_three_views_in_step(open_page, site, width):
    """點空檔、排一件、換日期，今日清單、日期列與月曆要一起換。"""
    page = open_page(viewport={"width": width, "height": 900}, timezone_id="Asia/Taipei")
    page.clock.install()
    page.clock.set_fixed_time("2027-01-05T10:20:00+08:00")
    page.goto(f"{site}/examples/today.html")
    page.clock.run_for(500)
    ring = lambda: page.locator("curio-weekstrip [aria-pressed=true]").get_attribute("aria-label")  # noqa: E731  # fmt: skip
    check("一打開就有正在做的", page.locator("curio-daylist .on").count() == 1)
    check("日期列算得出完成幾件", ring().endswith("完成 2／5 件"), ring())
    page.locator("curio-daylist .g .add").first.click()
    check("焦點在第一格", page.locator("#what").evaluate("e => e === document.activeElement"))
    page.keyboard.press("Enter")
    check("沒寫名稱不會送出", page.locator("#oops").inner_text() == "還沒寫要做什麼")
    page.keyboard.type("買花")
    check("排進去的樣子先看得到", "10:55–11:25" in page.locator("curio-duration .me").inner_text())
    page.keyboard.press("Enter")
    page.clock.run_for(500)
    check("排進清單", page.locator("curio-daylist .t", has_text="買花").count() == 1)
    check("日期列多一件", ring().endswith("完成 2／6 件"), ring())
    page.locator("curio-daylist li.on .ck").click()
    page.clock.run_for(500)
    check("勾掉一件，圈跟著走", ring().endswith("完成 3／6 件"), ring())
    page.locator("curio-calendar [data-t]").nth(10).click()
    page.clock.run_for(900)
    check("月曆換日期", page.locator("h1").inner_text() == "1 月 11 日" and "1 月 11 日" in ring(), ring())  # fmt: skip
    check("清單也換了", page.locator("curio-daylist .h b").inner_text() == "1 月 11 日 星期一")
    page.locator("curio-weekstrip .td").click()
    page.clock.run_for(900)
    check("回到今天，剛剛的還在", page.locator("h1").inner_text() == "今天" and ring().endswith("完成 3／6 件"), ring())  # fmt: skip


def test_today_across_midnight(open_page, site):
    """跨午夜的行程兩天都算；放著過午夜，標題、日期列、清單、月曆一起換到新的一天。"""
    page = open_page(viewport={"width": 1200, "height": 900}, timezone_id="Asia/Taipei")
    page.clock.install()
    page.clock.set_fixed_time("2027-01-05T10:00:00+08:00")
    page.goto(f"{site}/examples/today.html")
    page.clock.run_for(500)
    ring = lambda d: page.locator(f"curio-weekstrip [data-d='{d}']").first.get_attribute("aria-label")  # noqa: E731  # fmt: skip
    was = ring("2027-01-06")
    page.locator("#more").click()
    page.keyboard.type("值班")
    page.locator("curio-duration input").fill("12h")
    # 按著不放：後面幾次自動重複也不能再打開
    for _ in range(3):
        page.keyboard.down("Enter")
        page.clock.run_for(50)
    page.keyboard.up("Enter")
    page.clock.run_for(500)
    check("在時長按 Enter 存完就關上", page.locator("#new[open]").count() == 0)
    now = ring("2027-01-06")
    more = [int(x.rsplit("／", 1)[1].split()[0]) for x in (was, now)]
    check("隔天也多一件", more[1] == more[0] + 1, (was, now))
    page.locator("curio-weekstrip [data-d='2027-01-06']").first.click()
    page.clock.run_for(500)
    check("清單和日期列件數一樣", page.locator("curio-daylist .h small").inner_text() == f"完成 0／{more[1]} 件")  # fmt: skip
    busy = page.locator("curio-calendar [data-t]").nth(5).get_attribute("aria-label")
    check("月曆也一樣", f"{more[1]} 件" in busy, busy)
    page.locator("curio-weekstrip [data-d='2027-01-05']").first.click()
    page.clock.set_fixed_time("2027-01-06T00:00:10+08:00")
    page.clock.run_for(3_700_000)
    check("標題還是今天", page.locator("h1").inner_text() == "今天")
    check("清單換到新的一天", page.locator("curio-daylist .h b").inner_text() == "1 月 6 日 星期三")
    check("日期列選到新的一天", "1 月 6 日" in page.locator("curio-weekstrip [aria-pressed=true]").get_attribute("aria-label"))  # fmt: skip
    check("月曆的今天也換了", page.locator("curio-calendar .t").inner_text().startswith("6"))
