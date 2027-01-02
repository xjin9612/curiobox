"""壓力測試：每個元件灌一次最糟的資料，字不能跑出去、不能互相蓋住，也不能出現算不出來的數字。"""

import pytest
from conftest import files_of
from support import check
from test_data import CASES, IMG
from test_rule_check import DATA, groups

# 示範資料的樣子：字串換成最糟的字，數字換成最糟的數字，結構不變
SHAPES = {
    **{name: data for name, (data, *_) in CASES.items()},
    "choice": {"items": [["電子郵件", "每天一封"], ["簡訊", "即時", "off"]]},
    "kpi": {"data": [3, 5, 4, 8]},
    "code": {"text": "第一行\n第二行"},
    "json": {"data": {"order": {"id": 2041, "items": [{"name": "手沖濾杯", "price": 680}]}}},
    "cart": {"items": [["手沖濾杯", 680, IMG], ["磨豆罐", 420]]},
    "tabs": {"items": [["總覽", {"badge": 3}], ["活動", {}], ["成員", {}]]},
    "command": {"items": [["新增筆記", "N"], ["搜尋檔案", "F"]]},
    "menu": {"items": [["重新命名", "edit", "R"], "-", ["刪除", "trash", "", "danger"]]},
    "steps": {"data": [["尺寸", ["小份", "大份"]], ["顏色", ["霧黑", "雲白"]]]},
    "table": {"data": {"head": ["服務", "一月"], "rows": [["觀測站", 128], ["論壇", 86]]}},
    "sortable": {"items": ["確認規格", "寫測試", "更新文件"]},
    "heatmap": {"data": [3, 5, 2, 8]},
    "bars": {"data": [["週一", 42], ["週二", 58], ["週三", 51]]},
    "longlist": {"items": ["安平", "白河", "大安"]},
    "video": {"items": [["開場", 0], ["訪談", 12]]},
    "datatable": {
        "data": [["觀測站", "小安", 0, 212], ["論壇", "阿明", 1, 75]],
        "labels": {"head": ["名稱", "負責人", "狀態", "用量"], "states": ["正常", "注意", "停用"]},
    },
    "series": {"data": [["營收", "#9cc4ff", [3, 5, 4]]], "labels": ["一月", "二月", "三月"]},
    "trace": {"data": [["查錯誤", 0, 0, 6.4, "輸入甲", "輸出乙"], ["規劃", 1, 0, 0.7, "甲", "乙"]]},
    "thread": {"data": [["小安", "有人遇過嗎", "剛剛", [["阿明", "先看空間", "剛剛", []]]]]},
    "marquee": {"items": ["春茶", "陶杯", "冷萃壺"]},
    "preview": {"items": [["海岸步道", "六公里", IMG], ["雲霧森林", "早上最好"]]},
    "expand": {"items": [["烘豆", "從生豆到出爐", "每批只烘三公斤"], ["沖煮", "比例", "十五克"]]},
    "pile": {"items": [["先聽", "只訪談"], ["再畫", "三個方向"]]},
    "dismiss": {"items": [["備份完成", "花了三分鐘"], ["有新留言", "在底下"]]},
    "gauge": {"data": [[0, 60, "ok"], [60, 100, "bad"]]},
    "funnel": {"data": [["造訪", 12480], ["加入購物車", 8960], ["結帳", 1200]]},
    "share": {"data": [["搜尋", 44.2], ["直接", 24.8], ["社群", 31]]},
}
SHAPES["avatars"] = {
    "items": [["林書安", "設計", "on", "#336699", IMG], ["陳阿明", "工程", "busy"]]
}
# 這些數字是位置、順序或開關，不是內容
LAYOUT = {"dash", "gantt", "acl", "commits", "trace", "masonry", "video", "gauge", "datatable", "strata", "viewswitch"}  # fmt: skip
WORDS = {
    "超長英文單字": ["InternationalizationConfigurationManagerFactoryBean", "pneumonoultramicroscopicsilicovolcanoconiosis_final_v2.docx"],
    "一個字的名字": ["王"],
    "表情符號開頭": ["👨‍👩‍👧‍👦 全家一起報名", "🎉 慶功宴"],
    "空白": ["", "   "],
    "數字當文字": ["0", "−42.5", "142%", "1"],
    "長地址與金額": ["新北市板橋區文化路一段一八八巷四十四弄六號十二樓之三（請交給管理室代收）", "NT$ 1,234,567,890.50"],
}  # fmt: skip
NUMBERS = {"零": [0], "負數": [-42.5, -1], "超過上限": [142, 1234567890], "一": [1]}
CASE = [*WORDS, *NUMBERS, "圖片 404", "一千筆"]

FILL = """([shapes, texts, words, nums, mode, layout, few]) => { let i = 0; window.oops = [];
  const pick = l => l[i++ % l.length], code = s => !s || /^(#|data:|https?:|[a-z][a-z0-9-]*$|\\d{4}-|\\d\\d:\\d\\d|red;x)/.test(s) || s === '-';
  const deep = (v, num) => typeof v === 'string' ? (mode === '圖片 404' && v.startsWith('data:image') ? '/nope.png' : words && !code(v) ? pick(words) : v) : typeof v === 'number' ? (nums && num ? pick(nums) : v) : Array.isArray(v) ? v.map(x => deep(x, num)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, num)])) : v;
  for (const e of document.querySelectorAll('.spot > *')) { const id = e.localName.slice(6), num = !layout.includes(id);
    try {
      for (const [k, v, kind, lo] of texts[id] || []) {
        if (kind === 'text' && words && /^(options|items|labels|words)$/.test(k)) e.setAttribute(k, v.split(',').map(() => pick(words).replaceAll(',', '')).join(','));
        else if (kind === 'text' && words && !/^(value|kind|dir|better|icon|busy|code)$/.test(k)) e.setAttribute(k, pick(words));
        else if (kind === 'range' && nums && k === 'value') e.setAttribute(k, pick(nums));
      }
      if (words && e.dataset.words !== undefined) e.textContent = pick(words);
      const s = shapes[id]; if (!s) continue;
      const o = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, deep(v, num)]));
      if (mode === '一千筆' && id === 'kanban') o.items[0][1] = Array.from({ length: 1000 }, (_, n) => `第 ${n + 1} 件`); else if (mode === '一千筆' && !few.includes(id)) for (const k of ['items', 'data']) if (Array.isArray(o[k])) o[k] = Array.from({ length: 1000 }, (_, n) => o[k][n % o[k].length]);
      const t = performance.now(); Object.assign(e, o); e.dataset.t0 = t;
    } catch (x) { oops.push(id + ' ' + x); } } }"""

# 看得到的字：有沒有超出元件、被切掉卻沒有刪節號、互相蓋住；以及算壞的數字與破圖
LOOK = r"""([stack, sideways]) => { const out = [];
  const up = e => e.assignedSlot || e.parentElement || (e.getRootNode() instanceof ShadowRoot ? e.getRootNode().host : null);
  const walk = (r, f) => { for (const n of r.childNodes) { if (n.nodeType === 3) f(n); else if (n.nodeType === 1 && !['STYLE', 'SCRIPT'].includes(n.nodeName)) { if (n.shadowRoot) walk(n.shadowRoot, f); walk(n, f); } } };
  for (const spot of document.querySelectorAll('.spot')) { const who = spot.dataset.who, host = spot.firstElementChild; if (!host?.shadowRoot) { out.push([who, '沒有畫出來', '']); continue; }
    const H = host.getBoundingClientRect(), boxes = [], say = (what, n, more = '') => out.push([who, what, `${[...(n.data ?? n.localName ?? '').trim()].slice(0, 14).join('')} @ ${(n.parentElement || n).localName}.${(n.parentElement || n).getAttribute?.('class') || ''} ${more}`]);
    if (H.width > spot.clientWidth + 1) say('元件比容器寬', host, H.width);
    walk(host.shadowRoot, n => { const t = n.data.trim(); if (!t) return; const p = n.parentElement; if (!p || !p.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
      if (/\b(NaN|undefined|Infinity)\b|\[object|(^|\s)null(\s|$)/.test(t) && who !== 'json') say('算壞的字', n);
      const range = document.createRange(); range.selectNodeContents(n); const r = range.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
      let [L, T, R, B] = [r.left, r.top, r.right, r.bottom], cut = null, half = null, room = null, side = null, dots = false, scroll = false, clip = false;
      for (let e = p; e && e !== spot; e = up(e)) { const s = getComputedStyle(e); if (s.display === 'contents' || s.display === 'inline') continue; const b = e.getBoundingClientRect(); if (s.clipPath !== 'none') clip = true;
        if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none' || s.maskImage !== 'none') dots = true;
        if (!half && !scroll && !dots && s.overflowY !== 'visible' && !/auto|scroll/.test(s.overflowY) && r.top < b.bottom - 3 && r.bottom > b.bottom + 4) half = `${e.localName}.${e.getAttribute('class') || ''} 少 ${Math.round(r.bottom - b.bottom)}px`;
        // 有底色或邊線的方塊：字要在裡面
        if (!room && !scroll && !p.closest('svg') && !stack.includes(who) && e !== p.closest('sup') && s.position !== 'absolute' && (parseFloat(s.borderBottomWidth) && !/, 0\)$/.test(s.borderBottomColor) || !/, 0\)$/.test(s.backgroundColor))) { room = e; if (B - T > 2 && !/auto|scroll/.test(s.overflowY) && (B > b.bottom + 3 || T < b.top - 3)) say('字掉出框', n, `${e.localName}.${e.getAttribute('class') || ''} ${Math.round(b.top - T)}…${Math.round(B - b.bottom)}`); }
        if (!scroll && !dots && /auto|scroll/.test(s.overflowY) && s.overflowX !== 'hidden' && r.right > b.right + 2 && e.scrollHeight >= e.clientHeight && e.scrollWidth > e.clientWidth + 1) side = `${e.localName}.${e.getAttribute('class') || ''} 多 ${Math.round(r.right - b.right)}px`;
        if (/auto|scroll/.test(s.overflowX) || /auto|scroll/.test(s.overflowY)) scroll = true;
        if (s.overflowX !== 'visible' && !scroll) { if (r.left < b.left - 1.5 || r.right > b.right + 1.5) cut ??= `${e.localName}.${e.getAttribute('class') || ''} 少 ${Math.round(Math.max(b.left - r.left, r.right - b.right))}px`; }
        if (s.overflowX !== 'visible') { L = Math.max(L, b.left); R = Math.min(R, b.right); T = Math.max(T, b.top); B = Math.min(B, b.bottom); } }
      if (clip) return; if (cut && !dots) say('字被切掉', n, cut); if (half) say('字被切一半', n, half); if (side && !sideways.includes(who)) say('要往旁邊捲才看得到', n, side);
      if (R - L < 2 || B - T < 2) return;
      if (R > H.right + 2 || L < H.left - 2) say('字跑出元件', n, `${Math.round(L - H.left)}…${Math.round(R - H.right)}`);
      if (!p.closest('svg')) for (const q of range.getClientRects()) boxes.push([Math.max(L, q.left), Math.max(T, q.top), Math.min(R, q.right), Math.min(B, q.bottom), n, p]); });
    if (boxes.length < 220 && !stack.includes(who)) boxes.forEach(([L, T, R, B, n, p], i) => { for (const [l, t, r, b, m, q] of boxes.slice(i + 1)) { if (n === m || p.contains(q) || q.contains(p)) continue; const w = Math.min(R, r) - Math.max(L, l), h = Math.min(B, b) - Math.max(T, t); if (w > 3 && h > 6) { say('字蓋住字', n, `「${[...m.data.trim()].slice(0, 10).join('')}」 ${Math.round(w)}×${Math.round(h)}`); return; } } });
    walk(host.shadowRoot, () => {}); (function im(r) { for (const e of r.querySelectorAll('*')) { if (e.shadowRoot) im(e.shadowRoot); if (e.localName === 'img' && e.getAttribute('src') && e.complete && !e.naturalWidth && e.checkVisibility()) say('破圖', e); for (const a of ['d', 'points', 'x', 'y', 'width', 'height', 'transform', 'style']) if (/NaN|undefined|Infinity/.test(e.getAttribute(a) || '')) { say('算壞的' + a, e, e.getAttribute(a).slice(0, 60)); break; } } })(host.shadowRoot); }
  return out; }"""

# 一項就佔掉一欄或一格的版面，不會有一千個
FEW = {"foldcard", "funnel", "setup", "strip", "tabbar", "voyage"}
# 縮圖故意只露出一角
SKIP = {
    "filecard": {"字被切一半", "字掉出框"},
    # 「下面還有」浮在已經變淡的內容上面
    "scrollshadow": {"字蓋住字"},
}
# 卡片疊著卡片，或背面朝後：被蓋住的字本來就看不到
STACK = {"cardindex", "deck", "flipcard", "liquid", "peelcard", "toasts", "windows"}
# 本來就是左右滑的
SIDEWAYS = {"carousel", "code", "diff", "kanban", "scrollarea"}
PARTS = [
    [name, folder, params] for name, folder, params in DATA["parts"] if folder == "components"
] + [[name, folder, params] for name, folder, params in DATA["parts"] if folder == "effects"]
# 把文字放在標籤裡的元件
SLOT = {"button"}


@pytest.fixture
def stress(open_page, site):
    def open_(rows, width=288):
        page = open_page(viewport={"width": 1000, "height": 900})
        body = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{margin:40px;background:#15171d;color:#fff}"
            f".spot{{width:{width}px;margin-bottom:60px}}</style>"
            + "".join(
                f"<div class=spot data-who={n}><curio-{n} {'data-words' if n in SLOT else ''}></curio-{n}></div>"
                for n, *_ in rows
            )
            + "".join(
                f"<script src={f}></script>"
                for f in [
                    "effects/core.js",
                    "components/ui.js",
                    *files_of(*(n for n, *_ in rows)),
                ]
            )
        )
        page.route("**/_stress.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_stress.html")
        page.wait_for_function("[...document.querySelectorAll('.spot > *')].every(e => e.mounted)")
        return page

    return open_


def pour(page, rows, mode):
    """在同一頁換成這種資料，回傳看到的問題。"""
    page.evaluate(
        FILL,
        [
            SHAPES,
            {n: params for n, _, params in rows},
            WORDS.get(mode),
            NUMBERS.get(mode),
            mode,
            sorted(LAYOUT),
            sorted(FEW),
        ],
    )
    page.wait_for_timeout(500)
    kinds = [sorted(STACK), sorted(SIDEWAYS)]
    found = page.evaluate(LOOK, kinds)
    if found:
        # 圖表換資料時新舊刻度會交錯一下，等它停住再看一次
        page.wait_for_timeout(900)
        found = page.evaluate(LOOK, kinds)
    return [["", "錯誤", e] for e in page.evaluate("oops")] + found


@pytest.mark.parametrize("width", [288, 620])
@pytest.mark.parametrize("rows", groups(PARTS, 8))
def test_worst_data(stress, rows, width):
    page = stress(rows, width)
    found = [
        [mode, *x]
        for mode in CASE
        for x in pour(page, rows, mode)
        if x[1] not in SKIP.get(x[0], ())
    ]
    check("裝得下最糟的資料", not found, "\n" + "\n".join("　".join(x) for x in found))


def one(stress, name):
    page = stress([next(r for r in PARTS if r[0] == name)])
    return page, page.locator(f"curio-{name}")


def test_same_names_can_be_sorted(stress):
    """三筆同名時，移動的是按到的那一筆。"""
    page, host = one(stress, "sortable")
    host.evaluate("e => { e.items = ['陳小姐', '陳小姐', '王']; }")
    host.evaluate("e => e.addEventListener('change', x => { window.got = x.detail.items; })")
    host.locator("li").nth(2).focus()
    page.keyboard.press("Alt+ArrowUp")
    check("王排到第二", lambda: page.evaluate("window.got") == ["陳小姐", "王", "陳小姐"])
    check("三筆都還在", host.locator("li").count() == 3)
    host.locator("li").first.click()
    chosen = host.locator("li").evaluate_all("l => l.map(e => e.ariaSelected)")
    check("只選到一筆", chosen == ["true", "false", "false"], chosen)


def test_steps_escape_the_words(stress):
    _, host = one(stress, "steps")
    host.evaluate("e => { e.data = [['<b id=bad>甲</b>', ['<i id=bad>乙</i>']]]; }")
    check("標題照原字顯示", lambda: "<b id=bad>甲</b>" in host.locator("li").inner_text())
    check("沒有變成標籤", host.locator("#bad").count() == 0)


def test_missing_picture_falls_back(stress):
    """圖片讀不到時換成替代圖，說明文字還在。"""
    page, host = one(stress, "avatars")
    host.evaluate("e => { e.items = [['林書安', '設計', 'on', '#336699', '/nope.png']]; }")
    check("改顯示姓", lambda: "林" in host.locator(".av").first.inner_text())
    page.add_script_tag(
        content="class T extends Curio.Effect { static html = Curio.pic('/nope.png', '山上的湖'); mount() {} } Curio.define('curio-t', T); document.body.append(document.createElement('curio-t'))"
    )
    check(
        "沒有替代圖時放圖示",
        lambda: page.locator("curio-t svg.lost").get_attribute("aria-label") == "山上的湖",
    )
