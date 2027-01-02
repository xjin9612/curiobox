"""冒煙測試：整頁捲過每個元件，檢查有沒有錯誤、橫向溢出與無障礙問題。"""

import pytest
from conftest import ROOT
from support import check

AXE = ROOT / "node_modules/axe-core/axe.min.js"
# 疊在填色上的第二份字，axe 看不到底下的填色；對比由 test_light.py 照畫面量。選色器的黑白字就是在示範合不合格
VIOLATIONS = """axe.run(document, {resultTypes: ['violations'], rules: {region: {enabled: false}}}).then(r =>
  r.violations.map(v => ({...v, nodes: v.nodes.filter(n => v.id !== 'color-contrast' || !String(n.target.flat().at(-1)).includes('aria-hidden="true"') && n.target.flat().at(-2) !== 'curio-color')})).filter(v => v.nodes.length).map(v => [v.id, v.nodes.slice(0, 8).map(n =>
    JSON.stringify(n.target) + ' ' + (n.any[0]?.message || n.all[0]?.message || n.none[0]?.message || '').slice(0, 130))]))"""
READY = "i => document.querySelector(`[data-id=${i}] .stage`).firstElementChild?.shadowRoot?.childElementCount > 0"
OVERFLOW = """i => {
  const s = document.querySelector(`[data-id=${i}] .stage`), a = s.getBoundingClientRect(), r = s.firstElementChild.getBoundingClientRect();
  return r.width > a.width + 1 || r.height > a.height + 1;
}"""
SIDEWAYS = "document.documentElement.scrollWidth > innerWidth"
SIZES = pytest.mark.parametrize("width", [1280, 390])


@pytest.fixture
def gallery(open_page, site):
    assert AXE.exists(), "先執行 npm ci 安裝 axe-core"

    def open_(width, path=""):
        page = open_page(viewport={"width": width, "height": 900})
        page.goto(f"{site}/{path}")
        return page

    return open_


@SIZES
def test_components(gallery, width):
    page, bad = gallery(width), []
    for name in page.evaluate("CATALOG.map(c => c.id)"):
        page.locator(f"[data-id={name}]").scroll_into_view_if_needed()
        page.wait_for_function(READY, arg=name, timeout=30000)
        if page.evaluate(OVERFLOW, name):
            bad.append(f"{name} 超出圖塊")
    if page.evaluate(SIDEWAYS):
        bad.append("頁面橫向溢出")
    page.add_script_tag(path=AXE)
    # 進場動畫結束後，對比度才是最終的值
    page.wait_for_timeout(3500)
    assert bad + page.evaluate(VIOLATIONS) == []


@SIZES
def test_styles(gallery, width):
    page = gallery(width, "#styles")
    page.wait_for_selector("#styles .sty")
    assert not page.evaluate(SIDEWAYS)
    page.add_script_tag(path=AXE)
    assert page.evaluate(VIOLATIONS) == []


@SIZES
def test_overview(gallery, width):
    page = gallery(width, "#components")
    page.wait_for_selector(".card .stage > *")
    page.wait_for_timeout(1500)
    page.add_script_tag(path=AXE)
    assert page.evaluate(VIOLATIONS) == []


GROUNDS = {
    "dark": ["#33222c", "#0d0f14", "#203040", "#24382c", "#3a3040"],
    "light": ["#f8e3a3", "#ffffff", "#f3d6da", "#cfe3d8", "#d5def0"],
}


@pytest.mark.parametrize("scheme", GROUNDS)
def test_callout_reads_on_any_ground(open_page, site, scheme):
    """元件牆的底色會輪替，五種語氣放在每一種底色上都要看得清楚。"""
    page = open_page(viewport={"width": 1300, "height": 1000})
    cells = "".join(
        f"<div style='background:{c};color-scheme:{scheme};padding:8px'><curio-callout tone={t} heading='標題' detail='更多'></curio-callout></div>"
        for c in GROUNDS[scheme]
        for t in ["info", "tip", "warn", "danger", "ok"]
    )
    body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><title>底色</title><main style='display:grid;grid-template-columns:repeat(5,1fr)'><h1 hidden>底色</h1>{cells}</main><script src=effects/core.js></script><script src=components/ui.js></script><script src=components/callout.js></script>"
    page.route("**/_ground.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_ground.html")
    page.wait_for_timeout(1200)
    page.add_script_tag(path=AXE)
    assert [v for v in page.evaluate(VIOLATIONS) if v[0] == "color-contrast"] == []


def test_page_rail(page, site):
    """頁面捲動條：可以拖、點哪裡到哪裡、內容短時收起來。"""
    page.goto(site)
    page.wait_for_function("document.querySelector('#rail i').offsetHeight > 0")
    check(
        "原生捲動條不佔寬度", page.evaluate("innerWidth === document.documentElement.clientWidth")
    )
    r = page.locator("#rail i").bounding_box()
    check("再長的頁面也抓得住", r["height"] >= 56, r)
    x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 300, steps=6)
    check("拖動會捲頁", lambda: page.evaluate("scrollY") > 2000)
    check("顯示捲到哪一格", lambda: len(page.locator("#rail b").inner_text()) > 1)
    now = page.locator("#rail i").bounding_box()
    check("拇指跟著手", abs(now["y"] + now["height"] / 2 - y - 300) < 6, now)
    page.mouse.up()
    check(
        "放手後提示收起", lambda: "drag" not in (page.locator("#rail").get_attribute("class") or "")
    )
    page.mouse.click(x, 880)
    check(
        "點最底下就到底",
        lambda: page.evaluate(
            "scrollY + innerHeight > document.documentElement.scrollHeight * .93"
        ),
    )
    page.set_viewport_size({"width": 1280, "height": 1300})
    page.fill("#q", "驗證碼")
    check("內容短時收起來", lambda: page.locator("#rail").is_hidden())
