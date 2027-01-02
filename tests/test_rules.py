"""規範：每一條的示範都能切換並實際操作；數字以 rules/rules.js 寫的為準。"""

import json
import re
import subprocess

import pytest
from conftest import ROOT, files_of
from support import check

RULES = json.loads(
    subprocess.run(
        [
            "node",
            "-e",
            "const b={};b.window=b;const vm=require('vm');vm.createContext(b);"
            "vm.runInContext(require('fs').readFileSync('rules/rules.js','utf8'),b);console.log(JSON.stringify(b.RULES))",
        ],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout
)  # fmt: skip
# 25 個高級感細節，一個都不能少
DETAILS = [
    "concentric",
    "origin",
    "cart",
    "swap",
    "stretch",
    "recede",
    "theme",
    "fan",
    "optimistic",
    "aim",
    "hold",
    "tabular",
    "expand",
    "count",
    "decode",
    "lift",
    "stack",
    "swipe",
    "submit",
    "center",
    "gap",
    "line",
    "stagger",
    "shake",
    "tip",
]

FILES = ("effects/core.js", "components/ui.js", "rules/rules.js", "rules/demos.js")
BODY = (
    "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{margin:40px;background:#0c0e15}#s{width:360px}</style>"
    "<div id=s></div>"
    + "".join(f"<script src={f}></script>" for f in FILES)
    + "<script>const demo = RuleDemo(document.querySelector('#s'), new URLSearchParams(location.search).get('id'))</script>"
)


class Demo:
    def __init__(self, page):
        self.page, self.host = page, page.locator("#s")

    def __call__(self, selector):
        return self.host.locator(selector)

    def js(self, body, arg=None):
        """在示範裡執行；r 是示範的 shadowRoot，q 找一個、qq 找全部、box 量位置。"""
        return self.page.evaluate(
            "a => { const r = document.querySelector('#s').shadowRoot, q = s => r.querySelector(s), qq = s => [...r.querySelectorAll(s)],"
            f" box = s => (s.nodeType ? s : q(s)).getBoundingClientRect(); {body} }}",
            arg,
        )

    def both(self):
        """先試沒做，再試有做。"""
        for on in (False, True):
            self.page.evaluate("v => demo.set(v)", on)
            yield on

    def set(self, on):
        self.page.evaluate("v => demo.set(v)", on)

    def track(self, value, ms):
        """每一格記下 value，持續 ms 毫秒；回傳 [[時間, 值], …]。"""
        self.js(
            f"window.log = []; const t0 = performance.now(); const go = () => {{ window.log.push([performance.now() - t0, {value}]); if (performance.now() - t0 < a) requestAnimationFrame(go); else window.done = 1; }}; window.done = 0; go();",
            ms,
        )

        def read():
            self.page.wait_for_function("window.done")
            return self.page.evaluate("window.log")

        return read


@pytest.fixture
def demo(page, site):
    def open_(id_):
        page.route("**/_rule.html*", lambda r: r.fulfill(body=BODY, content_type="text/html"))
        page.goto(f"{site}/_rule.html?id={id_}")
        return Demo(page)

    return open_


def moves(log):
    """log 裡出現過幾種不同的值。"""
    return len({json.dumps(v) for _, v in log})


def test_site_ships_every_script():
    """收藏頁用到的資料夾，部署時都要複製。"""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    used = {p.split("/")[0] for p in re.findall(r"(?:src=\"|script\(['`])([\w-]+/)", html)}
    copied = re.search(r"cp -r (.*) _site/", (ROOT / ".github/workflows/site.yml").read_text())[1]
    check("部署帶齊資料夾", used <= set(copied.split()), used - set(copied.split()))


def test_list_is_complete():
    ids = [r["id"] for r in RULES]
    check("編號不重複", len(ids) == len(set(ids)))
    check("25 個細節都在", set(DETAILS) <= set(ids), set(DETAILS) - set(ids))
    check("都有規則與理由", all(r["say"] and r["why"] and r["hint"] for r in RULES))
    here = {f"test_{i}" for i in ids}
    source = (ROOT / "tests/test_rules.py").read_text(encoding="utf-8")
    check("每一條都有操作測試", here <= set(re.findall(r"def (test_\w+)", source)), here)


# ---------- 版面 ----------


def test_concentric(demo):
    d = demo("concentric")
    # 兩條弧同心時，沿對角線量到的間距和直邊一樣寬
    gap = """const o = box('.o'), i = box('.in'), R = parseFloat(getComputedStyle(q('.o')).borderTopLeftRadius), s = parseFloat(getComputedStyle(q('.in')).borderTopLeftRadius);
      return [i.top - o.top, R, s];"""
    for on in d.both():
        for value in (8, 20, 31):
            d.js(
                "const i = q('input'); i.value = a; i.dispatchEvent(new Event('input'));",
                value,
            )
            side, big, small = d.js(gap)
            check("間距跟著拉", abs(side - value) < 0.5, side)
            check("同心", (abs(small - max(4, big - side)) <= 1) == on, (big, side, small))


def test_four(demo):
    d = demo("four")
    d(".b").click()
    for on in d.both():
        got = [int(t) for t in d("i").all_inner_texts()]
        check("量得到間距", len(got) == 5, got)
        check("都是 4 的倍數", all(n % 4 == 0 for n in got) == on, got)


def test_group(demo):
    d = demo("group")
    for on in d.both():
        near, far = d.js(
            "const L = [...q('form').children].map(e => box(e)); return [L[1].top - L[0].bottom, L[2].top - L[1].bottom];"
        )
        check("離自己的欄位比較近", (near == 8 and far >= 24) == on, (near, far))


def test_align(demo):
    d = demo("align")
    left = "const t = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().left; }; const line = t(q('b'));"
    for on in d.both():
        card, rows, high, out = d.js(
            f"{left} return [box('.c').left - line, qq('.g').map(e => t(e) - line), Math.min(...qq('.g').map(e => box(e).height)), box('.g').left - line];"
        )
        check("卡片外框在線上", abs(card) < 1, card)
        check("檔名在線上", all(abs(x) < 1 for x in rows) == on, rows)
        check("底色往外延伸", (out == -12) == on, out)
        check("按得到的範圍有 44px", high >= 44, high)


@pytest.fixture
def parts(open_page, site):
    """在空白頁放一個元件，回傳它。"""

    def open_(html, id_, width=320):
        page = open_page(viewport={"width": width, "height": 700})
        scripts = "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of(id_))
        )
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{{margin:24px}}</style>{html}{scripts}"
        page.route("**/_part.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_part.html")
        page.wait_for_timeout(300)
        return page.locator(f"curio-{id_}")

    return open_


@pytest.mark.parametrize(
    ("id_", "button", "above"),
    [
        ("thread", ".rp", "p"),
        ("acl", ".role", "th"),
        ("datatable", "th:nth-child(2) button", "td:nth-child(2)"),
    ],
)
def test_align_in_components(parts, id_, button, above):
    """無框按鈕的字，跟同一欄的字在同一條線上。"""
    off = parts(f"<curio-{id_}></curio-{id_}>", id_, 700).evaluate(
        "(h, [a, b]) => { const left = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.data.trim()); const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().left; }; return left(h.root.querySelector(a)) - left(h.root.querySelector(b)); }",
        [button, above],
    )
    check("差不到 1px", abs(off) < 1, off)


@pytest.mark.parametrize(("id_", "sel"), [("kanban", ".c"), ("tabs", ".p"), ("message", ".a")])
def test_plain_starts_at_the_edge(parts, id_, sel):
    """拿掉面板後，內容從元件的左緣開始，跟頁面標題對得齊。"""
    off = parts(f"<curio-{id_} plain></curio-{id_}>", id_).evaluate(
        "(h, sel) => { const e = h.root.querySelector(sel); return e.getBoundingClientRect().left + (sel === '.c' ? 0 : parseFloat(getComputedStyle(e).paddingLeft)) - h.getBoundingClientRect().left; }",
        sel,
    )
    check("差不到 1px", abs(off) < 1, off)


def test_still(demo):
    d = demo("still")
    for on in d.both():
        was = d.js("return box('.b').top")
        d(".b").click()
        check("說明有出現", lambda: "還差" in d(".m").inner_text())
        check("按鈕沒有移動", (d.js("return box('.b').top") == was) == on)


def test_touch(demo, page):
    d = demo("touch")
    for on in d.both():
        b = d(".q button").first.bounding_box()
        page.mouse.click(b["x"] - 6, b["y"] + 14)
        said = d("p").inner_text()
        check(
            "點在圖示外面一點",
            said == ("點中 1 次，落空 0 次" if on else "點中 0 次，落空 1 次"),
            said,
        )


def test_pad(demo):
    d = demo("pad")
    for on in d.both():
        x, y = d.js(
            "const r2 = document.createRange(); r2.selectNodeContents(q('.t')); const t = r2.getBoundingClientRect(); return [t.left - box('.t').left, parseFloat(getComputedStyle(q('.t')).paddingTop)];"
        )
        check("左右是上下的兩倍", (abs(x - 2 * y) <= 1.5) == on, (x, y))
        d(".b").nth(2).click()


# ---------- 文字與數字 ----------


def test_tabular(demo):
    d = demo("tabular")
    for on in d.both():
        read = d.track("q('.t span').offsetWidth && box('.t span').width", 900)
        d(".b").click()
        widths = {round(w, 1) for _, w in read()[2:]}
        d(".b").click()
        check("跳動時寬度不變", (len(widths) == 1) == on, widths)


def test_steady(demo):
    d = demo("steady")
    for on in d.both():
        read = d.track("box(qq('.b')[1]).left", 1700)
        d(".b").first.click()
        check("旁邊的按鈕不動", (moves(read()) == 1) == on)
        check("說出結果", lambda: d("p").inner_text().strip())
        check("說得對", ("沒有變" in d("p").inner_text()) == on, d("p").inner_text())


def test_legible(demo):
    d = demo("legible")
    d.js("const i = q('input'); i.value = 110; i.dispatchEvent(new Event('input'));")
    for on in d.both():
        px = d.js(
            "const t = q('svg.c text'), m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.b, m.d);"
        )
        check("看到的字不小於 12px", (px >= 12) == on, px)
        lap = d.js(
            "const L = qq('svg.c text').filter(t => t.checkVisibility()).map(t => box(t)); return L.some((a, i) => L[i + 1] && a.right > L[i + 1].left);"
        )
        check("字不互相蓋住", not lap)


def test_cjk(demo):
    d = demo("cjk")
    for on in d.both():
        lines = d.js(
            "const r2 = document.createRange(); r2.selectNodeContents(q('h4')); return [...r2.getClientRects()].map(x => x.width);"
        )
        check("標題兩行差不多長", (len(lines) == 2 and min(lines) / max(lines) > 0.8) == on, lines)
        check("標點全形", (not re.search(r"[,;.]", d(".a p").inner_text())) == on)
        check(
            "不用斜體",
            d.js("return getComputedStyle(q('em')).fontStyle") == ("normal" if on else "italic"),
        )


def test_flow(demo):
    d = demo("flow")
    for on in d.both():
        d(".b").click()
        check("寫完", lambda: d("p.a").inner_text().endswith("OK。"))
        said = d("[role=status]").inner_text()
        check("讀過的字不換行", (said == "讀過的字換行 0 次") == on, said)


def test_count(demo):
    d = demo("count")
    for on in d.both():
        read = d.track("q('b').textContent", 900)
        d(".b").click()
        log = read()
        check("滾過去", (moves(log) > 6) == on, moves(log))
        end = log[-1][1]
        late = [t for t, v in log if v != end]
        check("600ms 內停下", max(late) < 750, late[-1:])


def test_decode(demo):
    d = demo("decode")
    for on in d.both():
        read = d.track("q('.t').textContent", 900)
        d(".b").click()
        log = read()
        check("一個字一個字解開", (moves(log) > 6) == on, moves(log))
        check("最後是完整的句子", log[-1][1] in ("往東北邊抬頭看", "兩點以後最多"), log[-1])


# ---------- 按下之後 ----------


def test_optimistic(demo, page):
    d = demo("optimistic")
    for on in d.both():
        read = d.track("q('.h').getAttribute('aria-pressed')", 300)
        was = d(".h").get_attribute("aria-pressed")
        d(".h").click()
        check("馬上變色", (read()[-1][1] != was) == on)
        check("最後都會變", lambda was=was: d(".h").get_attribute("aria-pressed") != was)
    page.wait_for_timeout(1000)
    was = d(".h").inner_text()
    d("input").check()
    d(".h").click()
    check("失敗說明原因", lambda: "沒有存到" in d(".m").inner_text())
    check("數字退回", d(".h").inner_text() == was)
    d(".m button").click()
    page.wait_for_timeout(1000)
    check("再試一次會成功", d(".h").inner_text() != was and not d(".m").inner_text())


def test_cart(demo, page):
    d = demo("cart")
    n = 0
    for on in d.both():
        read = d.track("r.querySelectorAll('.fly').length", 300)
        for _ in range(5):
            d.js("q('.p').click()")
        n += 5
        most = max(v for _, v in read())
        check("看得到飛過去，最多三個", most == (3 if on else 0), most)
        check("數字加五", lambda n=n: d(".c b").inner_text() == str(n), d(".c b").inner_text)
        check("讀得到幾件", d(".c").get_attribute("aria-label") == f"購物車有 {n} 件")
    t = page.evaluate(
        "async () => { const r = document.querySelector('#s').shadowRoot, b = r.querySelector('.c b'), was = b.textContent, t0 = performance.now(); r.querySelector('.p').click(); while (b.textContent === was) await new Promise(requestAnimationFrame); return performance.now() - t0; }"
    )
    check("600ms 內更新", t < 600, t)


def test_friction(demo, page):
    d = demo("friction")
    d("[data-do=封存]").click()
    check("直接做完，給復原", lambda: d("p button").inner_text() == "復原")
    d(".h").click()
    page.wait_for_timeout(200)
    check("點一下不會刪", "刪除" not in d("p").inner_text())
    d(".h").hover()
    page.mouse.down()
    check("按住才刪", lambda: "帳號已刪除" in d("p").inner_text())
    page.mouse.up()
    r = d(".s button").bounding_box()
    page.mouse.move(r["x"] + 10, r["y"] + 10)
    page.mouse.down()
    page.mouse.move(r["x"] + 140, r["y"] + 10, steps=6)
    page.mouse.up()
    check("滑到底才付款", lambda: "付款完成" in d("p").inner_text())
    d.set(False)
    for name in ("封存", "刪除", "付款"):
        d(f"[data-do={name}]").click()
        check("每件事都問", d(".ask").is_visible())
        d("[data-yes]").click()
    check("問了三次", "3 次" in d("p").inner_text())


def test_waiting(demo):
    d = demo("waiting")
    d(".b").click()
    check("說在等什麼", lambda: "正在上傳 1／3" in d("span").first.inner_text())
    check("超過兩秒寫花了多久", lambda: "已 2 秒" in d("[role=status]").inner_text())
    check("換下一張", lambda: "3／3" in d("[role=status]").inner_text())
    check("做完也寫", lambda: "都傳好了，花 4 秒" in d("[role=status]").inner_text())
    d.set(False)
    d(".b").click()
    check("沒做只有載入中", lambda: d("[role=status]").inner_text() == "載入中…")


def test_hold(demo, page):
    d = demo("hold")
    row = d(".f")
    for on in d.both():
        d(".d").click()
        check("點一下", row.is_visible() == on)
        if not on:
            d("p .b").click()
    check("說明取消了", "沒有刪掉" in d("p").inner_text())
    d(".d").hover()
    page.mouse.down()
    check("按住才刪", lambda: row.is_hidden())
    page.mouse.up()
    d("p .b").click()
    d(".d").focus()
    page.keyboard.down("Enter")
    check("鍵盤也能按住", lambda: row.is_hidden())
    page.keyboard.up("Enter")


def test_submit(demo, page):
    d = demo("submit")
    for on in d.both():
        d(".p").click()
        check("在等", lambda: d(".p").get_attribute("data-s") == "busy")
        check("送出了", lambda: d("p").inner_text() == "已送出")
        page.wait_for_timeout(450)
        ring = d.js(
            "return [q('svg').checkVisibility(), getComputedStyle(q('.tick')).strokeDashoffset];"
        )
        check("圈變成勾", (ring == [True, "0px"]) == on, ring)
        check("可以再按", lambda: d(".p").get_attribute("data-s") is None)


def test_shake(demo):
    d = demo("shake")
    for on in d.both():
        read = d.track("Math.round(box('input').left)", 500)
        d("input").press_sequentially("1234")
        check("晃一下", (moves(read()) > 3) == on)
        check("寫出原因", ("不對" in d("p").inner_text()) == on)
    d("input").press_sequentially("2580")
    check("直接重打就對了", lambda: d("p").inner_text() == "對了")


def test_swap(demo):
    d = demo("swap")
    size = "[box('.x').width, box('.x').height]"
    for on in d.both():
        read = d.track(f"[getComputedStyle(q('.x svg')).opacity, {size}]", 400)
        d(".x").click()
        log = read()
        seen = {v[0] for _, v in log}
        check("交叉淡化", (len(seen) > 2) == on, seen)
        check("寬高不變", len({tuple(v[1]) for _, v in log}) == 1)
        check(
            "結束後完全清晰",
            d.js("return getComputedStyle(q('.x svg:last-child')).filter") in ("blur(0px)", "none"),
        )
        d(".x").click()


# ---------- 從哪來、往哪去 ----------


def test_origin(demo, page):
    d = demo("origin")
    for on in d.both():
        for i in (0, 1):
            read = d.track(f"[box(qq('.m')[{i}]).left, box(qq('.m')[{i}]).right]", 350)
            d(".b").nth(i).click()
            log = [v for _, v in read()]
            b = d(".b").nth(i).bounding_box()
            mid = b["x"] + b["width"] / 2
            left, right = min(v[0] for v in log), max(v[1] for v in log)
            small = min(log, key=lambda v: v[1] - v[0])
            # 縮小時哪一點沒有動，就是從哪裡長出來
            at = left + (small[0] - left) / ((small[0] - left) + (right - small[1])) * (
                right - left
            )
            check("從按鈕長出來", (abs(at - mid) < 6) == on, (at, mid))
        page.keyboard.press("Escape")
        d(".m.open button").first.click()
    d(".b").first.focus()
    page.keyboard.press("Enter")
    check("鍵盤打開後停在第一項", lambda: d.js("return r.activeElement.textContent") == "新增")
    page.keyboard.press("ArrowDown")
    check("方向鍵", d.js("return r.activeElement.textContent") == "開啟")


def test_expand(demo, page):
    d = demo("expand")
    for on in d.both():
        card = d(".c").nth(1).bounding_box()
        read = d.track("!q('.pg').hidden && getComputedStyle(q('.pg')).clipPath", 700)
        d(".c").nth(1).click()
        check("從卡片長出來", (moves(read()) > 5) == on)
        check("填滿", d(".pg").bounding_box()["width"] > card["width"] * 2)
        page.keyboard.press("Escape")
        check("關得掉", lambda: d(".pg").is_hidden() and d(".c").nth(1).is_visible())
        check("焦點回到卡片", d.js("return r.activeElement === qq('.c')[1]"))


def test_gap(demo):
    d = demo("gap")
    for on in d.both():
        read = d.track("box(qq('li').at(-1)).top", 400)
        d(".x").nth(1).click()
        log = read()
        check("滑上來", (moves(log) > 4) == on, moves(log))
        end = log[-1][1]
        check("300ms 內到位", all(abs(v - end) < 1 for t, v in log if t > 380))
        check("剩兩筆", lambda: d("li").count() == 2)
        d(".b").click()


def test_heir(demo, page):
    d = demo("heir")
    for on in d.both():
        d(".x").first.focus()
        page.keyboard.press("Enter")
        at = d.js("return r.activeElement?.getAttribute('aria-label') || ''")
        check("移到下一筆的刪除", (at == "刪除回覆房東") == on, at)
        check("說得出焦點在哪", ("不見" in d("[role=status]").inner_text()) != on)
        d(".x").last.focus()
        page.keyboard.press("Enter")
        at = d.js("return r.activeElement?.textContent || ''")
        check("沒有下一筆就移到放回來", (at == "放回來") == on, at)


def test_line(demo, page):
    d = demo("line")
    for on in d.both():
        d(".t button").first.click()
        page.wait_for_timeout(300)
        read = d.track("box('.t i').left", 400)
        d(".t button").nth(2).click()
        check("滑過去", (moves(read()) > 4) == on)
        a, b = d(".t button").nth(2).bounding_box(), d(".t i").bounding_box()
        check(
            "停在分頁下面", abs(a["x"] + 16 - b["x"]) < 1 and abs(a["width"] - 32 - b["width"]) < 1
        )
    page.keyboard.press("Home")
    check("方向鍵換分頁", "包裝" in d(".v").inner_text())


def test_stagger(demo):
    d = demo("stagger")
    for on in d.both():
        read = d.track("qq('li').map(e => +getComputedStyle(e).opacity)", 600)
        d(".b").click()
        log = read()
        ahead = any(v[0] > v[3] + 0.2 for _, v in log)
        check("一筆接一筆", ahead == on)
        check("最後都看得到", log[-1][1] == [1, 1, 1, 1])


def test_stack(demo, page):
    d = demo("stack")
    for on in d.both():
        for _ in range(4):
            d(".b").click()
        page.wait_for_timeout(400)
        tall, seen = d.js(
            "const L = qq('.z button').filter(e => +getComputedStyle(e).opacity > .5).map(e => box(e)); return [Math.max(...L.map(x => x.bottom)) - Math.min(...L.map(x => x.top)), L.length];"
        )
        check("疊成一疊", (tall < 80 and seen == 3) == on, (tall, seen))
        if on:
            d(".z button").last.click()
            page.wait_for_timeout(400)
            check(
                "點開才全部展開",
                d.js("return Math.max(...qq('.z button').map(e => box(e).bottom)) - box('.z').top")
                > 150,
            )


def test_recede(demo, page):
    d = demo("recede")
    full = d(".pg").bounding_box()["width"]
    for on in d.both():
        d(".b").first.click()
        page.wait_for_timeout(350)
        k = d(".pg").bounding_box()["width"] / full
        check("後面退一步", (abs(k - 0.97) < 0.004) == on, k)
        check("後面變暗", d(".sh").is_visible() == on)
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        check("回到原位", d(".pg").bounding_box()["width"] == full)
        check("焦點回到按鈕", d.js("return r.activeElement === q('.b')"))


def test_theme(demo, page):
    d = demo("theme")
    clip = "getComputedStyle(q('.day')).clipPath"
    for on in d.both():
        read = d.track(clip, 700)
        d(".x").click()
        log = read()
        check("從按鈕擴散", (moves(log) > 5) == on)
        late = [t for t, v in log if v != log[-1][1]]
        check("500ms 內鋪滿", max(late) < 620, late[-1:])
        if on:
            size, x, y = (float(n) for n in re.findall(r"[\d.]+", d.js(f"return {clip}")))
            h, b = d.host.bounding_box(), d(".x").bounding_box()
            check(
                "圓心在按鈕",
                abs(h["x"] + x - b["x"] - 22) < 1 and abs(h["y"] + y - b["y"] - 22) < 1,
            )
            far = max(
                ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
                for cx in (0, h["width"])
                for cy in (0, h["height"])
            )
            check("角落不漏", size >= far - 0.5, (size, far))
        d(".x").click()
        page.wait_for_timeout(600)
    d.js("q('.x').click()")
    page.wait_for_timeout(150)
    d.js("q('.x').click()")
    page.wait_for_timeout(700)
    check("連按兩次以最後一次為準", d(".x").get_attribute("aria-pressed") == "false")
    check("畫面也是", d.js(f"return {clip}").startswith("circle(0px"))


# ---------- 手勢與指標 ----------


def pull(page, box, dx, dy, *, hold=False, steps=8):
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx, y + dy, steps=steps)
    if not hold:
        page.mouse.up()


def test_lift(demo, page):
    d = demo("lift")
    order = "qq('li').map(e => e.textContent).join('')"
    for on in d.both():
        was = d.js(f"return {order}")
        first = d("li").first.bounding_box()
        second = d("li").nth(1).bounding_box()
        pull(page, first, 0, 60, hold=True)
        page.wait_for_timeout(300)
        up = d("li").first.bounding_box()
        check("浮起來", (up["width"] / first["width"] > 1.02) == on, up)
        gone = second["y"] - d("li").nth(1).bounding_box()["y"]
        check("其他項目讓位", (gone > 40) == on, gone)
        page.mouse.up()
        page.wait_for_timeout(300)
        check("換了順序", d.js(f"return {order}") != was)
    d("li").first.focus()
    name = d("li").first.inner_text()
    page.keyboard.press("ArrowDown")
    check("方向鍵也能換", d("li").nth(1).inner_text() == name)


def test_swipe(demo, page):
    d = demo("swipe")
    for on in d.both():
        c = d(".c").first
        room = c.bounding_box()["width"] / d("li").first.bounding_box()["width"]
        check("平時看得到完整內容", (room > 0.98) == on, room)
    pull(page, d(".c").first.bounding_box(), -100, 0)
    page.wait_for_timeout(500)
    d(".a button").first.click()
    check("滑開後按得到", d("p").inner_text() == "已封存：阿哲")
    page.wait_for_timeout(400)
    page.keyboard.press("Tab")
    check("Tab 移到按鈕時自己滑開", d.js("return box('.c').left < box('li').left - 100"))


def test_center(demo, page):
    d = demo("center")
    for on in d.both():
        page.wait_for_timeout(200)
        a, b = (d(".s div").nth(i).bounding_box()["width"] for i in (2, 3))
        check("中間那張比較大", (a > b * 1.1) == on, (a, b))
    d(".x").nth(1).click()
    check("換下一張", lambda: d(".r p").inner_text() == "葡萄")
    check("放大的跟著換", lambda: d(".s div").nth(3).bounding_box()["width"] > 115)
    pull(page, d(".s").bounding_box(), 130, 0)
    check("拖得動", lambda: d(".r p").inner_text() == "霧藍", d(".r p").inner_text)


def test_stretch(demo, page):
    d = demo("stretch")
    shift = "box('ul').top - box('.s').top + q('.s').scrollTop - 1"
    for on in d.both():
        d.js("q('.s').scrollTop = 9999")
        pull(page, d(".s").bounding_box(), 0, -400, hold=True)
        far = abs(d.js(f"return {shift}"))
        check("拉得開，最多 60px", (10 < far <= 60) if on else far < 1, far)
        read = d.track(f"Math.abs({shift})", 700)
        page.mouse.up()
        late = [t for t, v in read() if v > 1]
        check("400ms 內回到原位", not late or max(late) < 480, late[-1:])
    d(".s").hover()
    page.mouse.wheel(0, 500)
    check("滾輪到底時不動", abs(d.js(f"return {shift}")) < 1)


def test_aim(demo, page):
    d = demo("aim")
    for on in d.both():
        first = d(".a button").first.bounding_box()
        page.mouse.move(first["x"] + 20, first["y"] + 22)
        page.wait_for_timeout(50)
        goal = d(".s button").last.bounding_box()
        page.mouse.move(goal["x"] + 30, goal["y"] + 22, steps=24)
        got = d(".s button").first.inner_text()
        check("斜著走不會換掉", (got == "圖片") == on, got)
        page.mouse.move(5, 5)
    row = d(".a button").nth(2).bounding_box()
    page.mouse.move(row["x"] + 60, row["y"] + 22)
    check("停下來就會換", lambda: d(".s button").first.inner_text() == "黑白")


def test_tip(demo, page):
    d = demo("tip")
    for on in d.both():
        page.mouse.move(5, 5)
        page.wait_for_timeout(400)
        d(".x").first.hover()
        page.wait_for_timeout(150)
        check("第一次要等", d(".o.on").count() == 0)
        check("等一下就出現", lambda: d(".o.on").count() == 1)
        d(".x").nth(2).hover()
        page.wait_for_timeout(120)
        said = d(".o").inner_text() if d(".o.on").count() else ""
        check("移到隔壁馬上換", (said == "插入圖片") == on, said)


def test_fan(demo, page):
    d = demo("fan")
    for on in d.both():
        page.mouse.move(5, 5)
        page.wait_for_timeout(350)
        beside = d(".mu").bounding_box()
        d(".a button").first.hover()
        page.wait_for_timeout(350)
        wide = d(".a button").last.bounding_box()["x"] - d(".a button").first.bounding_box()["x"]
        check("攤開", (wide > 170) == on, wide)
        check("旁邊的不動", d(".mu").bounding_box() == beside)
    page.mouse.move(5, 5)
    page.keyboard.press("Tab")
    check("鍵盤移過去也會攤開", lambda: d(".a.open").count() == 1)
    page.keyboard.press("Escape")
    check("Esc 收起", d(".a.open").count() == 0)


# ---------- 節奏 ----------


def test_timing(demo):
    d = demo("timing")
    low, high = next(r for r in RULES if r["id"] == "timing")["times"]["dialog"]
    for on in d.both():
        took = []
        for _ in "開關":
            read = d.track("+getComputedStyle(q('.d')).opacity", 1000)
            d(".b").click()
            log = read()
            took.append(max(t for t, v in log if v != log[-1][1]))
        check("進場在時間表內", (low - 60 <= took[0] <= high + 60) == on, took)
        if on:
            check("離場比較快", took[1] < took[0], took)


def test_often(demo, page):
    d = demo("often")
    for on in d.both():
        read = d.track("getComputedStyle(q('.f')).opacity", 500)
        d(".b").click()
        check("滑鼠點開有過程", moves(read()) > 3)
        d(".b").focus()
        read = d.track("getComputedStyle(q('.f')).opacity", 500)
        page.keyboard.press("Enter")
        check("鍵盤直接到位", (moves(read()) <= 2) == on)


def test_press(demo):
    d = demo("press")
    solid = "s => getComputedStyle(s).backgroundColor !== 'rgba(0, 0, 0, 0)'"
    for on in d.both():
        d(".c button").nth(1).click()
        check("選得到", d(".c button").nth(1).get_attribute("aria-pressed") == "true")
        check("導覽有凹槽", d(".n").evaluate(solid) == on)
        check("篩選每顆都有底", all(b.evaluate(solid) for b in d(".c button").all()) == on)
        d(".c button").nth(0).click()


def test_tally(demo):
    d = demo("tally")
    solid = "s => getComputedStyle(s).backgroundColor !== 'rgba(0, 0, 0, 0)'"
    for on in d.both():
        d(".c button").nth(2).click()
        check("選得到", d(".c button").nth(2).get_attribute("aria-pressed") == "true")
        tags = d(".c span").all()
        check("數量有自己的底", all(t.evaluate(solid) for t in tags) == on)
        small = "s => parseFloat(getComputedStyle(s.parentNode).fontSize) - parseFloat(getComputedStyle(s).fontSize)"
        check("字小 2px", all(t.evaluate(small) >= 2 for t in tags) == on)
        d(".c button").nth(0).click()


def test_scroll(demo):
    d = demo("scroll")
    for on in d.both():
        wide = d.js("return getComputedStyle(q('.k'), '::-webkit-scrollbar').width")
        check("細細一條", (wide == "10px") == on, wide)
        d(".k").evaluate("e => e.scrollTo(0, 90)")
        check("捲得動", d(".k").evaluate("e => e.scrollTop") == 90)


def test_footer(demo):
    d = demo("footer")
    for on in d.both():
        shown = [b for b in d(".b").all() if b.is_visible()]
        check("只留一件主要的事", (len(shown) == 1) == on, len(shown))


def test_reason(demo):
    d = demo("reason")
    for on in d.both():
        b = d(".b")
        check("沒填也能按", b.is_enabled() == on)
        if on:
            b.click()
            check("指出少了什麼", lambda: d(".m").inner_text() == "還沒填收件人")
            check("游標移過去", d.js("return r.activeElement === q('input')"))
        d("input").fill("王小明")
        b.click()
        check("填了就送出", lambda: d(".m").inner_text() == "訂單送出了")


def test_save(demo):
    d = demo("save")
    for on in d.both():
        d(".sw").click()
        d("input").fill("山城店")
        check("開關馬上說存好了", (d(".a").inner_text() == "已儲存") == on)
        d(".re").click()
        check("開關留得住", (d(".sw").get_attribute("aria-checked") == "true") == on)
        check("文字沒按儲存就不留", d("input").input_value() == "河岸店")
        d("input").fill("山城店")
        d(".sv").click()
        d(".re").click()
        check("按了儲存才留", d("input").input_value() == "山城店")


def test_tell(demo, page):
    d = demo("tell")
    for on in d.both():
        d(".x").click()
        check("打勾看得到", d(".x").get_attribute("aria-pressed") == "true")
        check("看得到結果就不說", d(".m.up").count() == (0 if on else 1))
        d(".b").click()
        check("看不到結果才說", lambda: "寄出去了" in d(".m.up").inner_text())


def test_partial(demo):
    d = demo("partial")
    for on in d.both():
        d(".b").click()
        check("訂單還在", d(".k strong").first.is_visible() == on)
        check("導覽還在", d(".nav").is_visible() == on)
        if on:
            check("說讀不到，不寫 0", "暫時讀不到" in d(".s").inner_text())
            check("數量收起來", not d(".nav i").is_visible())
        d(".b").click()
        check("修好就回來", d(".nav i").is_visible() and "3 項" in d(".s").inner_text())


def test_together(demo, page):
    d = demo("together")
    for on in d.both():
        read = d.track("qq('.d>*').map(e => +getComputedStyle(e).opacity)", 1200)
        d(".o").click()
        d.js("q('.u').click()")
        log = read()
        check("內容本來就在", all(v == [1, 1, 1] for _, v in log) == on)
        check("最後都看得到", log[-1][1] == [1, 1, 1])
        check("出現的當下就能點", d(".u").inner_text() == "已復原")
        d(".o").click()
        page.wait_for_timeout(220)
        check("離場一起走", d(".d").is_hidden() == on)
        page.wait_for_timeout(500)


# ---------- 收藏頁 ----------


def test_page(page, site, clip):
    page.goto(f"{site}/#rules")
    page.wait_for_selector("[data-rule=concentric] .rs[data-on]")
    check("全部列出", page.locator(".rk").count() == len(RULES))
    check("說明用同一份", RULES[0]["say"] in page.inner_text("[data-rule=concentric]"))
    page.click("[data-rule=concentric] [data-v='0']")
    check("切一條", page.locator("[data-rule=concentric] .rs[data-on]").count() == 0)
    check("別條不變", page.locator("[data-rule=four] .rs[data-on]").count() == 1)
    page.click(".ra [data-v='0']")
    page.locator("[data-rule=often]").scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('[data-rule=often] .rs').shadowRoot")
    check("還沒捲到的也切好了", page.locator("[data-rule=often] .rs[data-on]").count() == 0)
    page.click("#rules [data-g=節奏]")
    check("分類", page.locator(".rk:visible").count() == sum(r["kind"] == "節奏" for r in RULES))
    page.click("[data-rule=often] [data-go=menu]")
    check("連到元件", lambda: page.inner_text("#dt") == "選單")
    page.keyboard.press("Escape")
    page.click("#rules [data-all]")
    check("整份複製", lambda: all(r["say"] in clip() for r in RULES))


def test_leaving_while_a_demo_plays(demo, page):
    """示範播到一半切到別頁，安靜停下來，不丟錯。"""
    demo("firstline")
    page.evaluate("() => { window.done = 0; demo.play().then(() => { done = 1; }); }")
    page.wait_for_timeout(700)
    page.evaluate("document.querySelector('#s').style.display = 'none'")
    page.wait_for_function("window.done", timeout=3000)


@pytest.mark.parametrize(
    ("id_", "pressing"),
    [("hold", "q('.d.go')"), ("friction", "q('.h').style.getPropertyValue('--p') > 0")],
)
def test_leaving_cancels_a_press(demo, page, id_, pressing):
    """「按住刪除」按到一半切走，不會在背景真的刪掉。"""
    d = demo(id_)
    d.set(True)
    page.evaluate("() => { demo.play(); }")
    page.wait_for_function(
        f"() => {{ const q = s => document.querySelector('#s').shadowRoot.querySelector(s); return {pressing}; }}"
    )
    page.evaluate("document.querySelector('#s').style.display = 'none'")
    page.wait_for_timeout(1200)
    said = page.evaluate("document.querySelector('#s').shadowRoot.querySelector('p').textContent")
    check("沒有刪掉", "刪掉了" not in said and "已刪除" not in said, said)


@pytest.mark.parametrize(
    ("id_", "sel", "said"), [("hold", ".d", "刪掉了"), ("friction", ".h", "已刪除")]
)
def test_taking_over_a_press(demo, page, id_, sel, said):
    """示範正按著時自己按下去：示範停下，自己按滿時間照樣完成。"""
    d = demo(id_)
    d.set(True)
    box = d(sel).bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    log = "() => { window.down = 0; document.querySelector('#s').shadowRoot.addEventListener('pointerdown', () => down++, true); demo.play(); }"
    page.evaluate(log)
    page.wait_for_function("() => down" if id_ == "hold" else "() => document.querySelector('#s').shadowRoot.querySelector('.h').style.getPropertyValue('--p') > .1", timeout=8000)  # fmt: skip
    page.mouse.move(x, y)
    page.mouse.down()
    page.wait_for_timeout(1100)
    page.mouse.up()
    text = "document.querySelector('#s').shadowRoot.querySelector('p[role=status]').textContent"
    check("自己的有完成", lambda: said in page.evaluate(text), lambda: page.evaluate(text))


@pytest.mark.parametrize("calm", ["no-preference", "reduce"])
def test_taking_over_starts_the_bar_from_zero(demo, page, calm):
    """接手按住時，進度條從零開始填，填滿就是真的按滿了；減少動態時也一樣。"""
    page.emulate_media(reduced_motion=calm)
    d = demo("hold")
    d.set(True)
    bar = "new DOMMatrix(getComputedStyle(document.querySelector('#s').shadowRoot.querySelector('.d'), '::before').transform).a"
    press = "id => document.querySelector('#s').shadowRoot.querySelector('.d').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: id, button: 0 }))"
    page.evaluate(press, 77)
    page.wait_for_function(f"{bar} > .5")
    now = page.evaluate(f"id => {{ ({press})(id); return {bar}; }}", 1)
    check("從頭開始", now < 0.05, now)
    half = page.evaluate(f"() => new Promise(r => setTimeout(() => r({bar}), 200))")
    check("照時間走", 0.05 < half < 0.95, half)


def test_exception(demo):
    d = demo("exception")
    solid = "e => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'"
    for on in d.both():
        tags = [t.inner_text() for t in d("li em").all() if t.evaluate(solid)]
        check("只有晚了的有底色", (tags == ["晚了兩天"]) == on, tags)


def test_rowlink(demo):
    d = demo("rowlink")
    for on in d.both():
        d("li span").nth(2).click()
        check("點名字就打開", ("打開了" in d("p").inner_text()) == on, d("p").inner_text())
        d("li button").first.click()
        check("按鈕都能用", "春季陶藝展" in d("p").inner_text())


def test_inplace(demo):
    d = demo("inplace")
    for on in d.both():
        d(".go").click()
        d.page.wait_for_timeout(350)
        check("原本那一頁讓開", d(".one").is_visible() != on)
        d(".two input").fill("4242")
        d(".bk").click()
        d.page.wait_for_timeout(350)
        check(
            "返回看得到原本那頁",
            d(".one").is_visible() and d(".two input").input_value() == "4242",
        )


def test_echo(demo):
    d = demo("echo")
    for on in d.both():
        text = [t.inner_text() for t in d("p").all() if t.is_visible()]
        check("只剩有新資訊的那一句", (text == ["每月一封，信裡隨時可以取消。"]) == on, text)


def test_edge(demo):
    d = demo("edge")
    for on in d.both():
        got = d.js("const s = getComputedStyle(q('figure svg')); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]")  # fmt: skip
        want = ["solid", "1px", "-1px", "rgba(0, 0, 0, 0.1)"]
        check("一圈黑 10%", (got == want) == on, got)


def test_firstline(demo):
    d = demo("firstline")
    off = next(r for r in RULES if r["id"] == "firstline")["check"]["off"]
    for on in d.both():
        gaps = d.js(
            "return qq('li').map(li => { const r2 = document.createRange(); r2.selectNodeContents(li.querySelector('b')); const f = r2.getClientRects()[0], mid = b => (b.top + b.bottom) / 2; return [...li.querySelectorAll('input,.n')].map(c => Math.abs(mid(box(c)) - mid(f))); }).flat()"
        )
        check("都對齊第一行", (max(gaps) <= off) == on, gaps)


def test_even(demo):
    d = demo("even")
    for on in d.both():
        d.page.wait_for_timeout(100)
        gaps = [t.inner_text() for t in d("i").all()]
        check("每一段一樣", (len(set(gaps)) == 1) == on, gaps)
