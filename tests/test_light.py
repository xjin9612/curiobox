"""淺色版：每段字都看得清楚，換深淺時畫布跟著換，收藏頁記得選了哪一個。"""

import base64

import pytest
from support import check
from test_rule_check import BASE, PARTS

ROWS = [r for r in PARTS if r[2][0].startswith("components")]
STEP = 18
BACK = {"light": "#eef1f7", "dark": "#0c0d10"}
# 故意淡的、正在淡入或轉到邊緣的字：不是拿來讀的，或讀的時候會轉到正中間
FADED = {
    "ago": "放在一行字裡，顏色跟外面那行字一樣",
    "wheel": "兩端的數字會變淡",
    "timepicker": "滾輪兩端的數字會變淡",
    "ruler": "兩端的刻度會變淡",
    "notchdial": "兩側的選項會變淡",
    "marquee": "兩端會變淡",
    "story": "還沒捲到的段落",
    "color": "示範黑字在這個顏色上合不合格",
    "scrollshadow": "被遮住的那一側",
}

# 每段文字的位置；被別的東西蓋住、停用或捲出去的不算
WORDS = """() => {
  const out = [], walk = (root, who) => {
    for (const n of root.childNodes) {
      if (n.nodeType === 3) {
        const text = n.data.trim(), box = n.parentElement;
        if (!box?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !/[\\p{L}\\p{N}]/u.test(text) || [...text].length < 2 && parseFloat(getComputedStyle(box).fontSize) < 20) continue;
        if (box.closest('[aria-disabled=true],:disabled,[inert],.sr')) continue;
        const range = document.createRange(); range.selectNodeContents(n); const r = [...range.getClientRects()].sort((a, b) => b.width - a.width)[0]; if (!r || r.width < 8 || r.height < 8 || r.width > 800) continue;
        const hit = (x, y) => { let top = document.elementFromPoint(x, y); while (top?.shadowRoot) { const deep = top.shadowRoot.elementFromPoint(x, y); if (!deep || deep === top) break; top = deep; } return top && (top === box || box.contains(top) || top.contains(box)); };
        const x = r.left + r.width / 2;
        if ([.2, .5, .8].every(k => hit(x, r.top + r.height * k))) out.push([who, text.slice(0, 16), Math.max(r.left, 0), Math.max(r.top, 0), r.width, r.height]);
      } else if (n.nodeType === 1 && !['STYLE', 'SCRIPT', 'OPTION', 'svg'].includes(n.nodeName)) { if (n.shadowRoot) walk(n.shadowRoot, who); walk(n, who); }
    }
  };
  for (const s of document.querySelectorAll('.s')) walk(s.firstElementChild.shadowRoot, s.dataset.who);
  return out;
}"""
# 一段字裡最深、最淺與最多的亮度，算出最大的對比
RATIO = """async ([src, words]) => {
  const img = new Image(); img.src = src; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  return words.map(([, , l, t, w, h]) => {
    const d = x.getImageData(Math.round(l), Math.round(t), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data, all = [];
    for (let k = 0; k < d.length; k += 4) all.push(.2126 * f(d[k]) + .7152 * f(d[k + 1]) + .0722 * f(d[k + 2])); all.sort((a, b) => a - b);
    const mid = all[all.length >> 1]; return Math.max(ratio(mid, all[Math.floor(all.length * .02)]), ratio(mid, all[Math.floor(all.length * .98)]));
  });
}"""


@pytest.mark.parametrize("mode", BACK)
@pytest.mark.parametrize("start", range(0, len(ROWS), STEP))
def test_words_stand_out(open_page, site, start, mode):
    rows = [r for r in ROWS[start : start + STEP] if r[0] not in FADED]
    files = dict.fromkeys([*BASE, *(f for r in rows for f in r[2])])
    page = open_page(viewport={"width": 1000, "height": 6400}, reduced_motion="reduce")
    page.route(
        "**/_light.html",
        lambda r: r.fulfill(
            content_type="text/html",
            body=f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>:root{{--curio-scheme:{mode}}}"
            f"body{{margin:0;columns:2;background:{BACK[mode]}}}.s{{width:440px;padding:20px;break-inside:avoid}}</style>"
            + "".join(f"<div class=s data-who={n}>{t}</div>" for n, t, _ in rows)
            + "".join(f'<script src="{f}"></script>' for f in files),
        ),
    )
    page.goto(f"{site}/_light.html")
    page.wait_for_timeout(1500)
    # 自己會動的元件位置會變，拍照前後都在同一個地方的才量
    before = page.evaluate(WORDS)
    shot = base64.b64encode(page.screenshot()).decode()
    after = page.evaluate(WORDS)
    words = [w for w in before if w in after]
    seen = page.evaluate(RATIO, ["data:image/png;base64," + shot, words])
    faint = [(w[0], w[1], round(n, 1)) for w, n in zip(words, seen, strict=True) if n < 1.9]
    check("字和底色分得開", len(words) > min(20, len(rows)) and not faint, (len(words), faint))


@pytest.mark.parametrize("name", ["trim", "voice", "xypad"])
def test_canvas_follows_the_scheme(open_page, site, name):
    page = open_page(viewport={"width": 700, "height": 700}, reduced_motion="reduce")
    page.route(
        "**/_one.html",
        lambda r: r.fulfill(
            content_type="text/html",
            body=f"<!doctype html><meta charset=utf-8><body><curio-{name}></curio-{name}>"
            + "".join(f'<script src="{f}"></script>' for f in [*BASE, f"components/{name}.js"]),
        ),
    )
    page.goto(f"{site}/_one.html")
    ink = f"""() => {{ const c = document.querySelector('curio-{name}').shadowRoot.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, sum = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) {{ n++; sum += d[i] + d[i + 1] + d[i + 2]; }} return n ? sum / n / 3 : -1; }}"""
    page.wait_for_function(f"({ink})() >= 0")
    dark = page.evaluate(ink)
    page.evaluate("document.documentElement.style.setProperty('--curio-scheme', 'light')")
    check("換成淺色後，線條變深", lambda: page.evaluate(ink) < dark - 40, dark)


def test_gallery_remembers_light(open_page, site):
    page = open_page(viewport={"width": 1280, "height": 800})
    page.goto(site)
    scheme = "getComputedStyle(document.documentElement).colorScheme"
    check("預設是淺色", page.evaluate(scheme) == "light")
    page.locator("#sun").click()
    check("換成深色", lambda: page.evaluate(scheme) == "dark")
    check("按鈕說出目前是深色", page.locator("#sun").get_attribute("aria-pressed") == "true")
    page.reload()
    check("重新打開還是深色", page.evaluate(scheme) == "dark")
    page.locator("#sun").click()
    check("換回淺色", lambda: page.evaluate(scheme) == "light")
    page.goto(f"{site}/examples/dashboard.html")
    check("整頁範例跟著收藏頁", page.evaluate(scheme) == "light")
    page.locator("#sun").click()
    check("也能換回深色", lambda: page.evaluate(scheme) == "dark")


def test_system_scheme(open_page, site):
    page = open_page(color_scheme="light")
    page.goto(f"{site}/?only=button#components")
    page.evaluate("document.documentElement.style.setProperty('--curio-scheme', 'light dark')")
    tone = "Curio.light(document.querySelector('curio-button'))"
    page.wait_for_function("window.Curio?.light && document.querySelector('curio-button')")
    check("系統是淺色就用淺色", page.evaluate(tone))
    page.emulate_media(color_scheme="dark")
    check("系統換成深色也跟著換", lambda: not page.evaluate(tone))


# 整塊是示範或本來就不是拿來讀的
SHOWN = {
    "color": "示範黑字在這個顏色上合不合格",
    "panel": "滑桿有兩層圖示，被亮的那一層蓋住的看不到",
    "story": "還沒捲到的段落",
}
# 字與圖示的顏色對上它外圈的底色；大字 3:1，其他 4.5:1
CLEAR = r"""async ([src, soft]) => {
  const img = new Image(); img.src = src; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = p => .2126 * f(p[0]) + .7152 * f(p[1]) + .0722 * f(p[2]), ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), out = [];
  const one = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgba = s => { one.clearRect(0, 0, 1, 1); one.fillStyle = '#000'; one.fillStyle = s; one.fillRect(0, 0, 1, 1); const d = one.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  // 底色取字的外圈，粗字塞滿整塊時才不會把字當成底
  const back = r => { const l = Math.max(0, Math.round(r.left) - 2), t = Math.max(0, Math.round(r.top) - 1), w = Math.max(5, Math.round(r.width) + 4), h = Math.max(5, Math.round(r.height) + 2), d = x.getImageData(l, t, w, h).data, all = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i < 2 || i >= w - 2 || j < 1 || j >= h - 1) { const k = (j * w + i) * 4; all.push([d[k], d[k + 1], d[k + 2]]); } all.sort((p, q) => L(p) - L(q)); return all[all.length >> 1]; };
  const top = (el, r) => [.25, .5, .75].every(k => { let t = document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2); while (t?.shadowRoot) { const d = t.shadowRoot.elementFromPoint(r.left + r.width * k, r.top + r.height / 2); if (!d || d === t) break; t = d; } return t && (t === el || el.contains(t) || t.contains(el)); });
  const fade = el => { let o = 1; for (let n = el; n; n = n.parentElement || n.getRootNode().host) o *= +getComputedStyle(n).opacity; return o; };
  const walk = (root, who) => { for (const n of root.childNodes) {
    if (n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data)) { const el = n.parentElement; if (!el?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest('[aria-disabled=true],:disabled,[inert],.sr,[aria-hidden=true],option')) continue; const g = document.createRange(); g.selectNodeContents(n); const r = [...g.getClientRects()].sort((a, b) => b.width - a.width)[0]; if (!r || r.width < 8 || r.height < 8 || !top(el, r)) continue; const s = getComputedStyle(el), p = rgba(s.webkitTextFillColor || s.color); see(who, '字', n.data.trim().slice(0, 14), p, r, el); }
    else if (n.nodeType === 1) { if (n.localName === 'svg' && n.classList.contains('i')) { const el = n; if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest('[aria-disabled=true],:disabled,[inert]')) continue; const r = el.getBoundingClientRect(); if (r.width < 8 || !top(el.parentElement, r)) continue; const s = getComputedStyle(el); if (s.stroke !== 'none') see(who, '圖示', (el.closest('button')?.getAttribute('aria-label') || el.parentElement.className || '').toString().slice(0, 14), rgba(s.stroke), r, el); continue; } if (['STYLE', 'SCRIPT', 'svg', 'canvas'].includes(n.nodeName)) continue; if (n.shadowRoot) walk(n.shadowRoot, who); walk(n, who); } } };
  const see = (who, kind, what, p, r, el) => { if (p[3] < .05) return; const b = back(r), a = p[3] * fade(el), mix = [0, 1, 2].map(i => p[i] * a + b[i] * (1 - a)), k = ratio(L(mix), L(b)), px = parseFloat(getComputedStyle(el).fontSize), big = kind === '字' && (px >= 24 || px >= 18.6 && +getComputedStyle(el).fontWeight >= 700); if (k < (p.slice(0, 3).join() === soft ? 6.95 : big ? 3 : 4.5)) out.push([who, kind, what, +k.toFixed(2), b.map(Math.round).join()]); };
  for (const s of document.querySelectorAll('.s')) walk(s.firstElementChild.shadowRoot, s.dataset.who); return out;
}"""


# 系統打開「增加對比」時，次要文字的顏色；這種字要到 7:1
SOFT = {"light": "47,57,81", "dark": "238,241,246"}


@pytest.mark.parametrize("contrast", ["no-preference", "more"])
@pytest.mark.parametrize("mode", ["light", "dark"])
@pytest.mark.parametrize("start", range(0, len(PARTS), 24))
def test_copied_code_is_readable_on_a_plain_page(open_page, site, start, mode, contrast):
    """收藏頁複製的程式碼帶著明暗；貼到全白或全黑的空白頁，字與圖示都看得清楚。"""
    faint = []
    for k in range(start, min(start + 24, len(PARTS)), 8):
        rows = [r for r in PARTS[k : k + 8] if r[0] not in SHOWN]
        files = dict.fromkeys([*BASE, *(f for r in rows for f in r[2])])
        body = (
            f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>:root{{--curio-scheme:{mode};color-scheme:{mode}}}</style>"
            f"<style>body{{margin:0;columns:2;background:{'#fff' if mode == 'light' else '#000'}}}.s{{width:440px;padding:20px;break-inside:avoid}}</style>"
            + "".join(f"<div class=s data-who={n}>{t}</div>" for n, t, _ in rows)
            + "".join(f'<script src="{f}"></script>' for f in files)
        )
        page = open_page(
            viewport={"width": 1000, "height": 4200}, reduced_motion="reduce", contrast=contrast
        )
        page.route(
            "**/_plain.html", lambda r, _q, b=body: r.fulfill(content_type="text/html", body=b)
        )
        page.goto(f"{site}/_plain.html")
        page.wait_for_timeout(1300)
        shot = "data:image/png;base64," + base64.b64encode(page.screenshot()).decode()
        faint += page.evaluate(CLEAR, [shot, SOFT[mode] if contrast == "more" else ""])
        page.close()
    check("字與圖示的對比", not faint, faint)


@pytest.mark.parametrize("mode", ["light", "dark"])
def test_copy_brings_the_scheme(page, site, clip, mode):
    page.goto(site)
    page.wait_for_selector(":root[data-ready]")
    if mode == "dark":
        page.locator("#sun").click()
        page.wait_for_selector(":root.dark")
    want = f"--curio-scheme:{mode};color-scheme:{mode}"
    page.locator("[data-u=deskcal]").evaluate("b => b.click()")
    check("直接複製", lambda: want in clip(), clip)
    page.goto(f"{site}/#looks")
    page.locator("#looks [data-l]").first.click()
    check("款式的用法", lambda: want in page.locator("#lout").inner_text())


EDGES = """() => { const rgb = s => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; }, f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = p => .2126 * f(p[0]) + .7152 * f(p[1]) + .0722 * f(p[2]);
  return [...document.querySelectorAll('.s > *')].map(e => { const s = getComputedStyle(e), bg = rgb(s.backgroundColor), line = rgb(s.borderTopColor), a = L(bg), b = L(line); return [e.localName, bg[3], s.backdropFilter, s.backgroundImage, (Math.max(a, b) + .05) / (Math.min(a, b) + .05)]; }); }"""


@pytest.mark.parametrize("clear", [False, True])
@pytest.mark.parametrize("mode", ["light", "dark"])
def test_more_contrast_turns_glass_solid(open_page, site, mode, clear):
    """「增加對比」把玻璃換成不透明的底、加深框線；跟「減少透明度」同時打開也一樣。"""
    names = ["select", "tree", "kanban", "sortable", "field"]
    page = open_page(viewport={"width": 900, "height": 1600}, contrast="more")
    if clear:
        page.context.new_cdp_session(page).send(
            "Emulation.setEmulatedMedia",
            {"features": [{"name": k, "value": v} for k, v in (("prefers-contrast", "more"), ("prefers-reduced-transparency", "reduce"))]},
        )  # fmt: skip
    page.route(
        "**/_more.html",
        lambda r: r.fulfill(
            content_type="text/html",
            body=f"<!doctype html><meta charset=utf-8><style>:root{{--curio-scheme:{mode};--curio-muted:#888;--curio-pane:rgb(120 120 120/.3)}}</style>"
            + "".join(f"<div class=s><curio-{n}></curio-{n}></div>" for n in names)
            + "".join(
                f'<script src="{f}"></script>'
                for f in [*BASE, *(f"components/{n}.js" for n in names)]
            ),
        ),
    )
    page.goto(f"{site}/_more.html")
    page.wait_for_timeout(500)
    seen = page.evaluate(EDGES)
    bad = [x for x in seen if x[1] != 255 or x[2] != "none" or x[3] != "none" or x[4] < 4]
    check("底不透明、框線看得清楚", len(seen) == len(names) and not bad, bad)
