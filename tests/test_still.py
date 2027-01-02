"""版面不亂跳：說明換成錯誤、頁面慢慢載入、打開對話框時，其他東西都不能移位。"""

import pytest
from conftest import files_of
from support import check
from test_data import blank as blank

TYPE = """async e => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), H = new Set(), sum = () => H.add(Math.round(e.offsetHeight));
  await wait(200); sum(); e.reportValidity?.(); await wait(300); sum();
  for (const i of [...e.root.querySelectorAll('input,textarea')].filter(i => i.matches(':not([type=checkbox],[type=radio],[type=range],[type=file])') && !i.closest('[popover],dialog')).slice(0, 2))
    for (const v of ['x', '99999', 'a@', 'Abcdef12345!', '']) {
      i.focus(); i.value = v; i.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); await wait(40); sum();
      i.blur(); await wait(220); sum();
    }
  return [...H];
}"""


@pytest.mark.parametrize("width", [280, 340, 640])
@pytest.mark.parametrize(
    "tag",
    [
        "field required",
        "field type='url' hint='貼上完整網址'",
        "password",
        "cron",
        "timepicker",
        "address",
        "inputgroup",
        "money",
        "tags",
        "otp",
        "mentions",
    ],
)
def test_message_does_not_push(blank, tag, width):
    name = tag.split()[0]
    page, errors = blank(
        name, f"<form style='width:{width}px'><curio-{tag} name='x'></curio-{name}></form>"
    )
    heights = page.locator(f"curio-{name}").evaluate(TYPE)
    check("高度沒有變", len(heights) == 1, heights)
    check("沒有錯誤", not errors, errors)


@pytest.mark.parametrize("name, pick", [("flow", ".n"), ("funnel", ".pillar,.vrow")])
def test_detail_line_keeps_height(blank, name, pick):
    page, _ = blank(name, f"<div style='width:400px'><curio-{name}></curio-{name}></div>")
    host = page.locator(f"curio-{name}")
    page.wait_for_timeout(300)
    seen = {host.evaluate("e => e.offsetHeight")}
    for i in range(host.locator(pick).count()):
        if host.locator(pick).nth(i).is_visible():
            host.locator(pick).nth(i).click()
            page.wait_for_timeout(120)
            seen.add(host.evaluate("e => e.offsetHeight"))
    check("高度沒有變", len(seen) == 1, seen)


def test_room_follows_width(blank):
    """容器變窄、同一句話要多一行時，留的位置跟著變。"""
    page, _ = blank("field", "<div style='width:400px'><curio-field required></curio-field></div>")
    host = page.locator("curio-field")
    page.wait_for_timeout(200)
    wide = host.evaluate("e => e.offsetHeight")
    page.evaluate("document.querySelector('div').style.width = '150px'")
    check("變窄後變高", lambda: host.evaluate("e => e.offsetHeight") > wide)
    check("還是不會跳", len(host.evaluate(TYPE)) == 1)


WATCH = """window.moved = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) moved.push([e.value, ...e.sources.slice(0, 3).map(s => s.node?.nodeName)]); }).observe({ type: 'layout-shift', buffered: true });"""


@pytest.mark.parametrize("width", [390, 1440])
@pytest.mark.parametrize(
    "path", ["/", "/examples/dashboard.html", "/examples/widgets.html", "/examples/today.html"]
)
def test_slow_load(open_page, site, path, width):
    page = open_page(viewport={"width": width, "height": 900})
    net = page.context.new_cdp_session(page)
    net.send("Network.enable")
    net.send("Network.setCacheDisabled", {"cacheDisabled": True})
    net.send(
        "Network.emulateNetworkConditions",
        {
            "offline": False,
            "latency": 150,
            "downloadThroughput": 400_000,
            "uploadThroughput": 100_000,
        },
    )
    page.add_init_script(WATCH)
    page.goto(site + path, timeout=30_000)
    page.wait_for_selector(":root[data-ready]", timeout=30_000)
    page.wait_for_timeout(1500)
    moved = page.evaluate("moved")
    check("載入後沒有移位", sum(m[0] for m in moved) < 0.002, moved)


def test_broken_script_still_shows_page(open_page, site):
    """最後一支程式沒載到時，六秒後照樣顯示。"""
    page = open_page(reduced_motion="reduce")
    page.route("**/examples/widgets.html", lambda r: r.fulfill(body=broken(r)))
    page.goto(site + "/examples/widgets.html")
    check("先藏著", not page.locator("main").is_visible())
    check("還是會出現", lambda: page.locator("main").is_visible(), timeout=8)


def broken(route):
    return route.fetch().text().replace("document.documentElement.dataset.ready = '';", "")


@pytest.mark.parametrize(
    "name, go",
    [("dialog", ".b"), ("sheet", ".go"), ("drawer", ".go"), ("lightbox", ".g button")],
)
def test_opening_a_dialog_moves_nothing(blank, name, go):
    page, _ = blank(
        name,
        f"<div style='height:3000px'><p id='near'>旁邊的字</p><curio-{name}></curio-{name}></div>",
    )
    host = page.locator(f"curio-{name}")
    where = "document.querySelector('#near').getBoundingClientRect().toJSON()"
    before = page.evaluate(where)
    host.locator(go).first.click()
    page.wait_for_timeout(600)
    check("旁邊沒有動", page.evaluate(where) == before, page.evaluate(where))


def test_room_is_right_in_columns(open_page, site):
    page = open_page(viewport={"width": 1500, "height": 800})
    names = ("approvals", "field", "password")
    cells = "".join(f"<div style='break-inside:avoid'><curio-{n}></curio-{n}></div>" for n in names)
    body = f"<!doctype html><meta charset=utf-8><div id=w>{cells * 3}</div>" + "".join(
        f"<script src={f}></script>"
        for f in ("effects/core.js", "components/ui.js", *files_of(*names))
    )
    page.route("**/_cols.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_cols.html")
    tall = "() => [...w.querySelectorAll('curio-approvals,curio-field,curio-password')].map(e => e.offsetHeight)"  # fmt: skip
    page.evaluate("w.style.width = '320px'")
    page.wait_for_timeout(300)
    want = page.evaluate(tall)
    page.evaluate("w.style.cssText = 'columns:320px 4;column-gap:16px;width:1328px'")
    page.wait_for_timeout(300)
    page.evaluate("w.style.width = '1332px'")
    page.wait_for_timeout(300)
    got = page.evaluate(tall)
    check("多欄排版裡一樣高", all(abs(a - b) <= 2 for a, b in zip(want, got, strict=True)), (want, got))  # fmt: skip
