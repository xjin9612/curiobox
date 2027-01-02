"""動效與版面配方：每一份的範例都跑得起來，不會撐寬頁面；新的幾份再試它說的行為。"""

import re

import pytest
from conftest import ROOT
from support import check

HOME = ROOT / "motion/recipes"
NAMES = sorted(str(p.relative_to(HOME).with_suffix("")) for p in HOME.rglob("*.md"))


def sample(name):
    text = (HOME / f"{name}.md").read_text(encoding="utf-8")
    return re.search(r"```html\n(.*?)\n```", text, re.S).group(1)


@pytest.fixture
def show(open_page, site):
    def run(name, **options):
        page = open_page(**{"viewport": {"width": 1000, "height": 700}, **options})
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{{margin:16px;background:#0c0d10}}</style>{sample(name)}"
        page.route("**/_recipe.html", lambda r: r.fulfill(content_type="text/html", body=body))
        page.goto(f"{site}/_recipe.html")
        return page

    return run


def test_index_lists_every_recipe():
    rows = [
        r.split("|")[0] for r in (ROOT / "motion/index.txt").read_text("utf-8").strip().split("\n")
    ]
    check("目錄和檔案一致", sorted(rows) == NAMES, set(rows) ^ set(NAMES))


@pytest.mark.parametrize("name", NAMES)
def test_sample_runs(show, name):
    page = show(name, viewport={"width": 360, "height": 700})
    page.wait_for_timeout(200)
    wide = page.evaluate("document.documentElement.scrollWidth")
    check("不撐寬頁面", wide <= 360, wide)


def test_turn_back_from_the_middle(show):
    page = show("interaction/turn-back")
    page.evaluate("document.getAnimations().forEach(a => a.cancel())")
    tall = "document.querySelector('.turn-clip').offsetHeight"
    page.locator(".turn-key").click()
    page.wait_for_timeout(110)
    page.evaluate(
        "Promise.all(document.getAnimations().map(a => { a.pause(); return a.ready; })).then(() => {})"
    )
    middle = page.evaluate(tall)
    full = page.evaluate("document.querySelector('.turn-clip').scrollHeight")
    check("還沒開完", 0 < middle < full, (middle, full))
    after = page.evaluate(
        f"() => {{ document.querySelector('.turn-key').click(); return {tall}; }}"
    )
    check("從原來的地方往回", abs(after - middle) <= 2, (middle, after))
    check("收到底", lambda: page.evaluate(tall) == 0)
    check("收起來走不進去", page.evaluate("document.querySelector('.turn-clip').inert"))


def test_glint_goes_out(show):
    page = show("interaction/edge-glint")
    seen = "[...document.querySelectorAll('.glint rect')].map(r => +getComputedStyle(r).opacity)"
    check("靜止時沒有光", page.evaluate(seen) == [0, 0])
    page.locator(".glint-go").click()
    page.wait_for_timeout(300)
    check("走的時候亮", min(page.evaluate(seen)) > 0.3)
    page.wait_for_function("document.getAnimations().length === 0")
    check("走完就熄", page.evaluate(seen) == [0, 0])
    check("結果有文字", page.locator(".glint-say").inner_text() == "草稿存好了")


def test_one_card_walks_through(show):
    page = show("interaction/one-card")
    page.get_by_text("14:00").click()
    page.keyboard.press("Enter")
    check("第二步記得選了哪一場", lambda: "14:00" in page.locator("h3:visible").inner_text())
    check("焦點在新的標題", page.evaluate("document.activeElement.localName") == "h3")
    page.get_by_text("確認預約").click()
    check("第三步是票", lambda: "14:00 見" in page.locator("h3:visible").inner_text())
    page.get_by_text("改時間").click()
    check("回到第一步，選擇還在", lambda: page.locator("[value='14:00']").is_checked())


@pytest.mark.parametrize("width", [360, 1000])
def test_honeycomb_does_not_overlap(show, width):
    page = show("layout/honeycomb", viewport={"width": width, "height": 700})
    # 六角形的中心距離至少一格寬，才不會疊到
    near, wide = page.evaluate(
        """() => { const R = [...document.querySelectorAll('.comb li')].map(e => e.getBoundingClientRect()), P = R.map(r => [r.left + r.width / 2, r.top + r.height / 2]);
          let n = 1e9; P.forEach((a, i) => P.forEach((b, j) => { if (i < j) n = Math.min(n, Math.hypot(a[0] - b[0], a[1] - b[1])); })); return [n, R[0].width]; }"""
    )
    check("沒有兩格疊在一起", near > wide * 0.985, (near, wide))
