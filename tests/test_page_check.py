"""做完的頁面也能檢查，以及 skill 的用途、資料量與風格紀錄。"""

import json
import os
import subprocess
import sys

import pytest
from conftest import ROOT
from support import check
from test_skill import skill as skill

HEAD = (
    "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
    "<meta name=viewport content='width=device-width'><style>:root{--curio-scheme:light}body{margin:16px;font:16px/1.6 system-ui;background:#fff;color:#222}h1{font-size:28px}h2{font-size:18px}h3{font-size:16px}button{font:inherit}"
    ".card{border:1px solid #bbb;border-radius:16px;padding:16px;min-height:100px}</style>"
)
SCRIPTS = "".join(
    f"<script src='/{f}'></script>"
    for f in ("effects/core.js", "components/ui.js", "components/kanban.js", "components/kpi.js",
              "components/beam.js", "effects/silk.js", "effects/prism.js")
)  # fmt: skip
GOOD = """<h1>三月的工作</h1><h2>看板</h2><curio-kanban plain id=k></curio-kanban><h2>說明</h2><div class=card><h3>怎麼用</h3><p>拖動卡片就會換欄。</p></div>
<script>document.querySelector('#k').items = [['還沒開始', ['訂場地']], ['處理中', ['寫邀請函']]];</script>"""
BAD = {
    "示範內容": GOOD.replace("document.querySelector('#k').items =", "window.x ="),
    "文字對比": GOOD.replace("<p>拖動", "<p style='color:#bbb'>拖動"),
    "橫向捲動": GOOD.replace("<div class=card>", "<div class=card style='width:560px'>"),
    "卡片包卡片": GOOD.replace("<p>拖動", "<div class=card>裡面</div><p>拖動"),
    "標題層級": GOOD.replace("<h2>說明</h2>", "").replace("<h3>怎麼用</h3>", "<h4>怎麼用</h4>"),
    "搶眼特效": GOOD
    + "<curio-beam></curio-beam><curio-silk style='height:90px'></curio-silk><curio-prism style='height:90px'></curio-prism>",
    "停用原因": GOOD + "<button disabled>下一步</button>",
    "看不出能按": GOOD
    + "<style>.r button{border:0;background:none}</style><div class=r><button>全部</button><button>待出貨</button><button>已完成</button></div>",
    "字級太多": GOOD
    + "".join(f"<p style='font-size:{n}px'>第 {n} 種大小</p>" for n in (12, 14, 17, 19, 22)),
    "同一層的間距": GOOD
    + "".join(f"<div class=card style='margin-top:{n}px'>一段</div>" for n in (24, 24, 28, 24)),
    "左緣沒對準": GOOD.replace("<div class=card>", "<div class=card style='margin-left:2px'>"),
    "存檔方式": GOOD
    + "<form><label>店名 <input></label><button type=button role=switch aria-checked=true>通知</button><button>儲存</button></form>",
}
FINE = {
    "寫了原因": "<button disabled aria-describedby=y>下一步</button><p id=y>先選日期</p>",
    "正在處理": "<button disabled aria-busy=true>正在送出</button>",
    "展示大字與圖表另外算": "".join(
        f"<p style='font-size:{n}px;line-height:1.2'>字 {n}</p>" for n in (14, 16, 44, 56, 72)
    )
    + "<svg width=280 height=90 viewBox='0 0 280 90'>"
    + "".join(
        f"<text x=10 y={n * 5 - 40} font-size={n}>圖 {n}</text>" for n in (11, 13, 15, 17, 19)
    )
    + "</svg>",
    "分組的大小間距": "<div>"
    + "".join(
        f"<div class=row style='height:20px;margin-top:{n}px'>列</div>"
        for n in (0, 8, 8, 24, 8, 8, 24, 8)
    )
    + "</div>",
    "差不到 1px": "<div>"
    + "".join(
        f"<div class=row style='height:20px;margin-top:{n}px'>列</div>"
        for n in (0, 24, 24.6, 24, 23.5)
    )
    + "</div>",
    "縮排與內距": "<section><p>說明</p><p style='padding-left:16px'>縮排的一段</p></section>",
    "底色往外延伸的列": "<section><p>檔案</p><div style='margin:0 -12px;padding:8px 12px'>三月帳單</div></section>",
    "置中與靠右的字": "<section><p>說明</p><p style='text-align:center;padding-left:2px'>置中的一行字</p><p style='text-align:right'>靠右</p></section>",
    "同一列並排的": "<section><p>說明</p><div style='display:flex;gap:8px'><i style='margin-left:0'>甲</i><i>乙</i></div></section>",
    "開關自成一區": "<button type=button role=switch aria-checked=true>通知</button><form><label>店名 <input></label><button>儲存</button></form>",
}


@pytest.fixture
def report(open_page, site):
    def open_(body):
        page = open_page(viewport={"width": 320, "height": 800})
        html = HEAD + "<body>" + SCRIPTS + body + "<script src='/rules/page.js'></script>"
        page.route("**/_p.html", lambda r: r.fulfill(body=html, content_type="text/html"))
        page.goto(f"{site}/_p.html")
        page.wait_for_timeout(500)
        return page.evaluate("pageCheck()")

    return open_


def test_a_good_page_is_quiet(report):
    found = report(GOOD)
    check("沒有誤報", found == [], found)


@pytest.mark.parametrize("rule", BAD)
def test_catches(report, rule):
    found = report(BAD[rule])
    check("抓得到", rule in {x["rule"] for x in found}, found)
    check("不牽連別條", {x["rule"] for x in found} <= {rule, "示範內容"}, found)
    check("說明在哪裡、怎麼改", all(x["at"] and x["fix"] for x in found), found)


@pytest.mark.parametrize("case", FINE)
def test_does_not_nag(report, case):
    found = report(GOOD + FINE[case])
    check("沒有誤報", not found, found)


def test_selected_pill_is_part_of_the_background(report):
    """選中的底色是疊在字下面的另一塊時，要算進去。"""
    pill = "<div style='position:relative;background:#fff;display:inline-block'><i style='position:absolute;inset:0;background:{}'></i><span style='position:relative;color:#fff'>選中的分頁</span></div>"
    check("深色底不誤報", report("<h1>頁</h1>" + pill.format("#111")) == [])
    found = report("<h1>頁</h1>" + pill.format("#eee"))
    check("真的看不清楚才報", [x["rule"] for x in found] == ["文字對比"], found)


@pytest.mark.parametrize("page", ["dashboard", "widgets", "today"])
def test_our_own_examples_pass(open_page, site, page):
    p = open_page(viewport={"width": 320, "height": 900})
    p.goto(f"{site}/examples/{page}.html")
    p.wait_for_selector(":root[data-ready]")
    p.wait_for_timeout(1200)
    p.add_script_tag(url=f"{site}/rules/page.js")
    found = p.evaluate("pageCheck()")
    check("自己的範例照規則", not found, found)


@pytest.mark.parametrize("width", [1280, 320])
def test_dashboard_uses_few_whole_sizes(open_page, site, width):
    """儀表板的字（圖表裡的 HTML 也算）最多 6 種，都是整數；圖裡的字量實際顯示的大小。"""
    page = open_page(viewport={"width": width, "height": 900})
    page.goto(f"{site}/examples/dashboard.html")
    page.wait_for_selector(":root[data-ready]")
    page.wait_for_timeout(1200)
    text, svg = (
        page.evaluate("""() => { const out = [new Set(), new Set()]; (function go(n) { for (const e of n.children) { if (/^(style|script|template)$/.test(e.localName)) continue;
      const t = [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim()), r = e.getBoundingClientRect(); if (t && r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) { const m = e.closest('svg') && e.getScreenCTM(); out[+!!m].add(Math.round(parseFloat(getComputedStyle(e).fontSize) * (m ? Math.hypot(m.a, m.b) : 1) * 100) / 100); }
      if (e.shadowRoot) go(e.shadowRoot); go(e); } })(document.body); return out.map(s => [...s].sort((a, b) => a - b)); }""")
    )
    check("六種以內", len(text) <= 6 and len(svg) <= 6, (text, svg))
    check("都是整數", all(abs(v - round(v)) < 0.05 for v in text + svg), (text, svg))


@pytest.mark.parametrize("page", ["degraded", "admin", "widgets", "dashboard", "today"])
@pytest.mark.parametrize("width", [1280, 320])
def test_examples_keep_to_the_scale(open_page, site, page, width):
    p = open_page(viewport={"width": width, "height": 900})
    p.goto(f"{site}/examples/{page}.html")
    p.wait_for_selector(":root[data-ready]")
    p.wait_for_timeout(1200)
    p.add_script_tag(url=f"{site}/rules/page.js")
    found = p.evaluate("pageCheck(['sizes'])")
    check("字級沒有太多", not found, found)


# ---------- 連續同一種排法 ----------

HALF = "<section style='padding:24px 0'><div style='display:flex;gap:24px;align-items:center'>{}</div></section>"
WORDS, SHOT = (
    "<div style='flex:1'><h2>一件事</h2><p>說明這一件事怎麼用。</p></div>",
    "<svg style='flex:1;height:260px;background:#ddd'></svg>",
)
LEFT, RIGHT, WIDE = HALF.format(WORDS + SHOT), HALF.format(SHOT + WORDS), "<section style='padding:24px 0'><h2>只有文字</h2><p>一段話。</p></section>"  # fmt: skip


@pytest.mark.parametrize(
    "body, hits",
    [
        (LEFT * 3, 1),
        (RIGHT * 4, 1),
        (LEFT * 2 + WIDE + LEFT * 2, 0),
        (LEFT + RIGHT + LEFT, 0),
        ("<curio-datatable></curio-datatable>" + LEFT * 3, 0),
        ("<ul>" + LEFT.replace("section", "li").replace("h2", "h3") * 4 + "</ul>", 0),
    ],
)
def test_three_same_sections_in_a_row(open_page, site, body, hits):
    page = open_page(viewport={"width": 1280, "height": 900})
    html = HEAD + "<body><main><h1>頁</h1>" + body + "</main><script src='/rules/page.js'></script>"
    page.route("**/_p.html", lambda r: r.fulfill(body=html, content_type="text/html"))
    page.goto(f"{site}/_p.html")
    found = page.evaluate("pageCheck(['repeat'])")
    check("連三段才提醒", len(found) == hits, found)


# ---------- 焦點與捲動 ----------

LINKS = "<h1>頁</h1>" + "".join(f"<p style='margin:0 0 30px'><a href='#{i}'>第 {i} 個</a></p>" for i in range(60))  # fmt: skip
BAR = "<div style='position:{};{}:0;left:0;width:100%;height:140px;background:{}'></div>"


@pytest.mark.parametrize(
    "bars, hits",
    [
        ("", 0),
        (BAR.format("fixed", "bottom", "#fff"), 1),
        (BAR.format("fixed", "top", "#fff"), 1),
        (BAR.format("fixed", "bottom", "transparent"), 0),
        (
            BAR.format("fixed", "bottom", "#fff")
            + "<style>html{scroll-padding-block:0 160px}body{padding-bottom:160px}</style>",
            0,
        ),
    ],
)
def test_focus_hidden_by_a_stuck_bar(open_page, site, bars, hits):
    page = open_page(viewport={"width": 320, "height": 700})
    html = HEAD + "<body>" + LINKS + bars + "<script src='/rules/page.js'></script>"
    page.route("**/_p.html", lambda r: r.fulfill(body=html, content_type="text/html"))
    page.goto(f"{site}/_p.html")
    found = page.evaluate("pageFocus()")
    check("整個蓋住才算", bool(found) == bool(hits), found)
    check("說得出被誰蓋住", all("蓋住" in x["got"] and x["fix"] for x in found), found)


def test_slow_part_of_a_page_is_named(open_page, site):
    """捲到中間那一段才慢，回報的就是那一段。"""
    page = open_page(viewport={"width": 320, "height": 700})
    html = (
        HEAD + "<body><h1>頁</h1><section id=a style='height:1500px'></section><section id=slow style='height:900px'></section><section id=c style='height:1500px'></section>"
        "<script>addEventListener('scroll', () => { const r = document.querySelector('#slow').getBoundingClientRect(); if (r.top < 200 && r.bottom > 500) { const t = performance.now(); while (performance.now() - t < 70); } })</script><script src='/rules/page.js'></script>"
    )  # fmt: skip
    page.route("**/_p.html", lambda r: r.fulfill(body=html, content_type="text/html"))
    page.goto(f"{site}/_p.html")
    found = page.evaluate("pageScroll()")
    check("抓到慢的那一段", len(found) == 1 and "section#slow" in found[0]["at"], found)


# ---------- 指令 ----------


def run(skill, *words, home=None, cwd=None):
    env = {**os.environ, **({"CURIOBOX_HOME": str(home)} if home else {})}
    r = subprocess.run(
        [sys.executable, skill / "scripts/curiobox.py", *map(str, words)],
        capture_output=True, text=True, encoding="utf-8", env=env, cwd=cwd,
    )  # fmt: skip
    return r.stdout + r.stderr, r.returncode


def test_check_command_only_reports(skill, tmp_path):
    f = tmp_path / "頁 面.html"
    f.write_text(HEAD + "<body><h1>標題</h1><p style='color:#ccc'>看不清楚的字</p><div style='width:700px'>太寬</div></body>", encoding="utf-8")  # fmt: skip
    before = f.read_bytes()
    out, code = run(skill, "check", f, "--json")
    found = {x["rule"] for x in json.loads(out)}
    check("在真的瀏覽器量", found == {"文字對比", "橫向捲動"}, out)
    check("有問題就回傳 1", code == 1)
    check("沒有改到檔案", f.read_bytes() == before and list(tmp_path.iterdir()) == [f])
    f.write_text(
        HEAD + "<body><h1>標題</h1><p>清楚的字</p></body>",
        encoding="utf-8",
    )
    out, code = run(skill, "check", f)
    check("沒問題就說沒問題", code == 0 and "每一條都沒問題" in out, out)


def test_check_command_really_uses_320px(skill, tmp_path):
    f = tmp_path / "窄.html"
    f.write_text(
        HEAD + "<body><h1>標題</h1><div id=w style='min-width:360px'>最窄 360</div></body>",
        encoding="utf-8",
    )
    out, _ = run(skill, "check", f, "--json")
    found = json.loads(out)
    check("360px 的區塊抓得到", [x["rule"] for x in found] == ["橫向捲動"], out)
    check("說的是 320px", "320px" in found[0]["got"], found)
    f.write_text(
        HEAD
        + "<body><h1>標題</h1><script>document.body.dataset.w = innerWidth; if (innerWidth !== 768 || !matchMedia('(width: 768px)').matches) document.body.innerHTML += '<div style=\"width:3000px\">不對</div>'</script></body>",
        encoding="utf-8",
    )
    out, code = run(skill, "check", f, "--width", 768)
    check("指定多寬就是多寬", code == 0, out)
    f.write_text(
        HEAD
        + "<body><h1>標題</h1><script>Object.defineProperty(window, 'innerWidth', { get: () => 500 })</script></body>",
        encoding="utf-8",
    )
    out, code = run(skill, "check", f)
    check("寬度不對就停下來", code not in (0, None) and "不是 320px" in out, out)


def test_check_command_scrolls_and_tabs(skill, tmp_path):
    f = tmp_path / "慢.html"
    f.write_text(
        HEAD + "<body>" + LINKS + BAR.format("fixed", "bottom", "#fff") + "<main>" + LEFT * 3 + "</main>"
        + "<script>addEventListener('scroll', () => { const t = performance.now(); while (performance.now() - t < 70); })</script></body>",
        encoding="utf-8",
    )  # fmt: skip
    out, code = run(skill, "check", f)
    check("焦點被蓋住", "焦點被蓋住" in out and code == 1, out)
    check("捲動掉格，或說明電腦正在忙", "捲動順不順" in out, out)
    check("用電腦寬度看排法", "同一種排法" in out, out)


def test_busy_computer_is_not_the_pages_fault(skill, tmp_path):
    """量的時候電腦正在忙：寫出量到什麼、說明不準，但不算沒過。"""
    f = tmp_path / "忙.html"
    slow = {
        "rule": "捲動順不順",
        "at": "section",
        "got": "捲動時 100 格裡有 9 格超過 50ms",
        "fix": "再量一次",
    }
    f.write_text(
        HEAD + "<body><h1>頁</h1><script>fetch('/curiobox-check-done', { method: 'POST', body: "
        + json.dumps(json.dumps({"width": 320, "found": [], "slow": [slow], "busy": True})) + " })</script></body>",
        encoding="utf-8",
    )  # fmt: skip
    out, code = run(skill, "check", f)
    check("說明不準", code == 0 and "不準" in out and "9 格超過" in out, out)
    out, code = run(skill, "check", f, "--json")
    check("資料裡也註明", code == 0 and json.loads(out)[0]["unsure"], out)


def test_check_command_says_what_is_missing(skill, tmp_path):
    out, code = run(skill, "check", tmp_path / "沒有.html")
    check("找不到檔案", code and "找不到" in out, out)


def test_check_command_tells_browser_trouble_from_page_trouble(skill, tmp_path, monkeypatch):
    """瀏覽器自己開不起來時，說出它的理由，不怪頁面。"""
    page, fake = tmp_path / "頁.html", tmp_path / "chrome"
    page.write_text("<p>好</p>", encoding="utf-8")
    fake.write_text("#!/bin/sh\necho 先說別的 >&2\necho '[1:FATAL:zygote] No usable sandbox!' >&2\necho '#0 0x55' >&2\nexit 1\n", encoding="utf-8")  # fmt: skip
    fake.chmod(0o755)
    monkeypatch.setenv("CURIOBOX_CHROME", str(fake))
    for words in (["check", page], ["keep", page]):
        out, code = run(skill, *words)
        check("說出理由", code and "No usable sandbox" in out and "#0 0x55" not in out, out)
        check("不怪頁面", "頁面可能打不開" not in out and "CURIOBOX_CHROME" in out, out)


def test_fit_changes_the_chart_and_says_why(skill):
    out, _ = run(skill, "fit", "donut", 9)
    check("換圖", "改用 bars" in out and "原因" in out, out)
    out, _ = run(skill, "fit", "series", 3)
    check("太少也換", "改用 kpi" in out, out)
    out, _ = run(skill, "fit", "bars", 6)
    check("剛好就可以", out.startswith("可以"), out)


def test_tables_point_at_real_things(skill):
    d = json.loads((skill / "index.json").read_text(encoding="utf-8"))
    ids, styles, colors = ({x["id"] for x in d[k]} for k in ("components", "styles", "palettes"))
    for id_, _, low, high, less, more, why in d["fits"]:
        check(f"{id_} 的替代都在", {id_, less, more} <= ids and low <= high and len(why) > 6)
    check("四種用途", [p["name"] for p in d["purposes"]] == ["說服", "操作", "閱讀", "體驗"])
    for p in d["purposes"]:
        check(f"{p['name']}的風格都在", set(p["styles"].split()) <= styles, p["styles"])
        check(f"{p['name']}的配色都在", set(p["palettes"].split()) <= colors, p["palettes"])
        check(f"{p['name']}不要用的都在", set(p["avoid"].split()) <= ids, p["avoid"])
        check(f"{p['name']}有得選", len(p["hero"]) >= 4 and len(p["styles"].split()) >= 4)


# ---------- 記住上次用了什麼 ----------


def suggested(out):
    line = next(x for x in out.splitlines() if x.startswith("建議"))
    return (
        line.split("風格 ")[1].split("、")[0],
        line.split("配色 ")[1].split("、")[0],
        line.split("首屏「")[1].split("」")[0],
    )


@pytest.mark.parametrize("purpose", ["說服", "操作", "閱讀", "體驗"])
def test_three_projects_never_look_the_same(skill, tmp_path, purpose):
    home, seen = tmp_path / "home", []
    for k in range(5):
        project = tmp_path / f"p{k}"
        project.mkdir()
        out, _ = run(skill, "recent", "--for", purpose, "--project", project, home=home)
        now = suggested(out)
        for was in seen[-3:]:
            same = sum(a == b for a, b in zip(now, was, strict=True))
            check("至少兩樣不同", same <= 1, (now, was))
        seen.append(now)
        run(skill, "remember", "--style", now[0], "--palette", now[1], "--hero", now[2], "--project", project, home=home)  # fmt: skip


def test_same_project_keeps_its_style(skill, tmp_path):
    a, b, home = tmp_path / "a", tmp_path / "b", tmp_path / "home"
    a.mkdir()
    b.mkdir()
    run(skill, "remember", "--style", "washi", "--palette", "dune", "--project", a, home=home)
    run(skill, "remember", "--style", "swiss", "--palette", "graphite", "--project", b, home=home)
    out, _ = run(skill, "recent", "--for", "操作", "--project", a, home=home)
    check("沿用自己的", "washi" in out and "沿用" in out and "建議" not in out, out)


def test_notes_hold_names_only(skill, tmp_path):
    secret, home = tmp_path / "機密客戶官網", tmp_path / "home"
    secret.mkdir()
    run(skill, "remember", "--style", "瑞士國際主義", "--palette", "我自己調的", "--hero", "機密客戶的標題", "--project", secret, home=home)  # fmt: skip
    text = (home / "recent.json").read_text(encoding="utf-8")
    check("不記專案內容與路徑", "機密" not in text and str(tmp_path) not in text, text)
    check("名稱換成代號，清單外的寫自訂", '"swiss"' in text and text.count("自訂") == 2, text)


@pytest.mark.parametrize("broken", ["{壞掉", "[]", '{"a":1}', '[1, null, {"style": 3}]'])
def test_broken_notes_do_not_matter(skill, tmp_path, broken):
    home = tmp_path / "home"
    home.mkdir()
    (home / "recent.json").write_text(broken, encoding="utf-8")
    out, code = run(skill, "recent", "--for", "閱讀", "--project", tmp_path, home=home)
    check("照常給建議", code == 0 and "建議" in out, out)
    out, code = run(skill, "remember", "--style", "swiss", "--project", tmp_path, home=home)
    check("照常能記", code == 0 and "記下了" in out, out)


def test_document_covers_the_new_steps():
    text = (ROOT / "skill/SKILL.md").read_text(encoding="utf-8")
    for part in (
        "沒有同意就不寫",
        "兩條一起列出來",
        "一律照指定的",
        "只回報",
        "{{用途}}",
        "{{資料量}}",
    ):
        check(f"有「{part}」", part in text)


def test_uneven_gap_says_how_much(report):
    found = [x for x in report(BAD["同一層的間距"]) if x["rule"] == "同一層的間距"]
    check("只說歪掉的那一段", len(found) == 1, found)
    check("說出差多少", "28px" in found[0]["got"] and "差 4px" in found[0]["got"], found)


@pytest.mark.parametrize("page", ["dashboard", "widgets", "degraded", "admin"])
@pytest.mark.parametrize("width", [1280, 320])
def test_examples_keep_even_gaps(open_page, site, page, width):
    p = open_page(viewport={"width": width, "height": 900})
    p.goto(f"{site}/examples/{page}.html")
    p.wait_for_selector(":root[data-ready]")
    p.wait_for_timeout(1000)
    p.add_script_tag(url=f"{site}/rules/page.js")
    found = p.evaluate("pageCheck(['even'])")
    check("間距都一樣", not found, found)
