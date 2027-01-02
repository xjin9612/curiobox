"""圖表測試：不只看資料有沒有顯示，也檢查有沒有畫對。"""

import pytest
from support import check


@pytest.fixture
def ui(page, site):
    """只載入共用底層的空白頁。"""
    page.route(
        "**/_ui.html", lambda r: r.fulfill(body="<p>", content_type="text/html; charset=utf-8")
    )
    page.goto(f"{site}/_ui.html")
    for f in ("effects/core.js", "components/ui.js"):
        page.add_script_tag(url=f)
    return page


@pytest.mark.parametrize(
    ("n", "full", "brief"),
    [
        (12345678, "12,345,678", "1,235 萬"),
        (42000, "42,000", "4.2 萬"),
        (0.0012, "0.0012", "0.0012"),
        (-86400, "−86,400", "−8.6 萬"),
        (0, "0", "0"),
        (12.5, "12.5", "12.5"),
        (320000000, "320,000,000", "3.2 億"),
    ],
)
def test_number_format(ui, n, full, brief):
    check("完整", ui.evaluate("n => Curio.num(n)", n) == full, ui.evaluate("n => Curio.num(n)", n))
    check(
        "縮寫",
        ui.evaluate("n => Curio.short(n)", n) == brief,
        ui.evaluate("n => Curio.short(n)", n),
    )


@pytest.mark.parametrize(
    ("lo", "hi"), [(0, 86), (0, 0), (-34, 120), (0.0004, 0.0012), (0, 12345678), (5, 5)]
)
def test_ticks_cover_range(ui, lo, hi):
    t = ui.evaluate("([a, b]) => Curio.ticks(a, b)", [lo, hi])
    check("頭尾涵蓋資料", t[0] <= lo and t[-1] >= hi, t)
    check("刻度數量", 2 <= len(t) <= 6, t)


@pytest.fixture
def chart(page, site):
    """chart('series', {'data': …}, attrs, width) 在指定寬度的容器裡放一個圖表。"""

    def open_(name, props=None, attrs="", width=640):
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            f"<style>body{{margin:0;background:#111}}#box{{width:{width}px}}#box>*{{--w:none}}</style>"
            + "".join(
                f'<script src="{f}"></script>'
                for f in ("effects/core.js", "components/ui.js", f"components/{name}.js")
            )
            + f"<div id=box><curio-{name} {attrs}></curio-{name}></div>"
        )
        page.route(
            "**/_chart.html",
            lambda r: r.fulfill(body=body, content_type="text/html; charset=utf-8"),
        )
        page.goto(f"{site}/_chart.html")
        host = page.locator(f"curio-{name}")
        if props:
            host.evaluate("(e, p) => Object.assign(e, p)", props)
        page.wait_for_timeout(900)
        check("沒有算出 NaN", "NaN" not in host.evaluate("e => e.shadowRoot.innerHTML"))
        check(
            "不橫向捲動", page.evaluate("document.querySelector('#box').scrollWidth") <= width + 1
        )
        return host

    return open_


def days(n):
    return [f"D{i + 1}" for i in range(n)]


# 曲線實際畫到的左右與上下，和繪圖區的寬
LINE = """e => { const r = e.shadowRoot, g = r.querySelector('.g').getBoundingClientRect(), a = r.querySelector('.ax').getBoundingClientRect(), l = [...r.querySelectorAll('.ln:not(.hot)')].map(p => p.getBoundingClientRect());
  return { left: Math.min(...l.map(b => b.left)) - a.left, right: a.right - Math.max(...l.map(b => b.right)), width: a.width }; }"""
OVERLAP = """e => { const t = [...e.shadowRoot.querySelectorAll('.t')].map(x => x.getBoundingClientRect()); let n = 0;
  t.forEach((a, i) => t.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) n++; })); return n; }"""


@pytest.mark.parametrize("width", [320, 480, 960])
@pytest.mark.parametrize("n", [7, 30, 365])
def test_series_fills_the_width(chart, n, width):
    host = chart(
        "series",
        {"labels": days(n), "data": [["本期", "#8ab6ff", [40000 + i % 9 * 900 for i in range(n)]]]},
        'label="營收" unit="元"',
        width,
    )
    box = host.evaluate(LINE)
    check("從左邊畫到右邊", box["left"] < 4 and box["right"] < 10, box)
    text = host.locator(".ex").all_inner_texts()
    check("橫軸頭尾是第一筆與最後一筆", {"D1", f"D{n}"} <= set(text), text)
    check("軸上的字不重疊", host.evaluate(OVERLAP) == 0)
    check("沒寫上限就不畫", host.locator(".lm, .yl").count() == 0)
    check(
        "單位照設定",
        "元"
        in host.evaluate(
            "e => { const g = e.shadowRoot.querySelector('.g'); g.dispatchEvent(new KeyboardEvent('keydown', {key: 'End'})); return e.shadowRoot.querySelector('.tp').textContent; }"
        ),
    )


def test_series_single_empty_and_gaps(chart):
    host = chart("series", {"labels": ["11/1"], "data": [["本期", "", [320]]]})
    check("一筆畫一個點", host.locator(".one").count() == 1 and host.locator(".ln").count() == 0)
    host.evaluate("e => { e.data = [['本期', '', [1, 2, null, null, 3, 4, 5]]]; }")
    check("沒有資料的地方斷開", lambda: host.locator(".ln").count() == 2)
    host.evaluate("e => { e.data = []; }")
    check("空資料", lambda: "目前沒有資料" in host.locator(".no").inner_text())
    host.evaluate("e => { e.data = [['本期', '', [0, 0, 0]]]; }")
    check("全部是 0 也畫得出來", lambda: host.locator(".ln").count() == 1)
    check("不留示範", lambda: "p95" not in host.locator(".h").inner_text())


def test_series_curve_stays_between_points(chart):
    host = chart("series", {"data": [["本期", "", [10, 10, 90, 90, 12, 12]]]})
    r = host.evaluate(
        """e => { const s = e.shadowRoot, ax = [...s.querySelectorAll('.ax')].map(p => p.getBoundingClientRect().top), t = [...s.querySelectorAll('.y')].map(x => +x.textContent), l = s.querySelector('.ln').getBoundingClientRect(), k = (ax[0] - ax.at(-1)) / (t.at(-1) - t[0]);
        return [t[0] + (ax[0] - l.bottom) / k, t[0] + (ax[0] - l.top) / k]; }"""
    )
    check("最低與最高就是資料的最低與最高", abs(r[0] - 10) < 2 and abs(r[1] - 90) < 2, r)


def test_series_stack_prev_and_big_numbers(page, chart):
    host = chart(
        "series",
        {
            "labels": days(5),
            "data": [
                ["搜尋", "", [5e6, 6e6, 7e6, None, 9e6]],
                ["直接", "", [1e6, 2e6, 3e6, 4e6, 3345678]],
            ],
        },
        'stack unit="元"',
    )
    host.locator(".g").focus()
    page.keyboard.press("End")
    tip = host.locator(".tp")
    check("疊加寫出總和", lambda: "12,345,678" in tip.inner_text(), tip.inner_text)
    page.keyboard.press("ArrowLeft")
    check("沒有的寫沒有，不當成 0", lambda: "沒有資料" in tip.inner_text())
    check("刻度縮寫", "萬" in host.locator(".y").last.inner_text())
    host.evaluate(
        "e => { e.removeAttribute('stack'); e.data = [['本期', '', [1, 2, 3]], ['上一期', '', [2, 2, 2], 'prev']]; }"
    )
    check("上一期用虛線", lambda: host.locator(".ln.p").count() == 1)


def test_band_and_crosshair_never_show_together(page, site):
    """框選的時候，按方向鍵或拖進另一張同步的圖，都不會再冒出準星。"""
    files = ("effects/core.js", "components/ui.js", "components/series.js")
    body = (
        "<!doctype html><meta charset=utf-8><style>body{height:3000px}curio-series{display:block;margin:20px}</style>"
        + "".join(f"<script src={f}></script>" for f in files)
        + "<curio-series sync=a id=x></curio-series><curio-series sync=a id=y></curio-series>"
        + "<script>for (const e of [x, y]) { e.labels = [...'abcdefghij']; e.data = [['甲', '', [1,2,3,4,5,6,7,8,9,10]]]; }</script>"
    )
    page.route(
        "**/_band.html", lambda r: r.fulfill(body=body, content_type="text/html; charset=utf-8")
    )
    page.goto(f"{site}/_band.html")
    page.wait_for_timeout(900)
    both = "x.root.querySelector('.br').hidden + ' ' + x.root.querySelector('.cr').hidden"
    other = "y.root.querySelector('.cr').hidden"
    a, b = (page.locator(f"#{i} .g").bounding_box() for i in "xy")
    page.mouse.move(a["x"] + a["width"] * 0.3, a["y"] + 60)
    page.mouse.down()
    page.mouse.move(a["x"] + a["width"] * 0.6, a["y"] + 60, steps=5)
    check("只有框", page.evaluate(both) == "false true", page.evaluate(both))
    page.locator("#x .g").focus()
    page.keyboard.press("ArrowRight")
    check("按方向鍵不冒準星", page.evaluate(both) == "false true", page.evaluate(both))
    page.keyboard.press("End")
    page.wait_for_timeout(300)
    check("也不捲頁面", page.evaluate("scrollX + scrollY") == 0)
    page.mouse.move(b["x"] + b["width"] * 0.7, b["y"] + 60, steps=5)
    check("拖進另一張也不冒", page.evaluate(both) == "false true", page.evaluate(both))
    check("另一張也不冒", page.evaluate(other))
    page.mouse.move(a["x"] + a["width"] * 0.3, a["y"] + 60)
    page.mouse.up()
    page.keyboard.press("ArrowRight")
    check("放手後照常", page.evaluate(both) == "true false", page.evaluate(both))


@pytest.mark.parametrize("width", [260, 340, 460])
def test_sankey_stays_still_under_the_mouse(page, site, width):
    """說明文字有長有短，指著名稱時圖不能跟著變高變矮。"""
    files = ("effects/core.js", "components/ui.js", "components/sankey.js")
    body = (
        f"<!doctype html><meta charset=utf-8><div style='width:{width}px;height:420px'><curio-sankey fill></curio-sankey></div>"
        + "".join(f"<script src={f}></script>" for f in files)
        + "<script>const e = document.querySelector('curio-sankey'); e.data = [['非常非常長的收入來源名稱', '另一個同樣很長很長的中繼帳戶名稱', 90], ['薪水', '另一個同樣很長很長的中繼帳戶名稱', 30], ['另一個同樣很長很長的中繼帳戶名稱', '每個月固定要付出去的房租與管理費', 80], ['另一個同樣很長很長的中繼帳戶名稱', '吃飯', 40]];</script>"
    )
    page.route(
        "**/_sankey.html", lambda r: r.fulfill(body=body, content_type="text/html; charset=utf-8")
    )
    page.goto(f"{site}/_sankey.html")
    page.wait_for_timeout(500)
    tall = "e.root.querySelector('.g').clientHeight"
    was = page.evaluate(tall)
    for n in page.locator(".n").all():
        b = n.bounding_box()
        page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] - 2)
        seen = page.evaluate(
            f"async () => {{ const s = new Set(); for (let i = 0; i < 12; i++) {{ await new Promise(requestAnimationFrame); s.add({tall}); }} return [...s]; }}"
        )
        check("高度不變", seen == [was], (was, seen))


@pytest.mark.parametrize("fill", ["", "fill"])
def test_sankey_text_measured_to_the_pixel_fraction(page, site, fill):
    """欄寬不是整數時，剛好多出一行的那一句也要算進去。"""
    page.route(
        "**/_sankey2.html",
        lambda r: r.fulfill(body="<!doctype html><meta charset=utf-8>", content_type="text/html"),
    )
    page.goto(f"{site}/_sankey2.html")
    for f in ("effects/core.js", "components/ui.js", "components/sankey.js"):
        page.add_script_tag(url=f)
    bad = page.evaluate(
        """async fill => {
          const out = [], frame = () => new Promise(requestAnimationFrame);
          for (let w = 334; w < 338; w += 1 / 8) {
            const d = document.createElement('div'); d.style.cssText = `width:${w}px;height:420px`; d.innerHTML = `<curio-sankey ${fill}></curio-sankey>`; document.body.append(d);
            const e = d.firstChild; await frame(); await frame(); const was = e.root.querySelector('.t').offsetHeight;
            for (const n of e.root.querySelectorAll('.n')) { n.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); if (e.root.querySelector('.t').offsetHeight !== was) { out.push(w); break; } }
            d.remove();
          }
          return out;
        }""",
        fill,
    )
    check("高度不變", not bad, bad)


def test_sankey_measures_again_after_a_tiny_resize(page, site):
    """欄寬只差不到 1px，說明多出一行時也要重新留高度。"""
    page.route(
        "**/_sankey3.html",
        lambda r: r.fulfill(body="<!doctype html><meta charset=utf-8>", content_type="text/html"),
    )
    page.goto(f"{site}/_sankey3.html")
    for f in ("effects/core.js", "components/ui.js", "components/sankey.js"):
        page.add_script_tag(url=f)
    bad = page.evaluate(
        """async () => {
          const d = document.createElement('div'), out = [], frame = () => new Promise(requestAnimationFrame); d.style.height = '420px'; d.innerHTML = '<curio-sankey fill></curio-sankey>'; document.body.append(d); const e = d.firstChild;
          for (let w = 338; w > 334; w -= 1 / 8) {
            d.style.width = `${w}px`; await frame(); await frame(); await frame(); const was = e.root.querySelector('.t').offsetHeight;
            for (const n of e.root.querySelectorAll('.n')) { n.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); if (e.root.querySelector('.t').offsetHeight !== was) { out.push(w); break; } }
          }
          return out;
        }"""
    )
    check("高度不變", not bad, bad)


def test_series_sync(page, site):
    body = (
        "<!doctype html><meta charset=utf-8>"
        + "".join(
            f'<script src="{f}"></script>'
            for f in ("effects/core.js", "components/ui.js", "components/series.js")
        )
        + "<curio-series sync=a id=x></curio-series><curio-series sync=a id=y></curio-series><script>x.labels=['a','b','c'];x.data=[['甲','',[1,2,3]]];y.labels=['b','c','d'];y.data=[['乙','',[7,8,9]]]</script>"
    )
    page.route(
        "**/_sync.html", lambda r: r.fulfill(body=body, content_type="text/html; charset=utf-8")
    )
    page.goto(f"{site}/_sync.html")
    page.wait_for_timeout(300)
    page.locator("#x .g").focus()
    page.keyboard.press("End")
    tip = page.locator("#y .tp")
    check("另一張圖標出同一天", lambda: tip.is_visible() and "8" in tip.inner_text())
    page.keyboard.press("Home")
    check("對不上就不標", lambda: not tip.is_visible())


@pytest.mark.parametrize("width", [320, 480, 960])
def test_bars_heights_match_values(chart, width):
    data = [["一月", 120], ["二月", -34], ["三月", 86], ["四月", None], ["五月", 0]]
    host = chart("bars", {"data": data}, "", width)
    page = host.page
    page.wait_for_timeout(900)
    h = host.evaluate(
        "e => [...e.shadowRoot.querySelectorAll('i')].map(i => { const r = i.getBoundingClientRect(); return [r.top, r.height]; })"
    )
    check("高度照比例", abs(h[2][1] / h[0][1] - 86 / 120) < 0.03, h)
    zero = h[0][0] + h[0][1]
    check("負數從 0 往下長", abs(h[1][0] - zero) < 2 and h[1][1] > 10, h)
    check("沒有資料寫破折號", host.locator("b").nth(3).inner_text() == "—")


def test_bars_rows_sort_and_many(chart):
    host = chart(
        "bars", {"data": [["甲", 5], ["乙", 40], ["丙", 12345678]]}, 'dir="row" unit="件"', 320
    )
    check("橫的由大到小", host.locator(".n").all_inner_texts() == ["丙", "乙", "甲"])
    host.evaluate("e => e.setAttribute('sort', 'none')")
    check("可以照原順序", lambda: host.locator(".n").all_inner_texts() == ["甲", "乙", "丙"])
    host.evaluate(
        "e => { e.removeAttribute('dir'); e.data = Array.from({length: 30}, (_, i) => [`11/${i + 1}`, i + 1]); }"
    )
    check(
        "太多根時名稱隔幾個寫一個",
        lambda: 2 <= sum(n.is_visible() for n in host.locator(".n").all()) < 12,
    )
    check(
        "頭尾一定寫", host.locator(".n").first.is_visible() and host.locator(".n").last.is_visible()
    )
    host.evaluate("e => { e.data = [['甲', 0], ['乙', 0]]; }")
    check("全部是 0", lambda: host.locator("b").all_inner_texts() == ["0", "0"])
    host.evaluate("e => { e.data = []; }")
    check("空資料", lambda: "目前沒有資料" in host.locator(".no").inner_text())


def test_kpi_compares_with_last_period(chart):
    host = chart("kpi", None, 'label="退貨率" value="3.8" unit="%" prev="3.1" better="down"', 300)
    chip = host.locator(".c")
    check("變多用警示色", "bad" in chip.get_attribute("class"))
    check("寫出百分比", "22.6%" in chip.inner_text())
    check("沒寫範圍就不畫範圍條", not host.locator(".t").is_visible())
    host.evaluate("e => { e.setAttribute('better', 'up'); }")
    check("改成漲是好事", lambda: "good" in chip.get_attribute("class"))
    host.evaluate("e => { e.setAttribute('prev', '0'); }")
    check(
        "上一期是 0 只寫差多少",
        lambda: (
            "%" not in chip.locator("span[aria-hidden]").inner_text()
            and "Infinity" not in chip.inner_text()
        ),
    )
    host.evaluate(
        "e => { e.setAttribute('value', '12345678'); e.setAttribute('unit', '元'); e.data = [1, 5, 3]; }"
    )
    v = host.locator(".v")
    check("長數字不被截斷", lambda: v.evaluate("n => n.scrollWidth <= n.clientWidth + 1"))
    check("走勢標出最後一點", host.locator(".sp .e").count() == 1)
    host.evaluate(
        "e => { for (const [k, x] of [['low', 0], ['high', 50000], ['value', 200]]) e.setAttribute(k, x); }"
    )
    check("範圍有千分位", lambda: "50,000" in host.locator(".m").inner_text())


def test_rings_round_caps_leave_a_gap(chart):
    host = chart("rings", None, 'values="95,95,95" labels="甲,乙,丙"')
    host.page.wait_for_timeout(1300)
    gaps = host.evaluate(
        "e => [...e.shadowRoot.querySelectorAll('.f')].map(c => { const v = parseFloat(getComputedStyle(c).strokeDasharray), r = +c.getAttribute('r'); return 100 - v - 15 / (2 * Math.PI * r) * 100; })"
    )
    check("三圈的缺口都等於 5%", all(abs(g - 5) < 0.3 for g in gaps), gaps)


SHELL = """e => { e.items = [{id: 'a', t: '營收', x: 0, y: 0, w: 8, h: 3}, {id: 'b', t: '來源', x: 8, y: 0, w: 4, h: 3}, {id: 'c', t: '表', x: 0, y: 3, w: 6, h: 2}, {id: 'd', t: '量表', x: 6, y: 3, w: 6, h: 2}];
  e.innerHTML = [...'abcd'].map(k => `<div slot=${k} style="height:100%">內容${k}</div>`).join(''); }"""
CELLS = "e => [...e.shadowRoot.querySelectorAll('.k')].map(k => { const r = k.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })"


@pytest.mark.parametrize(("width", "cols"), [(960, 2), (640, 2), (400, 1)])
def test_dash_reflows_by_its_own_width(chart, width, cols):
    host = chart("dash", None, 'cols="12" row="80"', width)
    host.evaluate(SHELL)
    host.page.wait_for_timeout(500)
    cells = host.evaluate(CELLS)
    check("欄數", max(sum(1 for c in cells if c[1] == t[1]) for t in cells) == cols, cells)
    hit = [
        (a, b)
        for i, a in enumerate(cells)
        for b in cells[i + 1 :]
        if a[0] < b[0] + b[2] - 2
        and b[0] < a[0] + a[2] - 2
        and a[1] < b[1] + b[3] - 2
        and b[1] < a[1] + a[3] - 2
    ]
    check("不重疊", not hit, hit)
    check("順序由上到下", [c[1] for c in cells] == sorted(c[1] for c in cells), cells)
    check("不改 items", host.evaluate("e => e.items[0].w") == 8)
    check("平常不能拖", not host.locator(".mv").first.is_visible())


def test_dash_states_keep_the_size(chart):
    host = chart("dash", None, 'cols="12" row="80"', 960)
    host.evaluate(SHELL)
    host.page.wait_for_timeout(400)
    size = host.evaluate(CELLS)
    for state, want in (
        ("loading", ""),
        ("empty", "沒有資料"),
        ("error", "連線中斷"),
        ("stale", "12 分鐘前"),
    ):
        host.evaluate(
            "(e, [s, w]) => { e.items = e.items.map((k, i) => i ? k : { ...k, state: s, why: w === '沒有資料' ? '' : w }); }",
            [state, want],
        )
        host.page.wait_for_timeout(300)
        check(f"{state} 大小不變", host.evaluate(CELLS) == size)
        check(f"{state} 有說明", want in host.locator(".k").first.inner_text())
    host.evaluate(
        "e => { window.id = ''; e.addEventListener('retry', v => { id = v.detail.id; }); e.items = e.items.map((k, i) => i ? k : { ...k, state: 'error' }); }"
    )
    host.locator("[data-retry]").click()
    check("重試告訴你是哪一張", host.evaluate("() => id") == "a")


def test_series_flows_from_old_data_to_new(page, chart):
    """換資料時從原本的形狀接著變，不是整張閃一下重畫；最後要停在新的數值上。"""
    host = chart("series", {"data": [["本期", "", [10] * 8]]})
    peak = """e => { const s = e.shadowRoot, y = [...s.querySelectorAll('.y')].filter(x => x.style.visibility !== 'hidden').map(x => [+x.textContent, parseFloat(x.style.top)]), a = y[0], b = y.at(-1), l = s.querySelector('.ln').getBBox();
      return a[0] === b[0] ? null : a[0] + (l.y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); }"""
    seen = host.evaluate(
        f"async e => {{ e.data = [['本期', '', Array(20).fill(100)]]; const read = {peak}, out = []; for (let i = 0; i < 12; i++) {{ await new Promise(requestAnimationFrame); out.push(read(e)); }} return out; }}"
    )
    seen = [v for v in seen if v is not None]
    check("中間有經過的數值", any(12 < v < 95 for v in seen), seen)
    check("停在新的數值", lambda: abs(host.evaluate(peak) - 100) < 1, lambda: host.evaluate(peak))
    check("走完不留裁切", lambda: host.locator(".lines[clip-path]").count() == 0)


def test_series_without_motion_lands_at_once(open_page, site):
    page = open_page(reduced_motion="reduce")
    page.goto(f"{site}/?only=series#components")
    host = page.locator("[data-id=series] curio-series").first
    host.evaluate("e => { e.data = [['甲', '', [1, 2, 3]]]; }")
    page.wait_for_timeout(100)
    host.evaluate("e => { e.data = [['甲', '', [7, 8, 9]]]; }")
    page.wait_for_timeout(100)
    check("減少動態時直接到位", host.locator(".lines[clip-path]").count() == 0)


def test_bars_rows_keep_their_length_and_move(page, chart):
    host = chart("bars", {"data": [["甲", 90], ["乙", 60], ["丙", 30]]}, 'dir="row"', 420)
    page.wait_for_timeout(900)
    first = host.evaluate(
        """async e => { e.data = [['甲', 30], ['乙', 60], ['丙', 90]]; await new Promise(requestAnimationFrame); const s = e.shadowRoot, p = s.querySelector('.pl').getBoundingClientRect().width;
          return Object.fromEntries([...s.querySelectorAll('.g > button')].map(b => [b.dataset.k, b.querySelector('i').getBoundingClientRect().width / p])); }"""
    )
    check("從原本的長度接著變", first["甲"] > 0.75 and first["丙"] < 0.55, first)
    check(
        "名次換過來",
        lambda: host.locator(".g > button .n").all_inner_texts() == ["丙", "乙", "甲"],
    )
