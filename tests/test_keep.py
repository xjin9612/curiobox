"""改版前後比對內容：規則用清單測，真的開頁面也跑一次。"""

import json
import sys

import pytest
from conftest import ROOT, files_of
from support import check
from test_page_check import run
from test_skill import skill as skill

sys.path.insert(0, str(ROOT / "skill/scripts"))
from keep import compare, report


def page(*texts, links=(), fields=(), charts=0):
    """texts 寫字串，或 (字串, {near, cell, state})。"""
    rows = [(t, {}) if isinstance(t, str) else t for t in texts]
    return {
        "texts": [{"text": t, "near": [], "cell": None, "state": "seen", **more} for t, more in rows],
        "links": [{"href": h, "text": h, "state": "seen"} for h in links],
        "fields": [{"name": n, "label": "", "type": "text", "value": "", "state": "seen"} for n in fields],
        "charts": charts,
    }  # fmt: skip


@pytest.mark.parametrize(
    ("was", "now"),
    [
        ("總額 1,200.00 元", "總額 1200 元"),
        ("更新於 2027-01-05", "更新於 1 月 5 日"),
        ("更新於 2027/1/5", "更新於 Jan 5, 2027"),
        ("下午 2:20 開始", "14:20 開始"),
        ("共 12 筆待處理", "待處理  12"),
        ("成長 +12.4%", "成長  12.4%"),
        ("已售12件", "已售 12 件"),
        ("12:00 AM 截止", "00:00 截止"),
        ("晚上 12:30 截止", "00:30 截止"),
        ("中午 12:00 開會", "12:00 PM 開會"),
        ("09:00 開始", "09:00:00 開始"),
        ("營收12k元", "營收 12000 元"),
    ],
)
def test_same_thing_written_differently(was, now):
    found = compare(page(was), page(now))
    check("不算改", not found["lost"] and not found["changed"] and not found["moved"], found)


@pytest.mark.parametrize(
    ("kind", "was", "now", "said"),
    [
        ("changed", page("退貨 35"), page("退貨 53"), "35 → 53（退貨）"),
        ("changed", page("出發 12:30 AM"), page("出發 12:30 PM"), "12:30 AM → 12:30 PM"),
        ("changed", page("出發 09:00:30"), page("出發 09:00:45"), "09:00:30 → 09:00:45"),
        ("changed", page("折扣50%"), page("折扣50"), "50% → 50（折扣）"),
        ("changed", page("折扣50％"), page("折扣50"), "50％ → 50（折扣）"),
        ("changed", page("50%"), page("50"), "50% → 50"),
        ("changed", page("到期 1 月 5 日"), page("到期 1 月 6 日"), "1 月 5 日 → 1 月 6 日"),
        ("moved", page("加油站 52", "電費 1,180"), page("加油站 1,180", "電費 52"), "52 原本是「加油站」，現在是「電費」"),
        ("moved", page(("128", {"cell": ["北門", "今日"]}), ("164", {"cell": ["北門", "昨日"]})),
         page(("164", {"cell": ["北門", "今日"]}), ("128", {"cell": ["北門", "昨日"]})), "128 原本是「北門・今日」，現在是「北門・昨日」"),
        ("moved", page(("35", {"near": ["退貨"]})), page(("35", {"near": ["出貨"]})), "35 原本是「退貨」"),
        ("lost", page("逾期不受理"), page("歡迎光臨"), "文字「逾期不受理」"),
        ("lost", page("北門 7", "東站 9"), page("北門 7", "東站"), "數字 9（東站）"),
        ("changed", page("不可退貨"), page("可退貨"), "「不可退貨」→「可退貨」"),
        ("lost", page(links=["/help"]), page(), "/help"),
        ("lost", page(fields=["note"]), page(), "欄位「note」"),
        ("shut", page("逾期不受理"), page(("逾期不受理", {"state": "shut"})), "要點開才看得到"),
        ("shut", page("營收 900"), page(("營收 900", {"state": "said"})), "只剩報讀文字或提示"),
        ("ask", page("每日 3 5 8"), page("每日", charts=1), "可能畫成圖了"),
        ("ask", page("營收 46,200"), page("營收 4.6 萬"), "看不到原本的尾數"),
        ("ask", page("成長 -12.4%"), page("成長 12.4%"), "正負號不同"),
        ("more", page("標題"), page("標題", "新的一句"), "「新的一句」"),
    ],
)  # fmt: skip
def test_says_what_happened(kind, was, now, said):
    found = compare(was, now)
    check("說得對", any(said in x for x in found[kind]), found)
    wrong = [k for k, v in found.items() if v and k not in (kind, "more", "ask")]
    check("不歸到別類", not wrong, found)


def box(label="", name="", kind="text", state="seen", value=""):
    return {"label": label, "name": name, "type": kind, "state": state, "value": value}


def test_fields_one_by_one():
    def got(was, now):
        return compare(page() | {"fields": was}, page() | {"fields": now})

    pair = [box("甲", "size", "radio", value="a"), box("乙", "size", "radio", value="b")]
    check("少一個選項", got(pair, pair[:1])["lost"] == ["欄位「乙」"], got(pair, pair[:1]))
    bare = [box(name="size", kind="radio", value=v) for v in "ab"]
    check("沒寫標籤的比選項的值", got(bare, bare[:1])["lost"] == ["欄位「size」"])
    hide = got([box("信箱", "email")], [box("信箱", "email", state="shut")])
    check("收起來要說", hide["shut"] == ["欄位「信箱」，要點開才看得到"] and not hide["lost"], hide)
    same = [box(kind="search")]
    check("什麼都沒寫的，和自己比不算少", not any(got(same, same).values()), got(same, same))
    twice = [box("數量"), box("數量")]
    check("同名的兩個少了一個", len(got(twice, twice[:1])["lost"]) == 1, got(twice, twice[:1]))
    veil = [box("搜尋", kind="search", state="shut"), box("搜尋", kind="search")]
    check("一個藏著一個看得到，和自己比沒有變", not any(got(veil, veil).values()), got(veil, veil))
    was = [box("電話", "home"), box("電話", "work")]
    now = [box("電話", "work"), box("住家電話", "home")]
    check("換順序又改標籤，用名稱認", not got(was, now)["lost"], got(was, now))
    plan = got([box("月繳", "plan", "radio", value="monthly")], [box("月繳", "plan", "radio", value="yearly")])  # fmt: skip
    check("選項送出的值換了", plan["changed"] == ["欄位「月繳」送出的值 monthly → yearly"], plan)
    check("名稱改了標籤沒改就是同一個", not got([box("信箱", "a")], [box("信箱", "b")])["lost"])


def test_same_number_twice_is_still_there():
    """同一個數字原本寫兩次、新的只寫一次，或另一次收起來，都不算少。"""
    was = page("本月營收 900", "營收 900")
    check("寫一次就好", "內容都還在" in report(compare(was, page("本月營收 900"))))
    now = page(("營收 900", {"state": "shut"}), "本月營收 900")
    check("有一個看得到就好", "內容都還在" in report(compare(was, now)))


HEAD = "<!doctype html><html lang=zh-Hant><meta charset=utf-8><body>"
OLD = """<h1>三月的店務</h1><div><small>營收</small><b>NT$ 46,200</b></div><div><small>退貨</small><b>35</b></div>
<table><thead><tr><th>站名<th>今日<th>昨日</thead><tr><td>北門<td>128<td>164</table><p>逾期不受理</p><form><label>店名 <input name=shop></label></form>"""


def test_command_on_real_pages(skill, tmp_path):
    """改用元件、換成分頁之後，照樣認得出哪些還在。"""
    a, b = tmp_path / "舊.html", tmp_path / "新.html"
    a.write_text(HEAD + OLD, encoding="utf-8")
    out, code = run(skill, "keep", a, a)
    check("同一頁沒有差別", code == 0 and "內容都還在" in out, out)
    out, code = run(skill, "keep", a)
    check("只給一頁就列清單", code == 0 and "逾期不受理" in out and "欄位「店名」" in out, out)
    for f in ("effects/core.js", "components/ui.js", *files_of("kpi")):
        (tmp_path / f).parent.mkdir(exist_ok=True)
        (tmp_path / f).write_bytes((ROOT / f).read_bytes())
    b.write_text(
        HEAD
        + """<h1>三月的店務</h1><curio-kpi label="營收" value="46200" unit="元"></curio-kpi><section><h2>退貨</h2><strong>53</strong></section>
<table><thead><tr><th>站名<th>今日<th>昨日</thead><tr><td>北門<td>164<td>128</table><details><summary>規定</summary><p>逾期不受理</p></details>"""
        + "".join(f"<script src={f}></script>" for f in ("effects/core.js", "components/ui.js", *files_of("kpi"))),
        encoding="utf-8",
    )  # fmt: skip
    before = [x.read_bytes() for x in (a, b)]
    out, code = run(skill, "keep", a, b, "--json")
    got = json.loads(out)
    check("元件裡的數字算還在", not any("46" in x for k in ("lost", "changed", "moved") for x in got[k]), got)  # fmt: skip
    check("抄錯的抓得到", got["changed"] == ["35 → 53（退貨）"], got)
    check("兩欄對調抓得到", len(got["moved"]) == 2, got)
    check("收起來的另外列", any("逾期不受理" in x for x in got["shut"]), got)
    check("少的欄位", "欄位「店名」" in got["lost"], got)
    check("有問題就回傳 1", code == 1)
    check("沒有改到檔案", [x.read_bytes() for x in (a, b)] == before)


def test_option_values_come_from_the_page(skill, tmp_path):
    """選項送出的值是從頁面讀出來的。"""
    a, b = tmp_path / "舊.html", tmp_path / "新.html"
    row = "<h1>方案</h1><label><input type=radio name=plan value={}>月繳</label><label><input type=checkbox name=mail value={}>寄通知</label>"
    a.write_text(HEAD + row.format("monthly", "yes"), encoding="utf-8")
    b.write_text(HEAD + row.format("yearly", "no"), encoding="utf-8")
    out, code = run(skill, "keep", a, b)
    check("兩個都說", code == 1 and "monthly → yearly" in out and "yes → no" in out, out)
