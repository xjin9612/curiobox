"""收藏頁：規範切換看得出差別、圖塊跟著內容長、每一頁都撐滿、能按的看得出來。"""

import io
import re

import pytest
from conftest import ROOT
from PIL import Image, ImageChops
from support import check
from test_rules import RULES
from test_rules import demo as demo

IDS = [r["id"] for r in RULES]


# 差別只有 120 毫秒的淡入淡出，電腦忙時兩張截圖之間就演完了，放慢來拍
BRIEF = {"swap"}


def shots(page, times=14):
    """演的過程隔一段拍一張；只留明暗。"""
    out = []
    for _ in range(times):
        out.append(Image.open(io.BytesIO(page.locator("#s").screenshot())).convert("L"))
        page.wait_for_timeout(60)
    return out


def apart(a, b):
    """兩張圖有幾個點明顯不同。"""
    return sum(ImageChops.difference(a, b).histogram()[24:])


@pytest.mark.parametrize("id_", IDS)
def test_switch_shows_a_difference(demo, page, id_):
    """切到「沒做」和「有做」各演一次，過程或結果一定要看得出不一樣，也要寫出現在是什麼狀況。"""
    d = demo(id_)
    off, on = page.evaluate("i => RULESHOWS[i].slice(0, 2)", id_)
    check("兩句說明不一樣", off != on and 5 <= len(off) <= 28 and 5 <= len(on) <= 28, (off, on))
    seen = []
    cdp = page.context.new_cdp_session(page)
    for state in (False, True):
        d.set(state)
        if id_ in BRIEF:
            cdp.send("Animation.enable")
            cdp.send("Animation.setPlaybackRate", {"playbackRate": 0.15})
        page.evaluate("() => { window.done = 0; demo.play().then(() => { done = 1; }); }")
        frames = shots(page)
        page.wait_for_function("window.done", timeout=12000)
        page.wait_for_timeout(200)
        seen.append([*frames, *shots(page, 1)])
        page.reload()
        page.wait_for_function("typeof demo === 'object'")
    off, on = seen
    # 過程裡的每一張，跟另一種做法最像的那一張比
    far = max(max(min(apart(a, b) for b in y) for a in x) for x, y in ((off, on), (on, off)))
    check("看得出差別", far > 60, far)


def test_every_rule_has_a_show(page, demo):
    demo("press")
    check("每一條都有說明", page.evaluate("Object.keys(RULESHOWS).sort()") == sorted(IDS))


def test_my_hand_stops_the_show(demo, page):
    d = demo("tabular")
    page.evaluate("() => { window.done = 0; demo.play().then(() => { done = 1; }); }")
    page.wait_for_timeout(700)
    d("button").click()
    held = d(".t span").inner_text()
    page.wait_for_timeout(3000)
    check("自己按停之後，示範不再插手", d(".t span").inner_text() == held, held)


def test_switching_a_card_replays_it(page, site):
    page.goto(f"{site}/#rules")
    card = page.locator("[data-rule=tell]")
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(600)
    check("寫出現在的樣子", "不說" in card.locator(".now").inner_text())
    card.locator("[data-v='0']").click()
    check("換一句", "再講一次" in card.locator(".now").inner_text())
    check("自己演一次", lambda: card.locator(".k.done").count() == 1)
    card.locator("[data-play]").click()
    check("再演一次會重來", lambda: card.locator(".k.done").count() == 0)
    check("又演完", lambda: card.locator(".k.done").count() == 1)
    page.locator("[data-g='*']").click()
    shown = page.locator(".rk:visible").count()
    check("只看每一頁都要的", shown == sum(bool(r.get("base")) for r in RULES), shown)


@pytest.mark.parametrize("mode", ["ui", "look", "style", "example", "rule"])
@pytest.mark.parametrize("width", [1440, 1980, 2400])
def test_pages_use_the_whole_width(open_page, site, mode, width):
    page = open_page(viewport={"width": width, "height": 900})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    page.locator(f"#mode [data-m={mode}]").click()
    left, right = page.locator("main").evaluate(
        "m => { const s = getComputedStyle(m), r = m.getBoundingClientRect(); return [r.left + parseFloat(s.paddingLeft), innerWidth - r.right + parseFloat(s.paddingRight)]; }"
    )
    check("左右留白不超過 4%", max(left, right) <= width * 0.04 + 12, (left, right))
    check("沒有橫向捲動", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))


GROW = """async ids => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), bad = [];
  for (const id of ids) {
    const card = document.querySelector(`[data-id=${id}]`), s = card.querySelector('.stage'); card.scrollIntoView({ block: 'center' }); for (let i = 0; i < 40 && !s.firstElementChild?.root; i++) await wait(50); await wait(300);
    const h = s.firstElementChild; for (let i = 0; i < 4; i++) { const b = [...h.root.querySelectorAll('button')].filter(x => !x.disabled && !x.closest('[popover],dialog') && x.checkVisibility())[i]; if (!b) break; b.click(); await wait(450); h.root.querySelectorAll('dialog[open]').forEach(d => d.close()); h.root.querySelectorAll(':popover-open').forEach(d => d.hidePopover()); if (s.scrollHeight - s.clientHeight > 4 && getComputedStyle(s).overflowY !== 'hidden') bad.push(`${id} 冒出捲軸`); }
    const r = card.getBoundingClientRect(), hit = [...document.querySelectorAll('.card')].find(c => { if (c === card || c.hidden || !c.offsetHeight) return false; const q = c.getBoundingClientRect(); return q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; }); if (hit) bad.push(`${id} 蓋到 ${hit.dataset.id}`);
  }
  return bad;
}"""


def test_tiles_grow_with_their_content(open_page, site):
    page = open_page(viewport={"width": 1440, "height": 900})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    bad = page.evaluate(GROW, ["agents", "plan", "autonomy", "feedback", "globe", "viewswitch", "message", "commits", "seats", "wallet", "callout"])  # fmt: skip
    check("圖塊跟著長高，不冒捲軸也不蓋到別人", not bad, bad)


def test_nav_and_filters_look_pressable(page, site):
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    solid = "e => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'"
    check("導覽有凹槽", page.locator("#mode").evaluate(solid))
    check("選中的浮起來", page.locator("#mode [aria-pressed=true]").evaluate("e => getComputedStyle(e).boxShadow !== 'none'"))  # fmt: skip
    chips = page.locator("#kinds [data-k]")
    check("分類每顆都有底", all(c.evaluate(solid) for c in chips.all()))
    first = chips.nth(2)
    first.hover()
    first.click()
    ink, ground = first.evaluate("e => { const s = getComputedStyle(e); return [s.color, s.backgroundColor]; }")  # fmt: skip
    check("選中又滑過時字還看得到", ink != ground, (ink, ground))
    check("後面還有時有箭頭", page.locator("#kinds .go.z button").is_visible())
    page.locator("#kinds .go.z button").click()
    check("按了往後捲", lambda: page.evaluate("document.querySelector('#kinds>div').scrollLeft") > 200)  # fmt: skip


def test_footer_copies_the_sentence(open_page, site):
    page = open_page(viewport={"width": 1440, "height": 900})
    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    page.locator("#ask").click()
    told = page.locator("#askt").inner_text()
    check("複製的就是看到的", lambda: page.evaluate("navigator.clipboard.readText()") == told, told)


def test_counts_are_tags(page, site):
    page.set_viewport_size({"width": 1700, "height": 1000})
    for hash_, names in {
        "": "#mode,#kinds",
        "#looks": ".lz",
        "#styles": ".gh,#uses",
        "#rules": ".lz",
    }.items():
        page.goto(f"{site}{hash_}")
        page.wait_for_selector(":root[data-ready]")
        page.wait_for_function(
            "n => [...document.querySelectorAll(`:is(${n}) span`)].some(e => e.checkVisibility())",
            arg=names,
        )
        flat = page.evaluate(
            """names => [...document.querySelectorAll(`:is(${names}) span`)].filter(e => e.checkVisibility() && /^\\d+$/.test(e.textContent)).filter(e => { const s = getComputedStyle(e), p = getComputedStyle(e.parentNode); return s.backgroundColor === 'rgba(0, 0, 0, 0)' || parseFloat(p.fontSize) - parseFloat(s.fontSize) < 2; }).map(e => e.parentNode.textContent)""",
            names,
        )
        check(f"{hash_ or '#components'} 的數量是小標籤", not flat, flat)


@pytest.mark.parametrize("width", [1100, 1700, 2300])
def test_kinds_fill_the_wall(page, site, width):
    """一類的元件不多，寬的旁邊不能空出一整欄。"""
    page.set_viewport_size({"width": width, "height": 1000})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    bad = []
    for i in range(2, page.locator("#kinds [data-k]").count()):
        tab = page.locator("#kinds [data-k]").nth(i)
        tab.evaluate("b => b.click()")
        page.wait_for_timeout(150)
        empty = page.evaluate(
            """() => { const g = document.querySelector('#grid').getBoundingClientRect(), cards = [...document.querySelectorAll('.card:not([hidden])')].map(c => c.getBoundingClientRect()), n = +getComputedStyle(document.querySelector('#grid')).getPropertyValue('--n'), end = Math.max(...cards.map(r => r.bottom)) - g.top;
              const used = cards.reduce((t, r) => t + r.width * r.height, 0); return cards.length < n * 2 ? 0 : 1 - used / (g.width * end); }"""
        )
        if empty > 0.35:
            bad.append((tab.get_attribute("data-k"), round(empty, 2)))
    check("空的地方不超過三成五", not bad, bad)


POPS = """async ids => {
  const bad = [], wait = ms => new Promise(r => setTimeout(r, ms)); let seen = 0;
  // 直接跳到開好的樣子再量；機器忙的時候畫面更新很慢，等時間不準
  const still = async p => { p.getAnimations().forEach(a => a.finish()); for (let i = 0; i < 40 && getComputedStyle(p).transform !== 'none'; i++) await wait(80); return p.getBoundingClientRect(); };
  for (const id of ids) {
    const card = document.querySelector(`.card[data-id=${id}]`); card.scrollIntoView({ block: 'center' }); let e; for (let i = 0; i < 100 && !(e = card.querySelector('.stage>*'))?.root; i++) await wait(50);
    await wait(60);
    for (const t of [...e.root.querySelectorAll('[aria-haspopup],[aria-expanded],[role=combobox]')].filter(x => x.offsetWidth && !x.disabled && !x.closest('[popover]')).slice(0, 4)) {
      t.focus(); t.click(); await wait(60); const p = e.root.querySelector('[popover]:popover-open'); if (!p) continue;
      const r = await still(p), a = t.getBoundingClientRect(), host = e.getBoundingClientRect(), gap = Math.max(r.top - a.bottom, a.top - r.bottom); seen++;
      const fits = Math.max(a.top, innerHeight - a.bottom) > r.height + 14, held = r.left < 10 || r.right > innerWidth - 10, off = Math.min(...[a, host].flatMap(b => [r.left - b.left, r.right - b.right]).map(Math.abs), Math.abs(r.left + r.right - a.left - a.right) / 2);
      if (fits && (gap < -1 || gap > 16) || !held && off > 24) bad.push([id, '上下', Math.round(gap), '左右', Math.round(off)]);
      if (r.left < -1 || r.right > innerWidth + 1) bad.push([id, '超出畫面']); p.hidePopover(); await wait(30); break;
    }
  }
  return [seen, bad];
}"""
# agenda 的浮層貼著行程，不是按鈕，在 test_agenda.py 測
POPPING = sorted(
    f.stem
    for d in ("components", "effects")
    for f in (ROOT / d).glob("*.js")
    if f.stem not in {"ui", "core", "agenda"}
    and re.search(r" popover[ >=]", text := f.read_text(encoding="utf-8"))
    and re.search(r"aria-haspopup|aria-expanded|combobox", text)
)


@pytest.mark.parametrize("part", range(3))
@pytest.mark.parametrize("width", [1650, 1100])
def test_popovers_sit_by_their_button(open_page, site, width, part):
    """浮層貼著打開它的那個元素，圖塊多寬都一樣。"""
    page = open_page(viewport={"width": width, "height": 980})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    seen, bad = page.evaluate(POPS, POPPING[part::3])
    check("有量到", seen >= 3, seen)
    check("浮層都貼著", not bad, bad)


def test_edge_scenes_fill_their_tile(open_page, site):
    page = open_page(viewport={"width": 1650, "height": 980})
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    for id_ in ("turntable", "planet", "halftone", "cord"):
        card = page.locator(f".card[data-id={id_}]")
        card.scroll_into_view_if_needed()
        gap = lambda c=card: c.evaluate("c => { const s = c.querySelector('.stage'), o = s.firstElementChild?.shadowRoot?.querySelector('.o'); return o ? s.getBoundingClientRect().bottom - o.getBoundingClientRect().bottom : 999; }")  # noqa: E731  # fmt: skip
        check(f"{id_} 下面沒有露出一截", lambda: gap() <= (36 if id_ == "cord" else 1), gap)


@pytest.mark.parametrize("width", [280, 340, 520, 620, 760])
def test_no_tile_left_alone(open_page, site, width):
    """排成格子時最後一列不留單獨一個。"""
    page = open_page(viewport={"width": 900, "height": 900})
    scripts = "".join(f"<script src={f}></script>" for f in ("effects/core.js", "components/ui.js", "components/envelope.js", "components/spotlight.js", "components/kvlist.js"))  # fmt: skip
    page.route("**/_even.html", lambda r: r.fulfill(body=f"<!doctype html><meta charset=utf-8><div style='width:{width}px'><curio-envelope style='max-width:none'></curio-envelope><curio-spotlight style='max-width:none'></curio-spotlight><curio-kvlist style='max-width:none'></curio-kvlist></div>{scripts}", content_type="text/html"))  # fmt: skip
    page.goto(f"{site}/_even.html")
    page.wait_for_timeout(200)
    rows = page.evaluate(
        """() => [['envelope', '.g'], ['spotlight', '.grid'], ['kvlist', 'dl']].map(([n, s]) => { const r = {}; for (const k of document.querySelector('curio-' + n).root.querySelector(s).children) { const y = k.offsetTop; r[y] = (r[y] || 0) + 1; } return [n, Object.values(r)]; })"""
    )
    check("最後一列不落單", all(len(set(r)) == 1 for _, r in rows), rows)
