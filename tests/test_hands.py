"""真的用滑鼠操作後的樣子：選中又滑到時看得到字、拖起來看得清楚、內容變少時標題不跳、做完可以重來。"""

import re

import pytest
from conftest import ROOT, files_of
from support import check
from test_data import blank as blank
from test_edge import put as put

# 元件自己的底色和字色差多少，底色畫在 ::before 時看 ::before；自己沒有底色的（後面另外墊著一塊）不算
FAINT = """() => {
  const bad = [], cv = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }), wait = ms => new Promise(r => setTimeout(r, ms));
  const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const up = n => n.assignedSlot || n.parentElement || n.getRootNode().host;
  window.faint = n => { const s = getComputedStyle(n), pre = getComputedStyle(n, '::before'), full = pre.content !== 'none' && pre.position === 'absolute' && parseFloat(pre.width) >= n.clientWidth - 1 && parseFloat(pre.height) >= n.clientHeight - 1 && pre.opacity === '1' && rgb(pre.backgroundColor)[3] > 250, own = rgb((full ? pre : s).backgroundColor); if (!own[3] || s.backgroundImage !== 'none') return 99; let base = [255, 255, 255]; for (let x = up(n); x; x = up(x)) { const c = rgb(getComputedStyle(x).backgroundColor); if (c[3] > 250) { base = c; break; } } const k = own[3] / 255, back = [0, 1, 2].map(i => own[i] * k + base[i] * (1 - k)), [a, b] = [lum(rgb(s.color)), lum(back)].sort((x, y) => y - x); return (a + .05) / (b + .05); };
}"""
PICKED = "[aria-pressed],[role=radio],[role=tab],[role=option],[aria-checked]"
NTH = "(e, [q, i]) => { const n = [...e.root.querySelectorAll(q)].filter(n => n.offsetWidth && !n.disabled && !n.closest('[popover],dialog') && n.textContent.trim())[i]; if (!n) return null; window.at = n; const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 24)]; }"
NAMES = sorted(
    f.stem
    for f in (ROOT / "components").glob("*.js")
    if f.stem != "ui" and re.search(r"aria-(pressed|checked|selected)|role=.(tab|radio|option)", f.read_text(encoding="utf-8"))
)  # fmt: skip


@pytest.mark.parametrize("scheme", ["light", "dark"])
@pytest.mark.parametrize("part", range(4))
def test_picked_stays_readable_under_the_mouse(open_page, site, scheme, part):
    """點了以後游標還停在上面，字要看得到。"""
    page = open_page(viewport={"width": 760, "height": 900})
    body = f"<!doctype html><meta charset=utf-8><style>:root{{--curio-scheme:{scheme};color-scheme:{scheme}}}body{{margin:24px;background:{'#fff' if scheme == 'light' else '#16181f'}}}</style>"
    names = NAMES[part::4]
    scripts = ["effects/core.js", "components/ui.js", *files_of(*names)]
    body += "".join(f"<script src={f}></script>" for f in scripts) + "<main></main>"
    page.route("**/_hands.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_hands.html")
    page.evaluate(FAINT)
    bad, seen = [], 0
    for name in names:
        page.evaluate("n => document.querySelector('main').replaceChildren(document.createElement('curio-' + n))", name)  # fmt: skip
        host = page.locator(f"main>curio-{name}")
        page.wait_for_timeout(120)
        for i in range(3):
            spot = host.evaluate(NTH, [PICKED, i])
            if not spot or spot[1] > 880:
                continue
            page.mouse.click(*spot)
            page.wait_for_timeout(200)
            seen += 1
            got = host.evaluate(
                f"(e, a) => ({NTH})(e, a) ? (at.getAnimations().forEach(a => a.finish()), faint(at)) : 99",
                [PICKED, i],
            )
            if got < 2.5:
                bad.append((name, i, round(got, 1)))
    check("有量到", seen > 15, seen)
    check("選中的字看得到", not bad, bad)


def test_tiles_stay_under_the_header(open_page, site):
    """捲動時圖塊裡疊得再高的東西，都在頁首與分類列底下。"""
    page = open_page(viewport={"width": 1440, "height": 900})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    # 排在最後一列的也要捲得到最上面
    page.add_style_tag(content="main{padding-bottom:900px}")
    for id_ in ("deck", "avatars", "kanban", "preview"):
        stage = page.locator(f".card[data-id={id_}] .stage")
        stage.scroll_into_view_if_needed()
        page.wait_for_function(
            "i => document.querySelector(`.card[data-id=${i}] .stage>*`)?.shadowRoot", arg=id_
        )
        page.wait_for_timeout(500)
        middle = "s => { const b = document.querySelector('#kinds').getBoundingClientRect(), r = s.getBoundingClientRect(); return r.top + r.height / 2 - (b.top + b.height / 2); }"
        stage.evaluate(f"s => scrollBy({{ top: ({middle})(s), behavior: 'instant' }})")
        page.wait_for_timeout(100)
        check(f"{id_} 捲到分類列後面", abs(stage.evaluate(middle)) < 3)
        over = stage.evaluate(
            "s => { const b = document.querySelector('#kinds').getBoundingClientRect(), q = s.getBoundingClientRect(), out = []; for (let x = q.left + 8; x < q.right - 8; x += 12) if (s.contains(document.elementFromPoint(x, b.top + b.height / 2))) out.push(Math.round(x)); return out; }"
        )
        check(f"{id_} 沒有蓋到分類列", not over, over)


def test_title_stays_and_tile_can_start_over(open_page, site):
    page = open_page(viewport={"width": 1440, "height": 900})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    card = page.locator(".card[data-id=dismiss]")
    card.scroll_into_view_if_needed()
    again = card.locator("[data-r]")
    first = card.locator("curio-dismiss li").first
    first.wait_for()
    page.wait_for_timeout(500)
    top = first.bounding_box()["y"]
    card.hover()
    check("還沒玩就沒有重來", not again.is_visible())
    for _ in range(3):
        card.locator("curio-dismiss .x").first.click()
        page.wait_for_timeout(400)
    foot = card.locator("curio-dismiss .f").bounding_box()["y"]
    check("收掉以後從上面開始排，不跳到中間", abs(foot - top) < 4, (foot, top))
    again.click()
    check("重來就恢復原樣", lambda: card.locator("curio-dismiss li").count() == 3)
    check("按完收起來", lambda: not again.is_visible())


@pytest.mark.parametrize(
    ("name", "grab"), [("sortable", "li"), ("kanban", ".k"), ("dash", "[class*=mv]")]
)
def test_lifted_card_is_readable(open_page, site, name, grab):
    """淺色時拖起來的卡片不能是深底深字。"""
    page = open_page(viewport={"width": 1650, "height": 1000})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    page.evaluate(FAINT)
    host = page.locator(f".card[data-id={name}] curio-{name}")
    page.locator(f".card[data-id={name}]").evaluate("c => c.scrollIntoView({ block: 'center' })")
    host.locator(grab).first.wait_for()
    page.wait_for_timeout(500)
    box = host.locator(grab).first.bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 20, y + 30, steps=5)
    lifted = lambda: host.evaluate("e => { const n = e.root.querySelector('.up'); return n && faint(n.querySelector(':scope>.p') || n); }")  # noqa: E731  # fmt: skip
    check("拖起來了，字看得清楚", lambda: (lifted() or 0) > 4.5, lifted)
    page.mouse.up()


def test_tour_words_are_readable_in_light(put):
    _, host, _ = put("tour", "<style>:root{--curio-scheme:light;color-scheme:light}</style><curio-tour></curio-tour>")  # fmt: skip
    host.locator(".go").click()
    ink, ground = host.evaluate("e => { const s = getComputedStyle(e.root.querySelector('.t')); return [s.color, s.backgroundColor]; }")  # fmt: skip
    check("淺底深字", ground == "rgb(255, 255, 255)" and ink != ground, (ink, ground))
    host.locator("[data-t]", has_text="新增").click()
    check("還沒照到的，按了不說對", "對，就是這樣" not in host.locator("p").inner_text())
    host.locator("[data-t]").first.click()
    check("照到的才說對", lambda: "對，就是這樣" in host.locator("p").inner_text())


def test_finished_plan_runs_again(put):
    page, host, _ = put("plan")
    host.evaluate("e => { e.items = [{ id: 'a', name: '一' }, { id: 'b', name: '二' }]; window.ran = []; e.run = async s => { ran.push(s.id); }; }")  # fmt: skip
    go = host.locator(".go")
    go.click()
    check(
        "做完了可以再跑", lambda: go.inner_text() == "再跑一次" and go.is_enabled(), go.inner_text
    )
    check("做完的鎖住，也不會停在上面", host.evaluate("e => [...e.root.querySelectorAll('.t textarea')].every(i => i.readOnly && i.tabIndex < 0)"))  # fmt: skip
    go.click()
    check(
        "從頭跑一遍", lambda: page.evaluate("ran.join('')") == "abab", lambda: page.evaluate("ran")
    )


def test_stopped_answer_hides_half_a_table(put):
    _, host, _ = put("stream")
    host.evaluate("e => { e.text = '先看結果。\\n\\n| 時段 | 回應 |'; }")
    host.evaluate("e => { e.redraw(); clearTimeout(); e.push('先看結果。\\n\\n| 時段 | 回'); }")
    host.locator(".st").click()
    check("沒有露出表格符號", lambda: "|" not in host.locator(".md").inner_text(), host.locator(".md").inner_text)  # fmt: skip


def test_one_focus_ring_is_enough(put):
    """外框有焦點樣式時，裡面的輸入框不另外畫一圈。"""
    for name in ("money", "password", "tags"):
        _, host, _ = put(name)
        host.locator("input").first.focus()
        ring = host.locator("input").first.evaluate("e => getComputedStyle(e).outlineStyle")
        check(f"{name} 只有外框", ring == "none", ring)
