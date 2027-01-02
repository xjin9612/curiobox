"""收藏頁：一打開就有東西可以逛，找得到、玩得到、拿得快。"""

import itertools
import json
import re
import subprocess
import sys

import pytest
from conftest import ROOT
from support import check
from test_skill import run
from test_skill import skill as skill

NAMES = "[...document.querySelectorAll('.card:not([hidden]) .nm')].map(e => e.textContent)"
WIDTHS = [320, 390, 480, 600, 700, 820, 941, 1000, 1001, 1125, 1280, 1366, 1440, 1920]


@pytest.fixture
def wall(open_page, site):
    def open_(width=1440, hash_="#components"):
        page = open_page(viewport={"width": width, "height": 900})
        page.goto(f"{site}/{hash_}")
        page.wait_for_selector(".card .stage > *")
        return page

    return open_


def test_every_component_has_one_kind_and_other_names():
    text = (ROOT / "catalog.js").read_text(encoding="utf-8")
    ids = re.findall(r"^  \{ id: '(\w+)'", text, re.M)
    kinds = " ".join(re.findall(r"^  \['[^']+', '([^']+)'\]", text, re.M)).split()
    check("每個元件剛好在一類", sorted(ids) == sorted(kinds), set(ids) ^ set(kinds))
    check("每個元件都有俗稱", len(re.findall(r", aka: '[^']+'", text)) == len(ids))


def test_everyday_words(wall):
    page, bad = wall(), []
    want = {
        "按鈕": "按鈕", "button": "按鈕", "開關": "開關", "dropdown": "下拉選單", "下拉": "下拉選單", "modal": "對話框",
        "彈窗": "對話框", "date picker": "日曆", "日期": "日曆", "圖表": "時序圖", "chart": "時序圖", "折線圖": "時序圖",
        "圓餅圖": "佔比圖", "loading": "載入動畫", "側邊欄": "側欄", "登入": "密碼框", "聊天": "對話訊息", "表格": "表格",
        "toast": "層疊通知", "輪播": "輪播", "accordion": "手風琴", "搜尋": "搜尋面板", "上傳": "上傳區", "tooltip": "工具提示",
    }  # fmt: skip
    for word, name in want.items():
        page.fill("#q", word)
        got = page.evaluate(NAMES)
        if name not in got[:4]:
            bad.append(f"{word} → {got[:4]}")
    check("常用說法的前四個就有要的", not bad, bad)
    page.fill("#q", "按鈕")
    check("名稱相符的排第一", page.evaluate(NAMES)[0] == "按鈕")
    page.fill("#q", "")
    check("清空後排回原本的牆", page.evaluate(NAMES)[:2] == ["唱片機", "果凍開關"])


# 二十五個常見的介面術語：[要有的元件, 要有的配方, 說明裡要有的字]
TERMS = {
    "scrim": (["dialog", "sheet", "drawer"], "", "不用另外做"), "kebab": (["menu"], "", ""), "focus ring": ([], "", ":focus-visible"),
    "scroll snap": (["carousel"], "snap-sections", ""), "parallax": ([], "parallax", "配方"), "stagger": ([], "stagger-list", "配方"),
    "bento grid": (["dash"], "bento", ""), "morph": (["dialog"], "", "Curio.morph"), "spring": (["springlist"], "", "Curio.spring"),
    "chips": (["tags", "chipbar", "status"], "", "篩選"), "stepper": (["stepper", "steps"], "", "加減數字"), "drawer": (["drawer", "sheet"], "", "從底部拉起"),
    "popover": (["popover"], "", ""), "toast": (["notice", "toasts"], "", ""), "skeleton": (["skeleton"], "", ""), "tooltip": (["tooltip"], "", ""),
    "accordion": (["accordion"], "", ""), "breadcrumb": (["crumbs"], "", ""), "modal": (["dialog"], "", ""), "carousel": (["carousel"], "", ""),
    "empty state": (["empty"], "", ""), "hover card": (["hovercard"], "", ""), "command palette": (["command"], "", ""),
    "segmented control": (["segment"], "", ""), "marquee": (["marquee"], "", ""),
}  # fmt: skip


def test_interface_terms(wall, skill):
    """術語都找得到：元件在前三個，沒有元件的寫明用哪個配方；收藏頁和 skill 一樣。"""
    data = json.loads((skill / "index.json").read_text(encoding="utf-8"))
    ids = {c["id"] for c in data["components"]}
    paths = {m["path"] for m in data["motion"]}
    said = [w for t in data["terms"] for w in t[0].split("、")]
    check("同一個詞不寫兩次", len(said) == len(set(said)), said)
    for words, _, parts, recipe in data["terms"]:
        check(
            f"{words}：元件和配方都在", set(parts.split()) <= ids and set(recipe.split()) <= paths
        )
    page, bad = wall(), []
    shown = "[...document.querySelectorAll('.card:not([hidden])')].map(e => e.dataset.id)"
    for word, (want, recipe, note) in TERMS.items():
        out = run(skill, "search", word)
        head = out.split("動效與版面配方")
        got = [m[1] for line in head[0].splitlines() if (m := re.match(r"(\w+) +\S+（", line))]
        if (
            not set(want) <= set(got[:3])
            or recipe not in out
            or note not in out
            or "沒有完全符合" in out
        ):
            bad.append(f"{word} → {out[:200]}")
        page.fill("#q", word)
        # skill 會在最後多列提示詞裡提到的，前面要相同
        cards = page.evaluate(shown)
        if cards != got[: len(cards)] or bool(cards) != bool(got):
            bad.append(f"{word} 收藏頁不同：{cards} {got}")
        if note and note not in page.inner_text("#felt"):
            bad.append(f"{word} 收藏頁沒寫說明")
        if page.is_visible("#none"):
            bad.append(f"{word} 說明了又說沒有")
    check("二十五個都找得到", not bad, bad)
    page.fill("#q", "按鈕")
    check("一般的字不說明", not page.is_visible("#felt"))
    check("分開打也認得", "每個元件都有" in run(skill, "search", "focus", "ring"))


def test_no_hit_shows_the_closest(wall, tmp_path):
    subprocess.run(["node", ROOT / "tools/build-skill.mjs", tmp_path / "skill"], check=True)
    page, bad = wall(), []
    want = {
        "登入表單": ["密碼框", "輸入框"], "日期選擇器": ["日期範圍", "日曆"], "login form": ["密碼框"], "圖片上傳": ["上傳區"], "拖拉排序": ["拖曳排序"],
        "日期 選擇": ["日曆", "日期範圍"], "buton": ["按鈕"], "chekbox": ["核取方塊"], "tabel": ["表格"], "聊天輸入框": ["提問框"],
    }  # fmt: skip
    for words, names in want.items():
        page.fill("#q", words)
        got = page.evaluate(NAMES)
        if not set(names) <= set(got[:4]) or len(got) > 12:
            bad.append(f"{words} → {got}")
        out = subprocess.run(
            [sys.executable, tmp_path / "skill/scripts/curiobox.py", "search", words],
            capture_output=True, text=True, encoding="utf-8",
        ).stdout.splitlines()  # fmt: skip
        ids = page.evaluate(
            "[...document.querySelectorAll('.card:not([hidden])')].map(e => e.dataset.id)"
        )
        if [line.split()[0] for line in out if not line.startswith("沒有")] != ids:
            bad.append(f"{words} skill 找到的不同：{out}")
    check("整串找不到就拆開找，收藏頁和 skill 一樣", not bad, bad)
    page.fill("#q", "日期 選擇")
    check(
        "找日期時日曆排前面",
        set(page.evaluate(NAMES)[:3]) == {"日曆", "日期輸入框", "日期範圍"},
        page.evaluate(NAMES),
    )
    page.fill("#q", "登入表單")
    check("說明改用哪些詞", "「登入」「表單」" in page.inner_text("#like"))
    page.fill("#q", "xyzzy")
    check(
        "真的沒有就說沒有，並每類列一個",
        "沒有「xyzzy」" in page.inner_text("#like") and len(page.evaluate(NAMES)) == 17,
    )
    page.fill("#q", "登入")
    check("找得到時不多話", page.locator("#like").is_hidden())


# 每一格的欄、上緣、下緣與寬度
BOXES = """() => [...document.querySelectorAll('#grid>.card:not([hidden])')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.id, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; })"""


def test_wall_plan_matches_the_catalogue(wall):
    page = wall()
    lost = page.evaluate(
        "() => { const ids = new Set(CATALOG.map(c => c.id)), W = WALL; return [...ids].filter(i => !WALL_SIZES[i]).concat([...W.first.split(' '), ...W.edge.split(' '), ...Object.keys(W.fill), ...Object.keys(W.own), ...Object.keys(WALL_SIZES)].filter(i => !ids.has(i))); }"
    )
    check("每個元件都量過，名單也沒有寫錯", not lost, lost)
    first = page.evaluate("WALL.first.split(' ')")
    check("名單沒有重複", len(first) == len(set(first)))


def test_wall_opens_with_variety(wall):
    page = wall()
    seen = page.evaluate(
        """() => [...document.querySelectorAll('.card')].filter(c => c.getBoundingClientRect().top < innerHeight).map(c => [CATALOG.find(x => x.id === c.dataset.id).kind, getComputedStyle(c.firstElementChild).backgroundColor])"""
    )
    kinds, colours = {k for k, _ in seen}, {c for _, c in seen}
    check("第一屏就有好幾類、好幾種底色", len(kinds) >= 5 and len(colours) >= 5, seen)
    check(
        "第一屏的元件都活著",
        lambda: page.evaluate(
            "[...document.querySelectorAll('.card')].filter(c => c.getBoundingClientRect().top < innerHeight).every(c => c.querySelector('.stage>*')?.shadowRoot)"
        ),
    )


def gaps(page):
    """上下兩格重疊的，以及中間空出來的。兩欄寬的圖塊下面差一格（8px）排不掉，也看不出來，不算洞。"""
    boxes, over, holes = page.evaluate(BOXES), [], []
    for left in sorted({b[1] for b in boxes}):
        column = sorted((b for b in boxes if b[1] <= left < b[3]), key=lambda b: b[2])
        for up, down in itertools.pairwise(column):
            gap = down[2] - up[4]
            if gap < -1:
                over.append((up[0], down[0], gap))
            elif gap > 9:
                holes.append((up[0], down[0], gap))
    return over, holes


@pytest.mark.parametrize("width", [390, 768, 1024, 1440, 1920, 2560])
def test_wall_has_no_overlaps_or_holes(wall, width):
    page = wall(width)
    for _ in range(3):
        # 元件陸續載入時圖塊還在長高，等它排好
        check("沒有重疊", lambda: not gaps(page)[0], lambda: gaps(page)[0][:5])
        check("幾乎沒有洞", lambda: len(gaps(page)[1]) <= 1, lambda: gaps(page)[1][:5])
        page.click("#mix")


def test_shuffle(wall):
    page = wall()
    before = page.evaluate(NAMES)
    ground = "getComputedStyle(document.querySelector('[data-id=jelly] .stage')).backgroundColor"
    colour = page.evaluate(ground)
    page.click("#mix")
    after = page.evaluate(NAMES)
    check("順序換了，一個不少", before != after and sorted(before) == sorted(after))
    check("顏色不變", page.evaluate(ground) == colour)
    page.click("#kinds [data-k=卡片]")
    some = page.evaluate(NAMES)
    page.click("#mix")
    check("看分類時只洗這一類", sorted(page.evaluate(NAMES)) == sorted(some))


def test_kinds_show_how_many(wall):
    page = wall()
    page.click("#kinds [data-k=圖表]")
    told = int(page.inner_text("#kinds [data-k=圖表] span"))
    check("標的數量就是看到的數量", len(page.evaluate(NAMES)) == told, told)
    page.fill("#q", "密碼")
    check("搜尋不受分類限制", "密碼框" in page.evaluate(NAMES))


def test_copy_without_opening(page, site, clip):
    page.goto(site)
    page.fill("#q", "開關")
    page.locator("[data-id=switch]").scroll_into_view_if_needed()
    page.hover("[data-id=switch]")
    page.click("[data-u=switch]")
    check(
        "直接複製用法",
        lambda: "components/switch.js" in clip(),
    )
    page.click("[data-f=switch]")
    check("收藏數跟著加", lambda: page.inner_text("#kinds [data-k=我的收藏] span") == "1")
    page.click("[data-o=switch]")
    check(
        "點名稱會打開",
        lambda: page.locator("#dlg").evaluate("d => d.open") and page.inner_text("#dt") == "開關",
    )


def test_play_in_place(wall):
    page = wall()
    page.click("[data-id=jelly] curio-jelly button")
    check(
        "在牆上就能玩",
        lambda: page.locator("[data-id=jelly] curio-jelly").get_attribute("checked") is not None,
    )
    check("沒有跳出彈窗", not page.locator("#dlg").evaluate("d => d.open"))


def test_far_away_canvases_are_released(wall):
    page = wall()
    live = "document.querySelectorAll('#grid curio-silk, #grid curio-planet').length"
    check("先看得到", lambda: page.evaluate(live) == 2)
    page.evaluate("scrollTo(0, 9000)")
    check("離開很遠就拿掉", lambda: page.evaluate(live) == 0)
    page.evaluate("scrollTo(0, 0)")
    check("回來又在", lambda: page.evaluate(live) == 2)


def test_address_follows_the_page(wall):
    page = wall()
    page.click("#mode [data-m=style]")
    check("換到設計風格", lambda: page.locator("#styles").is_visible())
    page.go_back()
    check("上一頁回到元件牆", lambda: page.locator("#grid").is_visible())
    page.evaluate("location.hash = '#looks/switch'")
    check("改網址會換頁", lambda: page.locator("#looks curio-switch").count() > 0)
    page.click(".logo")
    check("標誌回到元件牆", lambda: page.locator("#grid").is_visible())
    page.keyboard.press("/")
    page.keyboard.type("驗證碼")
    check("按斜線就能搜尋", lambda: page.locator(".card[data-id]:visible").count() == 1)


def test_whole_set_of_a_style(wall):
    page = wall()
    page.evaluate("location.hash = '#styles'")
    page.click("[data-s=liquidglass]")
    page.click("#skit")
    check(
        "先介紹這款風格",
        lambda: "液態" in page.inner_text("#kt") and "適合" in page.inner_text("#kinfo"),
    )
    check(
        "每種元件都換成它",
        lambda: (
            page.locator("#kset [look=liquidglass]").count()
            == page.evaluate("ZONES.filter(z => !z.solo).length")
        ),
    )
    use = page.inner_text("#kout")
    check(
        "整組用法帶齊檔案",
        all(
            f"looks/{z}/liquidglass.js" in use
            for z in page.evaluate("ZONES.filter(z => !z.solo).map(z => z.id)")
        ),
    )
    page.click("#kset [data-kl=slider]")
    check("也能只拿一種", lambda: page.locator("#lp curio-slider[look=liquidglass]").is_visible())


@pytest.mark.parametrize(
    "hash_", ["#components", "#looks/field", "#looks/card", "#styles", "#examples", "#rules"]
)
def test_every_width(wall, hash_):
    page, bad = wall(hash_=hash_) if hash_ == "#components" else None, []
    if page is None:
        page = wall()
        page.evaluate("h => { location.hash = h; }", hash_)
        page.wait_for_timeout(900)
    for width in WIDTHS:
        page.set_viewport_size({"width": width, "height": 900})
        page.wait_for_timeout(150)
        if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
            bad.append(width)
        out = page.evaluate(
            """() => [...document.querySelectorAll('.card:not([hidden]),.lk,.sty,.rk')].slice(0, 40).filter(c => { const a = c.getBoundingClientRect();
              return a.width && [...c.querySelectorAll('.cap *,.pal,.rs,.rh *,.rk p,.ru button')].some(x => { const r = x.getBoundingClientRect(); return r.width && r.right > a.right + 1; }); }).map(c => c.dataset.id || c.dataset.look || c.dataset.style || c.dataset.rule)"""
        )
        bad += [f"{width} {x}" for x in out]
        lap = page.evaluate(
            "(L => L.some((b, i) => i && b.getBoundingClientRect().left < L[i - 1].getBoundingClientRect().right - 1 || b.scrollWidth > b.clientWidth + 1))([...document.querySelectorAll('#mode button')])"
        )
        if lap:
            bad.append(f"{width} 上方分頁疊在一起")
    check("每種寬度都不跑版", not bad, bad)
