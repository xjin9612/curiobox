"""刪除分級、送出前確認、寫進網址、表格的密度與選取範圍、訊息選擇、用症狀找改法。"""

import json
import subprocess
from urllib.parse import parse_qs, urlparse

import pytest
from conftest import ROOT
from support import check
from test_data import blank as blank
from test_edge import listen
from test_edge import put as put
from test_skill import run
from test_skill import skill as skill


def here(page):
    """page.url 是快取，等待時不會更新，直接問頁面。"""
    return page.evaluate("location.href")


# ---------- 刪除分級 ----------


def test_confirm_has_three_levels(put):
    page, host, errors = put("confirm")
    listen(page, "confirm", "delete")
    rows = host.locator("li")
    rows.nth(0).locator(".x").click()
    check("能復原的直接刪", lambda: rows.count() == 2)
    check("給復原鈕", host.locator(".undo1").inner_text() == "復原「活動報名表」")
    rows.nth(0).locator(".x").click()
    check(
        "救不回來的先寫後果",
        lambda: host.locator(".ask .q2").inner_text().startswith("外面連過來的網址會失效"),
    )
    host.locator(".ask .bad").click()
    check("確認才刪", lambda: rows.count() == 1)
    rows.nth(0).locator(".x").click()
    box = host.locator("dialog.sure")
    check("寫明連帶刪掉什麼", lambda: "12 張表" in box.inner_text())
    box.locator("input").fill("測試資料")
    page.wait_for_timeout(400)
    box.locator(".bad").click(force=True)
    check("說名稱不一樣", lambda: "再對一次" in box.locator("small").inner_text())
    check("沒有刪", rows.count() == 1)
    box.locator("input").fill("測試資料庫")
    page.keyboard.press("Enter")
    check("名稱對了才刪", lambda: rows.count() == 0 and host.locator("dialog").count() == 0)
    check("只有第一筆能復原", host.locator(".undos button").count() == 1)
    levels = page.evaluate("got.map(x => x[1].level)")
    check("事件寫明是哪一級", levels == ["undo", "ask", "type"], levels)
    check("沒有錯誤", not errors, errors)


@pytest.mark.parametrize("way", ["Escape", "cancel", "outside"])
def test_cancel_deletes_nothing(put, way):
    page, host, _ = put("dialog", "<curio-dialog label='刪除專案' heading='刪除「河岸電影夜」' note='12 張照片會一起刪掉' match='河岸電影夜'></curio-dialog>")  # fmt: skip
    listen(page, "dialog", "close")
    host.locator(".o .b").click()
    page.wait_for_timeout(400)
    check("游標在輸入框", host.evaluate("e => e.root.activeElement?.id") == "sure-i")
    if way == "Escape":
        page.keyboard.press("Escape")
    elif way == "cancel":
        host.locator(".sure .q").click()
    else:
        page.mouse.click(5, 5)
    check("關上並拿掉", lambda: host.locator("dialog.sure").count() == 0)
    check("沒有執行", lambda: page.evaluate("got[0]?.[1].ok") is False)
    check(
        "焦點回到按鈕",
        lambda: host.evaluate("e => e.root.activeElement?.className").startswith("b"),
    )


def test_plain_dialog_is_unchanged(put):
    page, host, _ = put("dialog")
    host.locator(".o .b").click()
    page.wait_for_timeout(400)
    host.locator("input").fill("新名稱")
    page.keyboard.press("Enter")
    check("照樣改名", lambda: host.locator(".v").inner_text() == "新名稱")


@pytest.mark.parametrize("risk", ["ask", "type"])
def test_table_asks_before_deleting(put, risk):
    _page, host, _ = put("datatable", f"<curio-datatable risk={risk} warn='發票也會一起刪掉'></curio-datatable>")  # fmt: skip
    for i in (0, 1):
        host.locator("tbody input").nth(i).check()
    host.locator("[data-a=刪除]").click()
    box = host.locator("dialog.sure")
    check("再寫一次數量", lambda: "刪除 2 筆" in box.locator("h3").inner_text())
    check("寫出是哪幾筆與後果", all(w in box.locator("p").inner_text() for w in ("「觀測站」", "「論壇」", "發票")))  # fmt: skip
    if risk == "type":
        box.locator("input").fill("刪除 2 筆")
    box.locator(".bad").click()
    check("刪掉", lambda: host.locator("tbody tr").count() == 5)
    check("沒有復原鈕", host.locator(".undo1").count() == 0)


# ---------- 表格 ----------


def test_table_says_page_or_all(put):
    page, host, _ = put("datatable", "<div style='width:680px'><curio-datatable total=126></curio-datatable></div>")  # fmt: skip
    listen(page, "datatable", "action")
    host.locator(".all").check()
    said = host.locator(".bar b")
    check("寫明是這頁", lambda: said.inner_text() == "已選這頁 7 筆", said.inner_text())
    host.locator(".whole").click()
    check("改成全部", lambda: said.inner_text() == "已選全部 126 筆", said.inner_text())
    check(
        "刪除鈕也寫數量", host.locator(".ac .del").evaluate("b => b.textContent") == "刪除 126 筆"
    )
    host.locator("tbody input").first.uncheck()
    check("少一筆就不是全部", lambda: said.inner_text() == "已選 6", said.inner_text())
    host.locator(".all").check()
    host.locator(".whole").click()
    host.locator("[data-a=匯出]:visible, .mo:visible").first.click()
    if host.locator(".mn [data-a=匯出]:visible").count():
        host.locator(".mn [data-a=匯出]").click()
    got = page.evaluate("got[0][1]")
    check("事件說是全部", got["all"] and got["count"] == 126, got)
    host.locator(".h input").fill("琳")
    host.locator(".all").check()
    check("搜尋時寫符合的", lambda: said.inner_text() == "已選符合的 2 筆", said.inner_text())


@pytest.mark.parametrize("width", [280, 340, 420, 680])
def test_table_actions_never_spill(put, width):
    page, host, _ = put("datatable", f"<div style='width:{width}px'><curio-datatable total=1260></curio-datatable></div>")  # fmt: skip
    if host.locator(".all").is_visible():
        host.locator(".all").check()
    else:
        host.locator("tbody label").first.click()
        host.locator(".whole", has_text="全選").click()
    check("全選了", lambda: host.locator(".bar b").inner_text() == "已選這頁 7 筆")
    page.wait_for_timeout(400)
    inside = host.evaluate("e => { const o = e.root.querySelector('.o').getBoundingClientRect(), b = e.root.querySelector('.bar').getBoundingClientRect(); return [b.left - o.left, o.right - b.right]; }")  # fmt: skip
    check("操作列在卡片裡", min(inside) >= 0, inside)
    if host.locator(".mo").is_visible():
        out = host.locator(".ac button:visible").all_inner_texts()
        host.locator(".mo").click()
        tucked = host.locator(".mn button").all_inner_texts()
        names = "".join(out + tucked)
        check("每個動作都找得到", all(w in names for w in ("匯出", "停用", "刪除 7 筆")), names)
        check("改選全部也在", host.locator(".whole").is_visible() or "改選全部" in names, names)
        page.keyboard.press("Escape")
        check("Esc 收起來", lambda: not host.locator(".mn").is_visible())


@pytest.mark.parametrize("touch", [False, True])
def test_table_density(open_page, site, touch):
    page = open_page(viewport={"width": 900, "height": 700}, has_touch=touch, is_mobile=touch)
    page.route("**/_d.html", lambda r: r.fulfill(content_type="text/html", body="<!doctype html><html lang=zh-Hant><meta name=viewport content='width=device-width'><div style='width:680px'><curio-datatable></curio-datatable></div><script src=effects/core.js></script><script src=components/ui.js></script><script src=components/datatable.js></script>"))  # fmt: skip
    page.goto(f"{site}/_d.html")
    host = page.locator("curio-datatable")
    tall = "e => [e.offsetHeight, e.root.querySelector('tbody tr').offsetHeight, e.root.querySelector('tbody label').offsetHeight]"
    box, row, _ = host.evaluate(tall)
    host.locator(".dn").click()
    now, slim, hit = host.evaluate(tall)
    check("外框不變", now == box, (box, now))
    check("每列變矮", slim < row, (row, slim))
    check("用手指時仍有 44px", slim >= 44 if touch else slim <= 38, slim)
    check("勾選框點得到整列高", hit >= slim - 2, (hit, slim))
    check("按鈕說明狀態", host.locator(".dn").get_attribute("aria-pressed") == "true")


# ---------- 寫進網址 ----------

ADDR = {
    "tabs": ("<curio-tabs url=tab></curio-tabs>", "tab", "帳單", "e => e.root.querySelector('[aria-selected=true]').textContent", "總覽"),
    "pager": ("<curio-pager url=page total=48 page=1></curio-pager>", "page", "7", "e => e.root.querySelector('.k').textContent", "1"),
    "filter": ("<curio-filter url=task></curio-filter>", "task.who", "小安", "e => e.root.querySelector('select').value", ""),
    "datatable": ("<curio-datatable url=t></curio-datatable>", "t.sort", "用量-desc", "e => { const h = e.root.querySelector('[aria-sort]'); return h ? `${h.textContent}-${h.ariaSort === 'ascending' ? 'asc' : 'desc'}` : ''; }", ""),
}  # fmt: skip
PICK = {
    "tabs": lambda h: h.locator("[role=tab]", has_text="帳單").click(),
    "pager": lambda h: h.evaluate(
        "e => { const i = e.root.querySelector('input'); i.value = 7; i.dispatchEvent(new Event('input')); }"
    ),
    "filter": lambda h: h.locator("select").first.select_option("小安"),
    "datatable": lambda h: h.locator("th button", has_text="用量").click(),
}


@pytest.mark.parametrize("name", ADDR)
def test_state_lives_in_the_address(put, name):
    body, key, want, read, first = ADDR[name]
    page, host, errors = put(name, body)
    query = lambda: parse_qs(urlparse(here(page)).query).get(key, [""])[0]  # noqa: E731
    check("一開始不寫", query() == "" and host.evaluate(read) == first, host.evaluate(read))
    page.wait_for_timeout(550)
    PICK[name](host)
    check("寫進網址", lambda: query() == want, page.url)
    page.reload()
    check("重新整理還在", lambda: host.evaluate(read) == want, host.evaluate(read))
    page.go_back()
    check("上一頁回到原本", lambda: host.evaluate(read) == first, host.evaluate(read))
    page.go_forward()
    check("下一頁又回來", lambda: host.evaluate(read) == want, host.evaluate(read))
    page.goto(page.url.split("?")[0] + f"?{key}=%E4%B8%8D%E5%AD%98%E5%9C%A8")
    check("看不懂的值就忽略", lambda: host.evaluate(read) == first, host.evaluate(read))
    check("沒有錯誤", not errors, errors)


@pytest.mark.parametrize("name", ADDR)
def test_address_is_left_alone_by_default(put, name):
    page, host, _ = put(name)
    was = here(page)
    PICK[name](host)
    page.wait_for_timeout(100)
    check("網址沒有變", here(page) == was, here(page))


def test_search_words_stay_private(put):
    page, host, _ = put("datatable", "<curio-datatable url=t></curio-datatable>")
    host.locator(".h input").fill("小安")
    check("搜尋字不寫", "?" not in here(page), here(page))
    page, host, _ = put("datatable", "<curio-datatable url=t url-find></curio-datatable>")
    host.locator(".h input").fill("小安")
    check("說要寫才寫", lambda: "t.find=" in here(page))
    page.reload()
    check("回來還在", lambda: host.locator("tbody tr").count() == 2)


def test_saved_filters(put):
    page, host, _ = put("filter", "<curio-filter url=task></curio-filter>")
    who = host.locator("select").first
    who.select_option("我")
    host.locator("[data-new]").click()
    host.locator(".v input").fill("我的事")
    page.keyboard.press("Enter")
    chip = host.locator(".v .g")
    check("存成一個", lambda: chip.all_inner_texts() == ["我的事"], chip.all_inner_texts())
    who.select_option("小安")
    chip.click()
    check("按了就套用", lambda: who.input_value() == "我")
    page.reload()
    check("下次還在", lambda: chip.count() == 1)
    host.locator(".v .c .x").click()
    check("拿掉", lambda: chip.count() == 0)
    host.locator(".undo1").click()
    check("救得回來", lambda: chip.count() == 1)


# ---------- 送出前確認 ----------


def test_review_keeps_everything(put):
    page, host, errors = put("review")
    listen(page, "review", "change", "send")
    dd = host.locator("dd span")
    was = dd.all_inner_texts()
    check("沒填寫未填", was[-1] == "未填", was)
    host.locator(".c").nth(1).click()
    host.locator("form input").fill("0911 222 333")
    page.keyboard.press("Enter")
    check("改完還在這頁", lambda: dd.nth(1).inner_text() == "0911 222 333")
    now = dd.all_inner_texts()
    check("其他都在", [*now[:1], *now[2:]] == [*was[:1], *was[2:]], now)
    check("焦點回到更改", host.evaluate("e => e.root.activeElement?.ariaLabel") == "更改電話")
    host.locator(".c").nth(3).click()
    host.locator("form select").select_option("晚上")
    host.locator(".send").click()
    check("改到一半按送出也收下", lambda: page.evaluate("got.at(-1)[0]") == "send" and page.evaluate("got.at(-1)[1]")["時段"] == "晚上")  # fmt: skip
    check("沒有錯誤", not errors, errors)


def test_review_points_at_what_is_missing(put):
    page, host, _ = put("review")
    host.evaluate("e => { e.items = [['收件人', [['姓名', '', { need: true }], ['備註', '']]]]; }")
    listen(page, "review", "send")
    check("送出鈕能按", host.locator(".send").is_enabled())
    host.locator(".send").click()
    check("說還差幾項", lambda: "還有 1 項" in host.locator(".f small").inner_text())
    check("指出是哪一項", host.locator(".r.need dt").all_inner_texts() == ["姓名"])
    check("沒有送出", page.evaluate("got.length") == 0)


def test_review_failure_keeps_content(put):
    _page, host, _ = put("review")
    host.evaluate(
        "e => { window.n = 0; e.save = async () => { if (!n++) throw Error('庫存剛剛賣完，換一個時段'); }; }"
    )
    host.locator(".send").click()
    say = host.locator(".f small")
    check("說明原因", lambda: say.inner_text() == "庫存剛剛賣完，換一個時段", say.inner_text())
    check("內容都在", host.locator("dd span").first.inner_text() == "林書安")
    host.locator(".send").click()
    check("再按就送出", lambda: say.inner_text() == "已送出", say.inner_text())


def test_review_can_go_back_to_the_step(put):
    _, host, _ = put("review")
    host.evaluate("e => { e.edit = async x => { window.asked = x; return '新北市'; }; }")
    host.locator(".c").nth(2).click()
    check("交給頁面改，回來就更新", lambda: host.locator("dd span").nth(2).inner_text() == "新北市")


# ---------- 錯誤時的分頁標題 ----------


@pytest.mark.parametrize("on", [True, False])
def test_title_says_error(put, on):
    page, host, _ = put("errors", f"<title>結帳</title><curio-errors {'retitle' if on else ''}></curio-errors>")  # fmt: skip
    host.locator(".b").click()
    check("標題加上錯誤", page.title() == ("錯誤：結帳" if on else "結帳"), page.title())
    top = host.locator(".e a").all_inner_texts()
    near = [t for t in host.locator("label small").all_inner_texts() if t]
    check("上面和欄位旁寫同一句", top == near and len(top) == 2, (top, near))
    host.locator("input").nth(0).fill("林書安")
    host.locator("input").nth(1).fill("a@example.com")
    check("改好就還原", page.title() == "結帳", page.title())


# ---------- 訊息與症狀 ----------


def node(code):
    out = subprocess.run(
        ["node", "-e", "const b={};b.window=b;const vm=require('vm');vm.createContext(b);vm.runInContext(require('fs').readFileSync('rules/picks.js','utf8'),b);" + code],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout  # fmt: skip
    return json.loads(out)


def test_when_to_tell(skill):
    rows = node("console.log(JSON.stringify(b.TELLS.map(([w,f,id])=>[w,f,id,b.tellBy(Object.fromEntries(f.split(' ').filter(Boolean).map(k=>[k,true])))])))")  # fmt: skip
    check("十個以上的情境", len(rows) >= 10)
    check("至少兩個不用顯示", sum(not r[2] for r in rows) >= 2)
    for what, flags, want, got in rows:
        check(f"{what}：判斷一致", (got or "") == want, (got, want))
        out = run(skill, "tell", *(f"--{f}" for f in flags.split()), "--none")
        check(f"{what}：指令說的一樣", out.startswith(f"用 {want}（") if want else out.startswith("不用顯示"), out)  # fmt: skip


def test_symptoms_find_fixes(skill):
    rows = node("console.log(JSON.stringify(b.SYMPTOMS))")
    ids = {r["id"] for r in json.loads((skill / "index.json").read_text(encoding="utf-8"))["rules"]}
    check("二十種以上", len(rows) >= 20, len(rows))
    said = [w for r in rows for w in r[0].split(" ") if len(w) > 1]
    check(
        "同一句話不會指到兩處", len(said) == len(set(said)), [w for w in said if said.count(w) > 1]
    )
    for words, rules, fixes in rows:
        check(f"{words}：規範都在", set(rules.split()) <= ids, rules)
        check(f"{words}：一到三個改法", 1 <= len(fixes) <= 3)
    asked = [
        "很擠",
        "太亂",
        "太花",
        "看不清楚",
        "不夠精緻",
        "沒重點",
        "灰濛濛",
        "很僵硬",
        "像 AI 做的",
        *(r[0].split(" ")[0] for r in rows),
    ]
    same = node(
        f"console.log(JSON.stringify({json.dumps(asked)}.map(q=>b.symptoms(q)[0]?.[2][0])))"
    )
    for q, fix in zip(asked, same, strict=True):
        out = run(skill, "search", q)
        check(f"「{q}」給改法", bool(fix) and fix in out, out[:200])
    check("找元件時不插嘴", "多半是這樣改" not in run(skill, "search", "按鈕", "日期"))


def test_gallery_answers_symptoms(page, site):
    page.goto(site)
    page.fill("#q", "很擠")
    felt = page.locator("#felt")
    check("給改法", lambda: "24px" in felt.inner_text())
    check("不硬塞元件", page.locator("#grid > :visible").count() == 0)
    felt.locator("a").first.click()
    check("連到那條規範", lambda: page.locator("[data-rule=group]").is_visible() and here(page).endswith("#rules"))  # fmt: skip
    page.go_back()
    page.fill("#q", "按鈕")
    check("找元件照舊", lambda: not felt.is_visible() and page.locator("[data-id=button]").is_visible())  # fmt: skip


# ---------- 色階與範例 ----------


@pytest.mark.parametrize("hex_", ["#2f6fe4", "#a8431a", "#ffe600", "#777777", "#0a0a0a", "#fdfdfd", "#00a86b"])  # fmt: skip
def test_every_step_has_a_job(hex_):
    out = subprocess.run(
        ["node", "--input-type=module", "-e", f"import {{ ramp, roles, ROLES, contrast }} from './tools/ramp.mjs'; const u = roles(ramp('{hex_}')); console.log(JSON.stringify(['light', 'dark'].map(k => [Object.keys(ROLES).every(r => u[k][r]), ...['page', 'surface', 'hover', 'selected'].map(g => contrast(u[k].text.color, u[k][g].color)), contrast(u[k].solid.color, u[k].on)])))"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout  # fmt: skip
    for name, (full, *seen) in zip(("淺色", "深色"), json.loads(out), strict=True):
        check(f"{name}：七種用途都有", full)
        check(f"{name}：字都讀得清楚", min(seen) >= 4.5, seen)


@pytest.mark.parametrize("width", [390, 1280])
def test_broken_part_leaves_the_rest(open_page, site, width):
    page = open_page(viewport={"width": width, "height": 900})
    page.goto(f"{site}/examples/degraded.html")
    page.wait_for_selector(":root[data-ready]")
    stock = page.locator("aside [data-part=stock]")
    check("主要內容還在", page.locator("#table tbody tr").count() == 7)
    check("說讀不到", lambda: "暫時讀不到庫存" in stock.locator(".w").inner_text())
    text = stock.locator(".w").inner_text()
    check("不寫成沒有或 0", "沒有資料" not in text and " 0" not in text, text)
    check("導覽在，數量收起來", page.locator("nav button").count() == 3 and not page.locator("[data-n=stock]").is_visible())  # fmt: skip
    check("其他數量照常", page.locator("[data-n=orders]").is_visible())
    page.locator("#which [role=radio]", has_text="都正常").click()
    check("恢復", lambda: page.locator("[data-n=stock]").is_visible() and page.locator("#low").is_visible())  # fmt: skip
    for go, title in (("stock", "庫存"), ("parcel", "物流"), ("orders", "今天要出的單")):
        page.locator(f"nav [data-go={go}]").click()
        check("分頁真的換內容", page.locator("h1:visible").all_inner_texts() == [title])
        check("表格有資料", lambda g=go: page.locator(f"#{g} tbody tr").count() > 1)
    check("沒有橫向捲動", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
