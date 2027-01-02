"""操作測試：實際點擊、拖曳、打字，確認每個元件的主要行為。"""

import pytest
from support import check


def test_field(at):
    q = at("field")
    q("input").fill("abc")
    q("input").blur()
    check("輸入框報錯", lambda: "少了" in q("small").inner_text())
    q("input").fill("a@b.co")
    check("輸入框解除錯誤", lambda: "少了" not in q("small").inner_text())


def test_select(page, at):
    q = at("select")
    q(".t").click()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    check("下拉鍵盤", lambda: q("#v").inner_text() == "上午", lambda: q("#v").inner_text())
    q(".t").click()
    page.wait_for_timeout(50)
    q("[role=option] >> nth=4").click()
    check("下拉點選", lambda: q("#v").inner_text() == "傍晚")
    page.evaluate(
        "document.querySelector('[data-id=select] curio-select').setAttribute('options','小,中,大')"
    )
    check("攤開成分段", lambda: q("[role=radio]").count() == 3)
    q("[role=radio] >> nth=0").focus()
    page.keyboard.press("ArrowRight")
    check("分段鍵盤", lambda: q("[aria-checked=true]").inner_text() == "中")


def test_combo(page, at):
    q = at("combo")
    q("input").fill("pyhton")
    check(
        "模糊搜尋",
        lambda: "Python" in q("[role=option] >> nth=0").inner_text(),
        lambda: q("[role=option] >> nth=0").inner_text(),
    )
    q("input").fill("Zig")
    check("新增選項", lambda: "新增" in q("[role=option] >> nth=-1").inner_text())
    page.keyboard.press("Escape")


def test_check(at):
    q = at("check")
    q(".all").click()
    check("全選", lambda: q("li input:checked").count() == 3)
    q("li label >> nth=0").click()
    check("部分選取", lambda: q(".all input").evaluate("e=>e.indeterminate"))


def test_daterange(at):
    q = at("daterange")
    for t, d in (
        ("明天起5天", "共 5 天"),
        ("這週末", "共 2 天"),
        ("12/28 到 1/3", "共 7 天"),
        ("下週五到週二", "共 5 天"),
        ("亂打", "看不懂"),
    ):
        q("input").fill(t)
        check("日期 " + t, lambda: d in q("small").inner_text(), lambda: q("small").inner_text())


def test_money(at):
    q = at("money")
    q("input").fill("(120+30)*4/3")
    q("input").blur()
    check("算式", lambda: q("input").input_value() == "200", lambda: q("input").input_value())
    q("input").fill("1+")
    q("input").blur()
    check("算式不完整", lambda: "不完整" in q("small").inner_text())
    q("input").fill("alert(1)")
    q("input").blur()
    check("不執行程式", lambda: "不完整" in q("small").inner_text())


def test_dialog(page, at):
    q = at("dialog")
    q(".o .b").click()
    page.wait_for_timeout(350)
    q("input").fill("新名字")
    page.keyboard.press("Enter")
    page.wait_for_timeout(1000)
    check(
        "對話框", lambda: q(".v").inner_text() == "新名字" and not q("dialog").evaluate("d=>d.open")
    )
    q(".o .b").click()
    page.wait_for_timeout(350)
    page.keyboard.press("Escape")
    page.wait_for_timeout(1000)
    check("Esc 關閉", lambda: not q("dialog").evaluate("d=>d.open"))


def still(node):
    """等元素停住再往下做：連續幾格畫面位置都一樣。電腦忙的時候，固定等幾毫秒不夠。"""
    node.evaluate(
        """e => new Promise(done => { let was = '', same = 0; (function go() { const at = JSON.stringify(e.getBoundingClientRect());
          same = at === was ? same + 1 : 0; was = at; same < 6 ? requestAnimationFrame(go) : done(); })(); })"""
    )


def test_drawer(page, at):
    q = at("drawer")
    q(".go").click()
    still(q(".g"))
    y = q(".g").bounding_box()["y"]
    q(".g").focus()
    page.keyboard.press("ArrowUp")
    still(q(".g"))
    check("抽屜升高", lambda: q(".g").bounding_box()["y"] < y)
    r = q(".g").bounding_box()
    page.mouse.move(r["x"] + 200, r["y"] + 20)
    page.mouse.down()
    page.mouse.move(r["x"] + 200, r["y"] + 700, steps=6)
    page.mouse.up()
    page.wait_for_timeout(1000)
    check("抽屜甩關", lambda: not q("dialog").evaluate("d=>d.open"))


def test_confirm(page, at):
    q = at("confirm")
    q("li >> nth=0").locator(".x").click()
    page.wait_for_timeout(400)
    check("刪除", lambda: q("li").count() == 2)
    q(".undo1").click()
    page.wait_for_timeout(300)
    check("復原回原位", lambda: "活動報名表" in q("li >> nth=0").inner_text())


def test_skeleton(page, at):
    q = at("skeleton")
    h = q(".w").bounding_box()["height"]
    q(".r").click()
    page.wait_for_timeout(300)
    check(
        "骨架屏不跳",
        lambda: q(".w").bounding_box()["height"] == h and q(".k i").count() >= 4,
        lambda: q(".k i").count(),
    )
    page.wait_for_timeout(2300)
    check("骨架屏結束", lambda: not q(".w.on").count())


def test_empty(at):
    q = at("empty")
    q(".go").click()
    check("空狀態開始", lambda: q("textarea").evaluate("e=>e.getRootNode().activeElement===e"))
    q(".ed button").click()


def test_submit(page, at):
    q = at("submit")
    q(".b").click()
    page.wait_for_timeout(1900)
    check("載入完成", lambda: q(".b").get_attribute("data-s") == "done")


def test_savestate(page, at):
    q = at("savestate")
    q("textarea").fill("abc")
    check("有修改", lambda: q(".s").inner_text() == "有修改")
    page.wait_for_timeout(2000)
    check("自動儲存", lambda: q(".s").inner_text() == "已儲存", lambda: q(".s").inner_text())
    q("label").click()
    q("textarea").fill("d")
    check("離線保留", lambda: "離線" in q(".s").inner_text())
    q("label").click()
    page.wait_for_timeout(1100)
    check("連線補存", lambda: q(".s").inner_text() == "已儲存")


def test_dirtybar(page, at):
    q = at("dirtybar")
    q("input >> nth=0").fill("x")
    q("input >> nth=1").fill("y")
    check("改兩處", lambda: "2 處" in q(".bar span").text_content())
    page.wait_for_timeout(350)
    q(".g").click()
    page.wait_for_timeout(100)
    check(
        "還原", lambda: q("input >> nth=0").input_value() == "觀測站" and not q(".bar.on").count()
    )


def test_accordion(page, at):
    q = at("accordion")
    q("h3 button >> nth=0").click()
    page.wait_for_timeout(350)
    q("h3 button >> nth=1").click()
    check(
        "手風琴",
        lambda: (
            q("section.on").count() == 1
            and q("h3 button >> nth=1").get_attribute("aria-expanded") == "true"
        ),
    )


def test_split(page, at):
    q = at("split")
    r = q(".s").bounding_box()
    page.mouse.move(r["x"] + 7, r["y"] + 60)
    page.mouse.down()
    page.mouse.move(r["x"] - 500, r["y"] + 60, steps=5)
    page.mouse.up()
    check("面板收合", lambda: q(".s").get_attribute("aria-valuenow") == "0")
    page.wait_for_timeout(300)
    q(".s").dblclick()
    check("面板復原", lambda: q(".s").get_attribute("aria-valuenow") == "50")


def test_compare(page, at):
    q = at("compare")
    q("input").focus()
    page.keyboard.press("Home")
    check("前後對比", lambda: page.locator("curio-compare").get_attribute("value") == "0")


def test_jumpback(page, at):
    q = at("jumpback")
    q("[data-to=h3]").click()
    page.wait_for_timeout(900)
    y = q(".s").evaluate("e=>e.scrollTop")
    q(".back").click()
    page.wait_for_timeout(900)
    check("回到剛才", lambda: y > 50 and q(".s").evaluate("e=>e.scrollTop") < 5, y)


def test_filter(at):
    q = at("filter")
    q("select >> nth=0").select_option("小安")
    q("select >> nth=1").select_option("")
    check("篩選", lambda: "共 2 筆" in q("small[aria-live]").inner_text())


def test_spark(page, at):
    q = at("spark")
    q(".card").focus()
    page.keyboard.press("Home")
    check("迷你折線", lambda: q("b >> nth=0").inner_text() == "320")


def test_kpi(page, at):
    at("kpi")
    page.evaluate("document.querySelector('curio-kpi').setAttribute('value',300)")
    check("指標超標", lambda: "高 60" in page.locator("curio-kpi .m").inner_text())


def test_think(page, at):
    q = at("think")
    page.wait_for_timeout(4200)
    check("想完", lambda: "想了 4 步" in q(".h span").inner_text())
    check("不自己收起來", q(".h").get_attribute("aria-expanded") == "true")
    q(".h").click()
    check("思考收合", lambda: q(".h").get_attribute("aria-expanded") == "false")


def test_stream(page, at):
    q = at("stream")
    q(".re").click()
    page.wait_for_timeout(3500)
    q(".s").evaluate("e=>e.scrollTop=0")
    page.wait_for_timeout(700)
    check("不搶捲軸", lambda: q(".s").evaluate("e=>e.scrollTop") == 0 and q(".end").is_visible())


def test_prompt(page, at):
    q = at("prompt")
    q("input[type=file]").set_input_files(
        {"name": "報告.txt", "mimeType": "text/plain", "buffer": b"x"}
    )
    check("附件", lambda: "讀取附件" in q(".r small").inner_text())
    q("textarea").focus()
    page.keyboard.press("Enter")
    check("送出", lambda: q("textarea").input_value() == "" and q(".f li").count() == 0)


def test_cite(at):
    q = at("cite")
    q("button >> nth=1").click()
    check("引用", lambda: "尖峰" in q(".o .on").inner_text())


def test_toolcard(page, at):
    q = at("toolcard")
    q(".b >> nth=1").click()
    page.wait_for_timeout(1800)
    check("工具執行", lambda: "都處理好" in q(".h span").inner_text())
    q(".b").click()
    q(".b >> nth=0").click()
    check("工具拒絕", lambda: "沒有動到" in q(".h span").inner_text())


def test_versions(at):
    q = at("versions")
    q(".n").click()
    check("版本", lambda: "3 / 3" in q(".num").inner_text() and q("ins").count() > 0)


def test_voice(page, at):
    q = at("voice")
    q(".m").click()
    page.wait_for_timeout(3500)
    check("停頓倒數", lambda: "秒後停止" in q("p").inner_text(), lambda: q("p").inner_text())
    page.wait_for_timeout(900)
    check(
        "繼續說取消", lambda: q("p").inner_text().startswith("正在聽"), lambda: q("p").inner_text()
    )
    q(".m").click()


def test_quota(at):
    q = at("quota")
    q("textarea").fill("字" * 500)
    check("用量超過", lambda: "只剩" in q("p").inner_text())


def test_code(at, clip):
    q = at("code")
    q("button").click()
    check(
        "只複製指令",
        lambda: clip().startswith("git clone") and "更新索引" not in clip(),
        lambda: clip(),
    )


def test_diff(at):
    q = at("diff")
    q(".f").click()
    check(
        "展開差異", lambda: q(".l").count() == 12 and not q(".f").count(), lambda: q(".l").count()
    )


def test_terminal(page, at):
    q = at("terminal")
    page.wait_for_timeout(2600)
    q(".pin").click()
    check("跳到錯誤", lambda: q(".hit").count() == 1)


def test_json(at, clip):
    q = at("json")
    q('[data-p="order.items[0]"]').click()
    check("JSON 路徑", lambda: clip() == "order.items[0]", lambda: clip())
    q(".t >> nth=2").click()
    q(".t >> nth=2").click()
    check("JSON 特殊欄位", lambda: q("[data-p='order[\"ship-to\"]']").count() == 1)


def test_logs(page, at):
    q = at("logs")
    overflow = "e=>e.scrollHeight-e.clientHeight"
    check("超出一頁", lambda: q(".s").evaluate(overflow) > 60, timeout=8)
    q(".s").evaluate("e=>e.scrollTop=0")
    page.wait_for_timeout(1500)
    check(
        "日誌暫停",
        lambda: "多了" in q(".m").inner_text() and q(".s").evaluate("e=>e.scrollTop") == 0,
    )


def test_keys(page, at):
    q = at("keys")
    q(".t").focus()
    page.keyboard.press("b")
    check("快捷鍵", lambda: "粗體" in q("small").inner_text())
    page.keyboard.down("?")
    check("按住顯示", lambda: q(".t.on").count() == 1)
    q(".b").hover()
    page.mouse.move(5, 5)
    check("滑鼠經過按鈕不會收掉", q(".t.on").count() == 1)
    page.keyboard.up("?")
    check("放開收起", lambda: q(".t.on").count() == 0)


def test_env(at):
    q = at("env")
    q("[data-v=prod]").click()
    q(".b").click()
    check("正式環境二次確認", lambda: "再按" in q(".b").inner_text())


def test_button(page, at):
    q = at("button")
    q(".b").click()
    page.wait_for_timeout(300)
    x = q(".b").inner_text()
    q(".b").click()
    page.wait_for_timeout(300)
    check("按鈕可反悔", lambda: x != "寄出信件" and q(".b").inner_text() == "寄出信件", x)


def test_segment(page, at):
    q = at("segment")
    q("[role=radio] >> nth=0").click()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    check(
        "分段控制",
        lambda: page.locator("curio-segment").get_attribute("value") == "月",
        lambda: page.locator("curio-segment").get_attribute("value"),
    )


def test_address(at):
    q = at("address")
    check(
        "地址拆欄",
        lambda: (
            q("[data-k=phone]").input_value() == "0912-345-678"
            and "和平東路" in q("[data-k=address]").input_value()
        ),
        lambda: q("[data-k=phone]").input_value(),
    )


def test_tabs(page, at):
    q = at("tabs")
    q("[role=tab] >> nth=1").click()
    page.keyboard.press("ArrowRight")
    check("分頁鍵盤", lambda: "成員管理" in q(".p").inner_text(), lambda: q(".p").inner_text())
    page.evaluate("document.querySelector('curio-tabs').style.setProperty('--w','340px')")
    page.wait_for_timeout(200)
    q(".more").click()
    q(".m button").last.click()
    check(
        "更多裡的分頁換到外面",
        lambda: (
            q("[aria-selected=true]").inner_text() == "串接"
            and q("[aria-selected=true]").is_visible()
        ),
    )


def test_sidebar(page, at):
    q = at("sidebar")
    x = q("[data-v=專案] svg").bounding_box()["x"]
    q(".tg").click()
    page.wait_for_timeout(500)
    check(
        "側欄圖示不動",
        lambda: (
            abs(q("[data-v=專案] svg").bounding_box()["x"] - x) < 0.5
            and q(".n").bounding_box()["width"] < 70
        ),
    )
    q("[data-v=專案]").click()
    check("側欄切換", lambda: q(".p b").inner_text() == "專案")


def test_command(page, at):
    q = at("command")
    q(".b").click()
    q("input").fill("匯出")
    page.keyboard.press("Enter")
    check("搜尋面板", lambda: "匯出報表" in q(".o small").inner_text())
    q(".b").click()
    page.wait_for_timeout(100)
    check("常用排前", lambda: "匯出報表" in q("[role=option] >> nth=0").inner_text())
    page.keyboard.press("Escape")


def test_command_finds_by_initials(page, at):
    q = at("command")
    page.locator("curio-command").evaluate(
        "e => { e.items = [['wide code'], ['window dark color'], ['切換深淺色', 'T', 'dark mode'], ['Save As PDF']]; }"
    )
    q(".b").click()
    names = lambda: q("[role=option] .cut").all_inner_texts()  # noqa: E731
    q("input").fill("wdc")
    check("只打字頭也找得到", lambda: names()[0] == "window dark color", names)
    check("標出符合的字", q("[role=option] >> nth=0 >> mark").all_inner_texts() == ["w", "d", "c"])
    q("input").fill("切淺")
    check("中文跳著打", lambda: names() == ["切換深淺色"], names)
    q("input").fill("dark")
    check("整段相連的排前面", lambda: names()[0] == "window dark color", names)
    check("別的叫法也算", "切換深淺色" in names())
    q("input").fill("zzz")
    check("不亂湊", lambda: "找不到" in q("[role=option]").inner_text())


def test_submenu(page, at):
    q = at("submenu")
    q(".b").click()
    q(".a button >> nth=1").hover()
    page.wait_for_timeout(400)
    q(".s button >> nth=1").click()
    check("子選單", lambda: "寄信邀請" in q("small").inner_text())
    q(".b").click()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    check(
        "子選單鍵盤", lambda: "複製連結" in q("small").inner_text(), lambda: q("small").inner_text()
    )


def test_crumbs(at):
    q = at("crumbs")
    q("[data-x]").click()
    check("麵包屑展開", lambda: q("li").count() == 5)
    q('[data-i="3"]').click()
    q(".m button >> nth=1").click()
    check("換同層", lambda: "椅子" in q("ol").inner_text())


def test_pager(page, at):
    q = at("pager")
    q("input").focus()
    page.keyboard.press("ArrowRight")
    check(
        "頁碼",
        lambda: q(".k").inner_text() == "13" and "241" in q(".v").inner_text(),
        lambda: q(".v").inner_text(),
    )


def test_steps(page, at):
    q = at("steps")
    q(".now .b >> nth=1").click()
    page.wait_for_timeout(400)
    q(".now .b >> nth=0").click()
    page.wait_for_timeout(400)
    q(".h >> nth=0").click()
    page.wait_for_timeout(400)
    q(".now .b >> nth=2").click()
    check(
        "步驟摘要",
        lambda: (
            "L・修改" in q("li >> nth=0").inner_text()
            and q(".now .h").text_content().startswith("包裝")
        ),
        lambda: q("li >> nth=0").inner_text(),
    )


def test_toc(page, at):
    q = at("toc")
    q("nav button >> nth=3").click()
    page.wait_for_timeout(1000)
    check(
        "目錄",
        lambda: q("[aria-current]").inner_text() == "後來怎麼做",
        lambda: q("[aria-current]").inner_text(),
    )


def test_topbar(page, at):
    q = at("topbar")
    q(".s").evaluate("e=>e.scrollTop=90")
    page.wait_for_timeout(150)
    a = q(".on.up").count()
    q(".s").evaluate("e=>e.scrollTop=70")
    page.wait_for_timeout(150)
    check("頂欄收合與返回", lambda: a == 1 and q(".on").count() == 1 and q(".up").count() == 0)


def test_tooltip(page, at):
    q = at("tooltip")
    q(".x >> nth=0").hover()
    page.wait_for_timeout(500)
    a = q(".p").inner_text()
    q(".x >> nth=3").hover()
    page.wait_for_timeout(400)
    check("提示滑過去", lambda: a == "復原" and q(".p.on").inner_text() == "留言給所有人")


def test_lightbox_takes_plain_urls(page, at):
    """格子的圖只給網址也要讀得到。"""
    q = at("lightbox")
    host = page.locator("[data-id=lightbox] curio-lightbox")
    host.evaluate("e => { e.items = [['社群圖', 'brand/social.png']]; }")
    check("讀到圖", lambda: q(".g img").evaluate("i => i.naturalWidth") == 1280)


def test_lightbox(page, at):
    q = at("lightbox")
    q(".g button >> nth=0").click()
    page.wait_for_timeout(500)
    page.keyboard.press("ArrowRight")
    r = q(".v").bounding_box()
    page.mouse.move(r["x"] + 200, r["y"] + 100)
    page.mouse.down()
    page.mouse.move(r["x"] + 200, r["y"] + 260, steps=5)
    page.mouse.up()
    page.wait_for_timeout(1600)
    check("燈箱下拉關閉", lambda: not q("dialog").evaluate("d=>d.open"))


def test_tour(page, at):
    q = at("tour")
    q(".go").click()
    page.wait_for_timeout(600)
    q("[data-t] >> nth=0").click()
    a = q(".t p").inner_text()
    q(".nx").click()
    q(".nx").click()
    q(".nx").click()
    check("導覽", lambda: "就是這樣" in a and q(".o.on").count() == 0, a)


def test_context(page, at):
    q = at("context")
    q(".f").click(button="right")
    q(".m button >> nth=1").click()
    check("右鍵選單", lambda: "重新命名" in q("small").inner_text())
    q(".f").click(button="right")
    r = q(".d").bounding_box()
    page.mouse.move(r["x"] + 60, r["y"] + 20)
    page.mouse.down()
    page.wait_for_timeout(300)
    page.mouse.up()
    page.wait_for_timeout(700)
    a = "刪除：完成" in q("small").inner_text()
    page.mouse.down()
    page.wait_for_timeout(1500)
    page.mouse.up()
    check("按住才刪除", lambda: not a and "刪除：完成" in q("small").inner_text())


def test_context_shortcuts(page, at):
    q = at("context")
    q(".f").focus()
    page.keyboard.press("F2")
    check("沒打開選單也能用", lambda: "重新命名" in q("small").inner_text())
    page.keyboard.press("Enter")
    check("選單右側寫著快捷鍵", q("kbd").all_inner_texts() == ["O", "F2", "Ctrl D", "Delete"])
    page.keyboard.press("Control+d")
    check("打開時按了就執行", lambda: "建立副本" in q("small").inner_text())
    page.keyboard.press("Delete")
    check(
        "危險動作只停在那一項", lambda: q(".d").evaluate("e => e.getRootNode().activeElement === e")
    )
    page.wait_for_timeout(300)
    check("沒有刪掉", "刪除：完成" not in q("small").inner_text())


def test_errorpage(page, at, clip):
    q = at("errorpage")
    q(".r .b >> nth=0").click()
    page.wait_for_timeout(1100)
    q(".r .b >> nth=0").click()
    page.wait_for_timeout(1100)
    check("重試", lambda: q(".r .b >> nth=0").inner_text() == "完成")
    q(".r .b >> nth=1").click()
    check("複製錯誤碼", lambda: clip() == "ERR-5021", lambda: clip())


def test_offline(page, at):
    q = at("offline")
    q(".t").click()
    check("離線", lambda: q(".g button:disabled").count() == 2)
    q(".t").click()
    check("恢復連線", lambda: q(".g button:disabled").count() == 0)


def test_badge(at):
    q = at("badge")
    q(".b >> nth=0").click()
    a = q(".n").inner_text()
    q(".b >> nth=1").click()
    q(".b >> nth=1").click()
    check("徽章", lambda: a == "8" and q(".n.dot").count() == 1)
    q(".b >> nth=2").click()
    check("徽章歸零", lambda: q(".n.no").count() == 1)


def test_table(page, at):
    q = at("table")
    q("th button >> nth=3").click()
    a = q("tbody td >> nth=0").inner_text()
    page.wait_for_timeout(450)
    x = q("tbody tr >> nth=0").locator("td >> nth=1").bounding_box()
    y = q("tbody tr >> nth=1").locator("td >> nth=2").bounding_box()
    page.mouse.move(x["x"] + 20, x["y"] + 20)
    page.mouse.down()
    page.mouse.move(y["x"] + 20, y["y"] + 20, steps=5)
    page.mouse.up()
    check(
        "表格排序與小計",
        lambda: a == "備份" and "4 格" in q(".f").inner_text() and "700" in q(".f").inner_text(),
        lambda: q(".f").inner_text(),
    )


def test_sortable(page, at):
    q = at("sortable")
    q("li >> nth=0").click()
    q("li >> nth=1").click()
    page.wait_for_timeout(100)
    r = q("li >> nth=0").bounding_box()
    page.mouse.move(r["x"] + 100, r["y"] + 20)
    page.mouse.down()
    page.mouse.move(r["x"] + 100, r["y"] + 170, steps=8)
    a = q("li.up").get_attribute("data-n")
    page.mouse.up()
    page.wait_for_timeout(400)
    check(
        "多選排序",
        lambda: a == "2" and "更新文件、發布版本、確認規格、寫測試" in q("small").inner_text(),
        lambda: q("small").inner_text(),
    )
    q("li >> nth=0").focus()
    page.keyboard.press("Alt+ArrowDown")
    check(
        "鍵盤排序",
        lambda: q("small").inner_text().startswith("順序：發布版本、更新文件"),
        lambda: q("small").inner_text(),
    )


def test_counter(page, at):
    q = at("counter")
    q(".b >> nth=0").click()
    check(
        "數字滾動",
        lambda: (
            q(".v").get_attribute("aria-label") == "13,730" and "+1,250" in q(".g").inner_text()
        ),
    )


def test_kanban(page, at):
    q = at("kanban")
    r = q(".k >> nth=0").bounding_box()
    c = q(".c >> nth=1").bounding_box()
    page.mouse.move(r["x"] + 30, r["y"] + 20)
    page.mouse.down()
    page.mouse.move(c["x"] + 60, c["y"] + 60, steps=8)
    a = q(".gap").count()
    page.mouse.up()
    page.wait_for_timeout(350)
    q(".c >> nth=0").locator(".k").focus()
    page.keyboard.press("ArrowRight")
    check(
        "看板",
        lambda: a == 1 and "4/3" in q(".full h3").inner_text(),
        lambda: q(".c >> nth=1").inner_text(),
    )


def test_tree(page, at):
    q = at("tree")
    r = q('[data-t="讀我.txt"] .n').bounding_box()
    f = q("[data-t=圖片] > .n").bounding_box()
    page.mouse.move(r["x"] + 60, r["y"] + 20)
    page.mouse.down()
    page.mouse.move(f["x"] + 60, f["y"] + 20, steps=6)
    page.wait_for_timeout(800)
    a = q("[data-t=圖片]").get_attribute("aria-expanded")
    page.mouse.up()
    page.wait_for_timeout(300)
    check(
        "拖進資料夾", lambda: a == "true" and q('[data-t=圖片] [data-t="讀我.txt"]').count() == 1, a
    )


def test_timeline(at):
    q = at("timeline")
    q("button").click()
    a = q(".sm").count()
    q("button").click()
    check("時間軸", lambda: a == 3 and q(".sm").count() == 0)


def test_heatmap(page, at):
    q = at("heatmap")
    q(".g").focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Shift+ArrowRight")
    check("熱力圖", lambda: "18–20 時" in q(".f").inner_text(), lambda: q(".f").inner_text())


def test_bars(at):
    q = at("bars")
    q("button >> nth=1").click()
    check(
        "長條圖差距",
        lambda: q("b >> nth=0").inner_text() == "−16" and q("b >> nth=3").inner_text() == "+15",
        lambda: q("b >> nth=0").inner_text(),
    )


def test_longlist(page, at):
    q = at("longlist")
    q(".s").evaluate("e=>e.scrollTop=48*1250")
    page.wait_for_timeout(200)
    check(
        "長清單",
        lambda: q(".p.on").inner_text() == "M" and q("li").count() < 14,
        lambda: q(".p").inner_text(),
    )


def test_gantt(page, at):
    q = at("gantt")
    q(".t >> nth=0").focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    check(
        "甘特圖連動",
        lambda: (
            "開發" in q("small").inner_text()
            and "第 6 到 9" in q(".t >> nth=1").get_attribute("aria-label")
        ),
        lambda: q(".t >> nth=1").get_attribute("aria-label"),
    )


def test_carousel(page, at):
    q = at("carousel")
    q(".x >> nth=1").click()
    page.wait_for_timeout(900)
    check("輪播", lambda: q(".k.on b").inner_text() == "雲霧森林")


def test_crop(page, at):
    q = at("crop")
    q(".r").focus()
    w = q(".r").bounding_box()["width"]
    page.keyboard.press("+")
    check("裁切縮放", lambda: q(".r").bounding_box()["width"] > w)


def test_audio(page, at):
    q = at("audio")
    q(".pl").click()
    page.wait_for_timeout(1500)
    a = int(q(".w").get_attribute("aria-valuenow"))
    q(".pl").click()
    check("音訊播放", lambda: a >= 1 and q(".pl").get_attribute("aria-label") == "播放", a)
    q(".w").focus()
    page.keyboard.press("ArrowRight")
    check("音訊跳轉", lambda: int(q(".w").get_attribute("aria-valuenow")) > a)


def test_video(page, at):
    q = at("video")
    r = q(".s").bounding_box()
    page.mouse.move(r["x"] + r["width"] * 0.4, r["y"] + 20)
    check("影片預覽", lambda: "海面" in q(".p span").inner_text() and q(".p.on").count() == 1)
    page.mouse.down()
    page.mouse.up()
    check("影片跳轉", lambda: 20 < int(q(".s").get_attribute("aria-valuenow")) < 28)


def test_masonry(page, at):
    q = at("masonry")
    q(".b").click()
    a = q(".g button").count()
    page.wait_for_timeout(600)
    q(".g button >> nth=2").click()
    page.wait_for_timeout(1500)
    check("瀑布流", lambda: a == 8 and q(".g button").count() == 7)


def test_ticket(page, at):
    q = at("ticket")
    r = q(".s").bounding_box()
    page.mouse.move(r["x"] + 80, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + 80, r["y"] + 70, steps=4)
    page.mouse.up()
    page.wait_for_timeout(600)
    a = q(".done").count()
    page.mouse.move(r["x"] + 80, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + 80, r["y"] + 140, steps=6)
    page.mouse.up()
    page.wait_for_timeout(700)
    check("撕票", lambda: a == 0 and q(".done").count() == 1)


def test_dash(page, at):
    q = at("dash")
    r = q(".k >> nth=1").bounding_box()
    page.mouse.move(r["x"] + 40, r["y"] + 50)
    page.mouse.down()
    page.mouse.move(r["x"] - 230, r["y"] + 50, steps=4)
    page.mouse.up()
    check("抓卡片本身不會動", q(".k >> nth=1").bounding_box()["x"] == r["x"])
    x, y = r["x"] + r["width"] - 24, r["y"] + 24
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 270, y, steps=8)
    a = q(".d.on").count()
    page.mouse.up()
    page.wait_for_timeout(450)
    B = [q(f".k >> nth={i}").bounding_box() for i in range(5)]
    hit = any(
        B[i]["x"] + 2 < B[j]["x"] + B[j]["width"]
        and B[j]["x"] + 2 < B[i]["x"] + B[i]["width"]
        and B[i]["y"] + 2 < B[j]["y"] + B[j]["height"]
        and B[j]["y"] + 2 < B[i]["y"] + B[i]["height"]
        for i in range(5)
        for j in range(i)
    )
    check("儀表板不重疊", a == 1 and not hit and B[1]["x"] < r["x"] - 200)


def test_scrollshadow(page, at):
    q = at("scrollshadow")
    q(".s").evaluate("e=>e.scrollTop=9999")
    page.wait_for_timeout(200)
    check(
        "捲動陰影",
        lambda: (
            q(".m.no").count() == 1
            and q(".o").evaluate("e=>+e.style.getPropertyValue('--b')") < 0.05
        ),
    )


def test_windows(page, at):
    q = at("windows")
    r = q(".h >> nth=1").bounding_box()
    o = q(".o").bounding_box()
    page.mouse.move(r["x"] + 30, r["y"] + 20)
    page.mouse.down()
    page.mouse.move(o["x"] + 8, o["y"] + 90, steps=8)
    a = q(".g.on").count()
    page.mouse.up()
    page.wait_for_timeout(450)
    w = q(".w >> nth=1").bounding_box()["width"]
    check("視窗靠邊", a == 1 and abs(w - o["width"] / 2) < 16, w)


def test_viewport(at):
    q = at("viewport")
    q('[data-w="400"]').click()
    check(
        "尺寸預覽",
        lambda: "400px，三欄" in q("small").inner_text(),
        lambda: q("small").inner_text(),
    )


def test_flip(page, at):
    q = at("flip")
    q(".r").click()
    page.wait_for_timeout(1300)
    check(
        "翻頁牌",
        lambda: (
            "花蓮" in q(".r").get_attribute("aria-label")
            and q(".c >> nth=6").locator(".a i").get_attribute("data-c") == "花"
        ),
    )


def test_readalong(page, at):
    q = at("readalong")
    q(".p span >> nth=5").click()
    page.wait_for_timeout(1200)
    check(
        "朗讀標示",
        lambda: q(".p .d").count() >= 6 and q(".p .n").count() == 1,
        lambda: q(".p .d").count(),
    )
    q(".b").click()
    check("停止朗讀", lambda: q(".p .n").count() == 0)


def test_sidenote(at):
    q = at("sidenote")
    q("button >> nth=1").hover()
    check("旁註", lambda: q(".n.on").count() == 1)


def test_stars(page, at):
    q = at("stars")
    a = q("output").inner_text()
    q("input").focus()
    page.keyboard.press("Home")
    page.wait_for_timeout(900)
    check("星圖時間", lambda: q("output").inner_text() != a)


def test_switch(page, at):
    q = at("switch")
    q("button").click()
    a = q("button").get_attribute("aria-busy")
    page.wait_for_timeout(1300)
    check("開關等待", lambda: a == "true" and q("button").get_attribute("aria-checked") == "true")


def test_radio(page, at):
    q = at("radio")
    q("label >> nth=1").click()
    page.keyboard.press("ArrowDown")
    check("單選", lambda: page.locator("curio-radio").get_attribute("value") == "自己來拿")


def test_stepper(page, at):
    q = at("stepper")
    q(".x >> nth=1").click()
    a = q(".v span").inner_text()
    r = q(".v").bounding_box()
    page.mouse.move(r["x"] + 60, r["y"] + 25)
    page.mouse.down()
    page.mouse.move(r["x"] + 200, r["y"] + 25, steps=4)
    page.wait_for_timeout(600)
    page.mouse.up()
    check(
        "步進器拖曳",
        lambda: a == "13" and int(q(".v span").inner_text().replace(",", "")) > 30,
        lambda: q(".v span").inner_text(),
    )


def test_rate(page, at):
    q = at("rate")
    q("input").focus()
    page.keyboard.press("ArrowRight")
    check("半顆星", lambda: q("b").inner_text() == "4.0", lambda: q("b").inner_text())


def test_copy(page, at, clip):
    q = at("copy")
    q(".b").click()
    page.wait_for_timeout(200)
    check(
        "複製",
        lambda: (
            clip() == "https://example.com/papercrane" and "example.com" in q(".b").inner_text()
        ),
    )


def test_splitbutton(at):
    q = at("splitbutton")
    q(".more").click()
    q(".m button >> nth=1").click()
    check(
        "分割按鈕",
        lambda: q(".go").inner_text() == "壓縮後合併" and "壓縮後合併" in q("small").inner_text(),
    )


def test_password(at):
    q = at("password")
    q("input").fill("abc12345")
    a = q("small").inner_text()
    q("input").fill("abc12345!x")
    check("密碼", lambda: "再 2 個字" in a and q(".k .on").count() == 4, a)


def test_tags(page, at):
    q = at("tags")
    q("input").focus()
    page.evaluate("navigator.clipboard.writeText('React, 動畫、設計')")
    page.keyboard.press("Control+v")
    page.wait_for_timeout(150)
    a = q("li").count()
    page.keyboard.press("Backspace")
    page.keyboard.press("Backspace")
    check("標籤", lambda: a == 4 and q("li").count() == 3, a)


def test_timeslot(page, at):
    q = at("timeslot")
    r = q(".t").bounding_box()

    def px(h):
        return r["x"] + r["width"] * (h - 8) / 12

    page.mouse.move(px(11), r["y"] + 30)
    page.mouse.down()
    page.mouse.move(px(16), r["y"] + 30, steps=8)
    page.mouse.up()
    check("時段擋住", lambda: "11:00 到 13:00" in q("p").inner_text(), lambda: q("p").inner_text())


def test_longtext(at):
    q = at("longtext")
    q("textarea").fill("字" * 110)
    a = q("small").inner_text()
    q("textarea").fill("字" * 125)
    check("多行文字", lambda: "還能寫 10" in a and "超過 5" in q("small").inner_text(), a)


def test_color(page, at):
    q = at("color")
    q(".h input").fill("#ffffff")
    check(
        "對比值",
        lambda: "21.0:1" in q(".p").inner_text() and "黑字" in q(".h small").inner_text(),
        lambda: q(".p").inner_text(),
    )
    q(".r input >> nth=2").focus()
    page.keyboard.press("ArrowLeft")
    check("選色滑桿", lambda: page.locator("curio-color").get_attribute("value") != "#ffffff")


def test_sign(page, at):
    q = at("sign")
    r = q("canvas").bounding_box()
    page.mouse.move(r["x"] + 40, r["y"] + 50)
    page.mouse.down()
    page.mouse.move(r["x"] + 160, r["y"] + 80, steps=6)
    page.mouse.up()
    a = q(".r .b >> nth=0").is_enabled()
    q(".r .b >> nth=0").click()
    check("簽名復原", lambda: a and q(".r .b >> nth=0").is_disabled())


def test_errors(page, at):
    q = at("errors")
    q(".b").click()
    a = q(".e a").count()
    q(".e a >> nth=0").click()
    page.keyboard.type("Jin")
    q("[name=email]").fill("a@b.co")
    q(".b").click()
    check("錯誤摘要", lambda: a == 2 and "已送出" in q(".e").inner_text())


def test_otp(page, at):
    q = at("otp")
    q("input").fill("111111")
    page.wait_for_timeout(700)
    a = q("input").input_value()
    q("input").fill("246810")
    page.wait_for_timeout(700)
    check("驗證碼", lambda: a == "" and "成功" in q("small").inner_text())
    q("input").fill("111111")
    q("input").fill("246810")
    page.wait_for_timeout(700)
    check("馬上重貼時，前一組的結果不會清掉新的", q("input").input_value() == "246810")


def test_calendar(page, at):
    q = at("calendar")
    q(".x >> nth=1").click()
    x = q(".g button >> nth=4").bounding_box()
    y = q(".g button >> nth=9").bounding_box()
    page.mouse.move(x["x"] + 9, x["y"] + 9)
    page.mouse.down()
    page.mouse.move(y["x"] + 9, y["y"] + 9, steps=12)
    page.mouse.up()
    check("日曆拖選", lambda: "共 6 天" in q("p").inner_text(), lambda: q("p").inner_text())


def test_upload(page, at):
    q = at("upload")
    q("input").set_input_files({"name": "照片.png", "mimeType": "image/png", "buffer": b"x"})
    a = q("li").count()
    page.wait_for_timeout(5500)
    m = q("li").filter(has_text="會斷線")
    s = m.inner_text()
    m.locator("button").click()
    page.wait_for_timeout(3500)
    check("續傳", lambda: a == 3 and "停在 62%" in s and "完成" in m.inner_text(), s)


def test_upload_says_why_not(at):
    q = at("upload")
    q("input").set_input_files(
        [
            {"name": "帳單.pdf", "mimeType": "application/pdf", "buffer": b"x"},
            {"name": "影片.mp4", "mimeType": "video/mp4", "buffer": b"x"},
            {"name": "空的.pdf", "mimeType": "application/pdf", "buffer": b""},
            {"name": "很大.png", "mimeType": "image/png", "buffer": b"x" * (11 * 1048576)},
        ]
    )
    check("合的加進來", lambda: q("li").filter(has_text="帳單").count() == 1)
    text = q(".bad").inner_text()
    check("數得出幾個沒加", "3 個沒有加進來" in text, text)
    for part in ("只收 PDF、圖片", "檔案是空的", "11 MB，超過 10 MB"):
        check(f"寫出「{part}」", part in text, text)
    for i in range(4):
        q("input").set_input_files({"name": f"{i}.png", "mimeType": "image/png", "buffer": b"xy"})
    check("滿了就說滿了", lambda: "已經滿 5 個" in q(".bad").inner_text())
    q(".bad button").click()
    check("看完可以收起來", lambda: not q(".bad").is_visible())


def test_presence(at):
    q = at("presence")
    q("button >> nth=0").click()
    check("在線狀態", lambda: q("small >> nth=0").inner_text() == "忙碌")


def test_story(page, at):
    q = at("story")
    q(".s").evaluate("e=>e.scrollTop=9999")
    page.wait_for_timeout(1500)
    check("捲動敘事", lambda: "開花" in q(".s .on").inner_text())


def test_popover(page, at):
    q = at("popover")
    q(".a").focus()
    [page.keyboard.press("ArrowUp") for _ in range(7)]
    check("浮動卡片翻面", lambda: q(".c.dn").count() == 1)


def test_tabbar(page, at):
    q = at("tabbar")
    r = q(".n").bounding_box()
    page.mouse.move(r["x"] + 40, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] * 0.7, r["y"] + 30, steps=8)
    page.mouse.up()
    page.wait_for_timeout(500)
    check(
        "底部導覽拖曳",
        lambda: page.locator("curio-tabbar").get_attribute("value") == "訊息",
        lambda: page.locator("curio-tabbar").get_attribute("value"),
    )
    q("[data-v=探索]").click()
    check("底部導覽點選", lambda: q("[aria-current]").get_attribute("data-v") == "探索")


def test_liquid(page, at):
    q = at("liquid")
    r = q(".o").bounding_box()
    page.mouse.move(r["x"] + r["width"] - 20, r["y"] + 150)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] - 60, r["y"] + 150, steps=4)
    page.mouse.up()
    page.wait_for_timeout(900)
    a = q(".a b").inner_text()
    page.mouse.move(r["x"] + r["width"] - 20, r["y"] + 150)
    page.mouse.down()
    page.mouse.move(r["x"] + 60, r["y"] + 150, steps=8)
    page.mouse.up()
    page.wait_for_timeout(1800)
    check("液態轉場", lambda: a == "出發前" and q(".a b").inner_text() == "路上", a)


def test_foldcard(page, at):
    q = at("foldcard")
    q(".t").click()
    page.wait_for_timeout(1600)
    a = q(".last .in").is_visible() and q(".last .in").bounding_box()["height"] > 70
    q(".t").click()
    page.wait_for_timeout(1200)
    check("摺疊卡片", lambda: a and not q(".last .in").is_visible())


def test_swipe(page, at):
    q = at("swipe")
    r = q("li >> nth=0").bounding_box()
    page.mouse.move(r["x"] + 200, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + 30, r["y"] + 30, steps=10)
    a = q("li.go").count()
    page.mouse.up()
    page.wait_for_timeout(1000)
    left = q("li").count()
    q(".undo1").click()
    page.wait_for_timeout(500)
    check(
        "滑動封存與復原",
        lambda: a == 1 and left == 2 and q("li >> nth=0").locator("b").inner_text() == "小安",
        (a, left),
    )
    r = q("li >> nth=1").bounding_box()
    page.mouse.move(r["x"] + 60, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + 220, r["y"] + 30, steps=10)
    page.mouse.up()
    check("滑動已讀", lambda: q("li.rd").count() == 1)


def test_status(page, at):
    q = at("status")
    w = q(".t").bounding_box()["width"]
    q("[data-v=fail]").click()
    page.wait_for_timeout(900)
    check(
        "狀態標籤",
        lambda: q(".t").inner_text() == "失敗" and q(".t").bounding_box()["width"] == w,
        lambda: q(".t").inner_text(),
    )


def test_trace(page, at):
    q = at("trace")
    q('[data-i="4"]').click()
    check("執行軌跡", lambda: "沒有權限" in q(".p").inner_text())
    page.keyboard.press("ArrowDown")
    check("執行軌跡鍵盤", lambda: "整理回答" in q(".p").inner_text())


def test_message(page, at, clip):
    q = at("message")
    q("[data-e]").click()
    q("textarea").fill("下雨可以去哪？")
    q("[data-s]").click()
    a = q(".n span").inner_text()
    q("[data-p]").click()
    check("訊息分支", lambda: a == "2/2" and "走走" in q(".bb").inner_text(), a)
    q(".cp").click()
    page.wait_for_timeout(100)
    check("複製回答", lambda: "象山" in clip())


def test_thread(page, at):
    q = at("thread")
    seen = q(".c >> visible=true").count()
    q(".op >> visible=true").first.click()
    page.wait_for_timeout(400)
    a = q(".c >> visible=true").count()
    q(".ln >> nth=0").click()
    page.wait_for_timeout(500)
    b2 = q(".c >> visible=true").count()
    check("留言收合", a == seen + 2 and b2 == 2, (seen, a, b2))
    q(".rp >> visible=true").first.click()
    q("textarea").fill("收到")
    q("[data-s]").click()
    check("留言回覆", lambda: q(".c").filter(has_text="收到").count() >= 1)


def test_series(page, at):
    q = at("series")
    r = q(".g").bounding_box()
    page.mouse.move(r["x"] + r["width"] * 0.6, r["y"] + 60)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] * 0.75, r["y"] + 60, steps=6)
    page.mouse.up()
    a = q(".ex >> nth=0").inner_text()
    page.mouse.move(r["x"] + r["width"] * 0.4, r["y"] + 60)
    check("時序圖放大", lambda: not a.startswith("00:00") and "超過" in q(".tp").inner_text(), a)
    q(".h .b").click()
    check("時序圖還原", lambda: q(".ex >> nth=0").inner_text() == "00:00")
    q('[data-i="0"]').click()
    check("隱藏一條線", lambda: q(".ln:not(.hot)").count() == 2)


def test_commits(page, at):
    q = at("commits")
    q('[data-i="2"]').click()
    page.wait_for_timeout(400)
    check("版本分支", lambda: "1.12" in q(".on .d").inner_text() and q("circle.at").count() == 1)
    q('[data-i="4"]').hover()
    check("分支標示", lambda: q(".dim .hi").count() > 0)


def test_datatable(at):
    q = at("datatable")
    q("tbody input >> nth=0").check()
    q("tbody input >> nth=2").click(modifiers=["Shift"])
    check("操作列浮出", lambda: q(".bar b").inner_text() == "已選 3", q(".bar b").inner_text)
    q("[data-a=刪除]").click()
    left = q("tbody tr").count()
    q(".undo1").click()
    check(
        "資料表批次刪除與復原",
        lambda: left == 4 and q("tbody tr").count() == 7,
        left,
    )
    q(".h input").fill("琳")
    check("資料表搜尋", lambda: q("tbody tr").count() == 2)


COLS = """e => { e.labels = { cols: [{ name: '單號' }, { name: '客人' }, { name: '金額', type: 'num', unit: '元' }, { name: '狀態', type: 'state', states: ['已出貨', '準備中', '已退貨'] }, { name: '備註' }], find: '搜尋單號' };
  e.data = [['A1', '林小姐', 900, 0, '下午送'], ['A2', '王先生', 1200, 1, ''], ['A2', '陳小姐', 80, 2, '易碎']]; }"""


def test_datatable_columns_are_yours(page, at):
    q = at("datatable")
    page.locator("curio-datatable").evaluate(COLS)
    check(
        "五欄照自己訂的",
        lambda: q("th button").all_inner_texts() == ["單號", "客人", "金額", "狀態", "備註"],
    )
    check("數字有單位", "1,200 元" in q("tbody tr >> nth=1").inner_text())
    check("狀態換成文字", "已退貨" in q("tbody tr >> nth=2").inner_text())
    q("th button >> nth=2").click()
    first = lambda: q("tbody tr >> nth=0 >> td >> nth=2").inner_text()  # noqa: E731
    check("數字由大到小", lambda: first() == "王先生")
    q("th button >> nth=2").click()
    check("再點反過來", lambda: first() == "陳小姐")
    q("tbody input >> nth=0").check()
    q("[data-a=刪除]").click()
    check(
        "同名的只刪勾的那筆",
        lambda: q("tbody tr").count() == 2 and "陳小姐" not in q("tbody").inner_text(),
    )
    q(".h input").fill("王")
    check("每一欄都搜得到", lambda: q("tbody tr").count() == 1)


def test_sidebar_flyout(page, at):
    q = at("sidebar")
    q("[data-v=專案]").hover()
    page.wait_for_timeout(500)
    q(".fl button >> nth=1").click()
    check(
        "側欄子選單",
        lambda: q(".p small").inner_text() == "論壇",
        lambda: q(".p small").inner_text(),
    )


def test_slide(page, at):
    q = at("slide")
    r = q(".k").bounding_box()
    w = q(".t").bounding_box()["width"]
    page.mouse.move(r["x"] + 25, r["y"] + 25)
    page.mouse.down()
    page.mouse.move(r["x"] + w * 0.5, r["y"] + 25, steps=6)
    page.mouse.up()
    page.wait_for_timeout(600)
    a = q(".t.ok").count()
    r = q(".k").bounding_box()
    page.mouse.move(r["x"] + 25, r["y"] + 25)
    page.mouse.down()
    page.mouse.move(r["x"] + w, r["y"] + 25, steps=8)
    page.mouse.up()
    check(
        "滑動確認", lambda: a == 0 and q(".t.ok").count() == 1 and q(".l").inner_text() == "已送出"
    )


def test_cron_day_or_weekday(at):
    """日期與星期都指定時，任一符合就執行；7 和 0 都是星期日。"""
    q = at("cron")
    q("input").fill("0 0 1 * 7")
    rows = q("li").all_inner_texts()
    check(
        "三次之內有星期日也有一號以外的日子",
        any("週日" in r and "/01 " not in r for r in rows),
        rows,
    )
    check("說明寫出「或」", lambda: "1 日或週 7" in q(".sum").inner_text(), q(".sum").inner_text)


def test_hovercard_keyboard(page, at):
    q = at("hovercard")
    page.keyboard.press("Tab")
    while not q(".chip >> nth=0").evaluate("e => e.getRootNode().activeElement === e"):
        page.keyboard.press("Tab")
    check("聚焦就展開", lambda: q(".chip >> nth=0").get_attribute("aria-expanded") == "true")


def test_dragcancel_synthetic_click(at):
    """螢幕閱讀器觸發的 click 沒有按下與放開。"""
    q = at("dragcancel")
    q(".btn").evaluate("b => b.click()")
    check("直接完成", lambda: "已送出" in q(".btn").inner_text())


@pytest.mark.parametrize(
    ("name", "attr", "value", "want"),
    [
        ("flipcard", "front", "新標題", "新標題"),
        ("scrub", "value", "777", "777"),
        ("range", "unit", "公尺", "公尺"),
        ("countdown", "label", "新說明", "新說明"),
        ("callout", "heading", "新橫幅", "新橫幅"),
        ("dragcancel", "label", "新按鈕", "新按鈕"),
    ],
)
def test_attribute_change_redraws(page, at, name, attr, value, want):
    at(name)
    host = page.locator(f"curio-{name}")
    host.evaluate("(e, [k, v]) => e.setAttribute(k, v)", [attr, value])
    check("畫面跟著變", lambda: want in host.evaluate("e => e.shadowRoot.textContent"))


def swipe(page, start, delta, steps=8):
    """按住 start 拖動 delta 後放開；steps 越少，放手時的速度越快。"""
    x, y = start
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + delta[0], y + delta[1], steps=steps)
    page.mouse.up()


def middle(locator):
    r = locator.bounding_box()
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2


def test_wheel(page, at):
    q = at("wheel")
    host = page.locator("curio-wheel")
    hour = q(".c >> nth=1")
    hour.focus()
    page.keyboard.press("ArrowDown")
    check("方向鍵", host.get_attribute("value") == "上午,10,30", host.get_attribute("value"))
    page.keyboard.press("Home")
    check("到第一格", hour.get_attribute("aria-valuetext") == "1")
    x, y = middle(hour)
    swipe(page, (x, y), (0, -90))
    check("往上拖會前進", lambda: int(hour.get_attribute("aria-valuetext")) >= 3)
    swipe(page, (x, y), (0, 600))
    check("拉過頭停在第一格", lambda: hour.get_attribute("aria-valuetext") == "1")
    page.wait_for_timeout(700)
    page.mouse.click(*middle(q(".c >> nth=0 >> li >> nth=1")))
    check("點選看得到的項目", lambda: host.get_attribute("value").startswith("下午"))


def test_wheel_fling_goes_further(page, at):
    """位移相同時，甩出去的要比停住再放手的轉得遠。"""
    minute = at("wheel")(".c >> nth=2")
    minute.focus()
    start, landed = middle(minute), []
    for wait in (0, 200):
        page.keyboard.press("Home")
        page.mouse.move(*start)
        page.mouse.down()
        page.mouse.move(start[0], start[1] - 80, steps=3)
        page.wait_for_timeout(wait)
        page.mouse.up()
        landed.append(int(minute.get_attribute("aria-valuenow")))
    check("甩得比較遠", landed[0] > landed[1] == 2, landed)


def test_ruler(page, at):
    q = at("ruler")
    host, r = page.locator("curio-ruler"), q(".r")
    r.focus()
    page.keyboard.press("ArrowRight")
    check("方向鍵走一格", host.get_attribute("value") == "63", host.get_attribute("value"))
    page.keyboard.press("End")
    check("到最大值", q(".h b").inner_text() == "120.0", q(".h b").inner_text())
    swipe(page, middle(r), (-200, 0))
    check("拉過頭停在最大值", lambda: q(".h b").inner_text() == "120.0", q(".h b").inner_text)
    swipe(page, middle(r), (110, 0))
    check("往右拖變小", lambda: float(host.get_attribute("value")) <= 115)


def test_elastic(page, at):
    q = at("elastic")
    host, t = page.locator("curio-elastic"), q(".t")
    r = t.bounding_box()
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + 30)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] * 1.6, r["y"] + 30, steps=8)
    check("停在上限", host.get_attribute("value") == "100")
    check("被扯長", lambda: t.bounding_box()["width"] > r["width"] + 8)
    page.mouse.up()
    check("彈回原長", lambda: abs(t.bounding_box()["width"] - r["width"]) < 0.5)
    t.focus()
    page.keyboard.press("ArrowLeft")
    check("方向鍵", host.get_attribute("value") == "98")


def test_cord(page, at):
    q = at("cord")
    k = q(".k")

    def state():
        return k.get_attribute("aria-checked")

    x, y = middle(k)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 12, steps=4)
    check("沒拉到底不切換", state() == "false")
    page.mouse.move(x, y + 110, steps=6)
    check("拉到底就切換，不等放手", state() == "true")
    page.mouse.up()
    page.wait_for_timeout(300)
    check("放手不會再切一次", state() == "true")
    k.focus()
    page.keyboard.press("Space")
    check("鍵盤切換", lambda: state() == "false")


def test_island(page, at):
    q = at("island")
    p = q(".p")
    check("收合", p.get_attribute("aria-expanded") == "false")
    clip = "e => getComputedStyle(e).clipPath"
    page.wait_for_timeout(200)
    before = p.evaluate(clip)
    # 藥丸外的區域被裁掉，點上緣中間才點得到
    p.click(position={"x": 165, "y": 20})
    check("撐開", lambda: p.get_attribute("aria-expanded") == "true" and p.evaluate(clip) != before)
    q(".r .b >> nth=2").click()
    check("換內容", lambda: "部署完成" in q(".l").inner_text())
    check("會念出來", "部署完成" in q(".sr").inner_text())


def test_peel(page, at):
    q = at("peel")
    k = q(".k")
    swipe(page, middle(k), (-50, -30))
    page.wait_for_timeout(600)
    check("撕得不夠會彈回", q(".done").count() == 0)
    swipe(page, middle(k), (-250, -130), steps=12)
    check("撕得夠開就掉下", lambda: q(".done").count() == 1)
    q(".m .b").click()
    check("貼回去", lambda: q(".done").count() == 0)
    page.wait_for_timeout(600)
    k.focus()
    page.keyboard.press("Enter")
    check("鍵盤撕開", lambda: "已撕開" in q(".m small").inner_text())


def test_springlist(page, at):
    q = at("springlist")
    x, y = middle(q(".s"))
    page.mouse.move(x, y)
    page.mouse.wheel(0, 160)
    last = q("li >> nth=-1")
    check("捲動時有位移", lambda: "translateY" in (last.get_attribute("style") or ""))
    check("停下後歸位", lambda: not last.evaluate("e => e.style.transform"))


def test_xypad(page, at):
    q = at("xypad")
    host = page.locator("curio-xypad")
    r = q(".o").bounding_box()
    page.mouse.click(r["x"] + r["width"] - 14, r["y"] + 14)
    check("右上角", (host.get_attribute("x"), host.get_attribute("y")) == ("100", "100"))
    q("input >> nth=1").focus()
    page.keyboard.press("ArrowDown")
    check("單獨調縱軸", (host.get_attribute("x"), host.get_attribute("y")) == ("100", "99"))


SPEED = """(host, get) => new Promise(done => {
  const read = new Function('r', 'return ' + get), t0 = performance.now(), log = [];
  (function f() { log.push([performance.now() - t0, read(host.shadowRoot)]); performance.now() - t0 < 1400 ? requestAnimationFrame(f) : done(log); })();
})"""


def test_ruler_release_never_speeds_up(page, at):
    """慢拖一格就停在那一格；甩出去之後只會越來越慢。"""
    q = at("ruler")
    r = q(".r")
    host = page.locator("curio-ruler")
    x, y = middle(r)
    page.mouse.move(x, y)
    page.mouse.down()
    for k in range(1, 12):
        page.mouse.move(x - k, y)
        page.wait_for_timeout(16)
    page.mouse.up()
    check("慢拖只走一格", host.get_attribute("value") == "63", host.get_attribute("value"))
    page.wait_for_timeout(500)
    swipe(page, (x + 60, y), (-120, 0), steps=5)
    log = host.evaluate(SPEED, "+r.querySelector('.h b').textContent")
    half = next((v for t, v in log if t > 350), log[-1][1])
    check("前段走得比後段多", half - log[0][1] >= log[-1][1] - half, (log[0][1], half, log[-1][1]))


def test_wheel_mouse_wheel_needs_focus(page, at):
    q = at("wheel")
    hour = q(".c >> nth=1")
    x, y = middle(hour)
    page.mouse.move(x, y)
    page.mouse.wheel(0, 100)
    page.wait_for_timeout(100)
    check("沒有焦點時不攔截", hour.get_attribute("aria-valuetext") == "9")
    hour.focus()
    page.mouse.wheel(0, 100)
    check("有焦點時走一格", lambda: hour.get_attribute("aria-valuetext") == "10")


def test_cord_returns_to_rest(page, at):
    """點一下之後繩子要回到原位，不能折住或甩到燈罩上。"""
    k = at("cord")(".k")
    before = k.bounding_box()["y"]
    k.click()
    top = min(k.bounding_box()["y"] for _ in range(25) if page.wait_for_timeout(30) is None)
    check("沒有甩到上方", top > before - 12, top - before)
    check(
        "回到原位",
        lambda: abs(k.bounding_box()["y"] - before) < 1,
        lambda: k.bounding_box()["y"] - before,
    )


def test_peel_regrab_and_tap(page, at):
    q = at("peel")
    k = q(".k")
    page.mouse.click(*middle(k))
    page.wait_for_timeout(500)
    check("輕點只是示範", q(".done").count() == 0)
    x, y = middle(k)
    swipe(page, (x, y), (-60, -40))
    page.wait_for_timeout(40)
    x, y = middle(k)
    page.mouse.move(x, y)
    page.mouse.down()
    # 停下來的樣子在下一格才畫出來
    page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    held = middle(k)[0]
    page.wait_for_timeout(120)
    page.mouse.move(x + 1, y)
    check("途中再抓會停在原處", abs(middle(k)[0] - held) < 3, middle(k)[0] - held)
    page.mouse.up()
    page.wait_for_timeout(600)
    k.focus()
    page.keyboard.press("Enter")
    check(
        "撕開後焦點在貼回去",
        lambda: q(".m .b").evaluate("e => e.getRootNode().activeElement === e"),
    )


def test_xypad_follows_pointer(page, at):
    q = at("xypad")
    r = q(".o").bounding_box()
    x, y = r["x"] + 80, r["y"] + 100
    page.mouse.move(x, y)
    page.mouse.down()
    page.wait_for_timeout(500)
    for k in range(1, 9):
        page.mouse.move(x + k * 12, y)
    dot = middle(q(".k"))
    check("圓點在手指下", abs(dot[0] - (x + 96)) < 3, dot[0] - x - 96)
    page.mouse.up()


def test_popconfirm_trigger_closes(page, at):
    """展開時再按觸發鈕是關閉，不是關掉又打開。"""
    q = at("popconfirm")
    opened = "e => e.matches(':popover-open')"
    q(".go").click()
    check("展開", lambda: q(".pop").evaluate(opened))
    page.mouse.click(
        *q(".go").evaluate(
            "e => { const r = e.getBoundingClientRect(); return [r.left + 20, r.top + 20]; }"
        )
    )
    page.wait_for_timeout(200)
    check("關閉", not q(".pop").evaluate(opened))
    q(".go").click()
    check("還能再展開", lambda: q(".pop").evaluate(opened))


def test_inline_failure_keeps_focus(page, at):
    q = at("inline")
    host = page.locator("curio-inline")
    host.evaluate("e => e.setAttribute('fail', '')")
    q(".view").click()
    page.keyboard.type("新內容")
    page.keyboard.press("Enter")
    check("顯示錯誤", lambda: "保留" in q(".st").inner_text())
    check("焦點還在輸入框", q("input").evaluate("e => e.getRootNode().activeElement === e"))
    host.evaluate("e => e.removeAttribute('fail')")
    page.keyboard.press("Enter")
    check("重試成功", lambda: host.get_attribute("value") == "新內容")


def test_inline_text_survives_update(page, at):
    """用 el.text 給的內容改存之後，換其他屬性不能變回舊的。"""
    q = at("inline")
    host = page.locator("curio-inline")
    host.evaluate("e => { e.text = '舊內容'; }")
    q(".view").click()
    page.keyboard.type("新內容")
    page.keyboard.press("Enter")
    check("已儲存", lambda: "新內容" in q(".txt").inner_text())
    host.evaluate("e => e.setAttribute('label', '標題')")
    check("沒有變回舊的", "新內容" in q(".txt").inner_text())


def test_sheet_close_reason(page, at):
    q = at("sheet")
    page.locator("curio-sheet").evaluate(
        "e => e.addEventListener('close', v => { window.why = v.detail.reason; })"
    )
    q(".go").click()
    check("打開", lambda: q("dialog").evaluate("d => d.open"))
    page.keyboard.press("Escape")
    check("關閉原因", lambda: page.evaluate("window.why") == "esc")


def test_cardindex(page, at):
    q = at("cardindex")
    host, o = page.locator("curio-cardindex"), q(".o")
    o.focus()
    page.keyboard.press("ArrowRight")
    check(
        "方向鍵翻一張",
        host.get_attribute("value") == "1" and "節奏" in o.get_attribute("aria-valuetext"),
    )
    swipe(page, middle(o), (-130, 0), steps=14)
    check("往左拖往後翻", lambda: int(host.get_attribute("value")) >= 3)
    page.keyboard.press("End")
    check("最後一張不能再往後", q(".x >> nth=1").is_disabled())
    q(".x >> nth=0").click()
    check("上一張", lambda: host.get_attribute("value") == "5")
    page.wait_for_timeout(600)
    q(".c[data-i='6'] u").click()
    check("點標籤直接翻到", lambda: host.get_attribute("value") == "6")


def test_strata(page, at):
    q = at("strata")
    host, k = page.locator("curio-strata"), q(".k")
    r = k.bounding_box()
    x, y = r["x"] + 26, r["y"] + 60
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + 96, steps=8)
    check("拖動途中就更新說明", lambda: "黏土" in q(".i b").inner_text())
    page.mouse.up()
    check("放開後對齊", lambda: host.get_attribute("value") == "2")
    k.focus()
    page.keyboard.press("End")
    check("最深一層", "含水層" in k.get_attribute("aria-valuetext"))
    q(".g").click(position={"x": 30, "y": 60})
    check("點某一層", lambda: host.get_attribute("value") == "0")


def test_notchdial(page, at):
    q = at("notchdial")
    host, k = page.locator("curio-notchdial"), q(".k")
    k.click()
    check("按一下到下一段", lambda: host.get_attribute("value") == "1")
    check("名稱寫出目前與下一個", lambda: "淺色，按一下換成深色" in k.inner_text(), k.inner_text)
    k.focus()
    page.keyboard.press("ArrowLeft")
    page.keyboard.press("ArrowLeft")
    check("頭尾相接", host.get_attribute("value") == "2")
    swipe(page, middle(k), (-100, 0), steps=14)
    check("左右撥，不會再多算一次點擊", lambda: host.get_attribute("value") == "0")
    host.evaluate("e => e.setAttribute('labels', '關,自動,開,強')")
    check("換文字", lambda: q(".s span").count() == 4)


def test_letterpress(page, at):
    q = at("letterpress")
    check("進場時整排印好", lambda: q(".p .on").count() == 5)
    first = q(".t button >> nth=0")
    first.hover()
    check(
        "靠近的抬起來", lambda: float(first.evaluate("e => e.style.getPropertyValue('--h')")) > 0.9
    )
    page.locator("curio-letterpress").evaluate(
        "e => e.addEventListener('print', v => { window.printed = v.detail.text; })"
    )
    first.click()
    check("印一個字", lambda: page.evaluate("window.printed") == "河")


def test_dayring(page, at):
    q = at("dayring")
    o = q(".o")
    check("一開始停在最高的時段", "91k" in q(".v b").inner_text())
    r = o.bounding_box()
    page.mouse.click(r["x"] + r["width"] - 12, r["y"] + r["height"] / 2)
    check(
        "右邊是 06:00",
        lambda: "06:00" in o.get_attribute("aria-valuetext"),
        lambda: o.get_attribute("aria-valuetext"),
    )
    page.keyboard.press("Home")
    page.keyboard.press("ArrowLeft")
    check("跨過午夜", "23:00" in o.get_attribute("aria-valuetext"))


def test_envelope(at):
    q = at("envelope")
    q(".e >> nth=2").click()
    check("保持打開", lambda: q(".e >> nth=2").get_attribute("aria-pressed") == "true")
    q(".e >> nth=0").click()
    check("一次只開一封", lambda: q(".on").count() == 1)


def test_voyage(page, at):
    q = at("voyage")
    host = page.locator("curio-voyage")
    before = q(".b1").get_attribute("cx")
    host.evaluate("e => e.setAttribute('value', 4)")
    check("光點往前駛", lambda: float(q(".b1").get_attribute("cx")) > float(before) + 100)
    check("走過的打勾", q(".st.ok").count() == 4)
    host.evaluate("e => e.setAttribute('value', 5)")
    check("全部完成", lambda: "全部完成" in q(".p").inner_text())


def test_sand_rakes(page, at):
    at("sand")
    canvas = page.locator("curio-sand canvas")
    r = canvas.bounding_box()
    page.wait_for_timeout(200)
    read = "c => { const d = c.getContext('2d').getImageData(c.width * .5, c.height * .15, 60, 60).data; let n = 0; for (let i = 0; i < d.length; i += 4) n = (n * 31 + d[i]) % 1e9; return n; }"
    before = canvas.evaluate(read)
    for k in range(12):
        page.mouse.move(
            r["x"] + r["width"] * (0.44 + k * 0.015), r["y"] + r["height"] * (0.12 + k * 0.014)
        )
    check("耙過的地方變了", lambda: canvas.evaluate(read) != before)


@pytest.mark.parametrize(
    ("name", "value", "want"),
    [
        ("cascader", "南部 / 港灣區 / 前鎮區", "前鎮區"),
        ("treeselect", "內容編輯", "內容編輯"),
    ],
)
def test_value_can_be_set_after_picking(page, at, name, value, want):
    """使用者選過之後，程式仍然能改 value（例如重設表單）。"""
    q = at(name)
    host = page.locator(f"curio-{name}")
    q(".trig").click()
    if name == "cascader":
        for text in ("北部", "市中心", "大安區"):
            q(f".opt >> text={text}").click()
    else:
        q("input[type=checkbox] >> nth=0").check()
        page.keyboard.press("Escape")
    host.evaluate("(e, v) => e.setAttribute('value', v)", value)
    check("換成新的值", lambda: want in q(".trig").inner_text(), q(".trig").inner_text)
    host.evaluate("e => e.setAttribute('value', '')")
    check("可以清空", lambda: want not in q(".trig").inner_text(), q(".trig").inner_text)


def test_cascader_leaf_is_stable_under_pointer(page, at):
    """在選項上移動滑鼠不能一直重建選項，按下與放開之間換了節點就點不到。"""
    q = at("cascader")
    q(".trig").click()
    q(".opt >> text=北部").hover()
    q(".opt >> text=市中心").hover()
    leaf = q(".opt >> text=大安區")
    x, y = middle(leaf)
    page.mouse.move(x, y)
    page.wait_for_timeout(400)
    page.mouse.move(x + 1, y)
    page.mouse.down()
    page.mouse.move(x + 4, y + 2)
    page.mouse.up()
    check("選得到", lambda: "大安區" in q(".trig").inner_text(), q(".trig").inner_text)


def test_transfer_checkbox_keeps_focus(page, at):
    q = at("transfer")
    box = q(".list-l input >> nth=1")
    box.focus()
    page.keyboard.press("Space")
    check("已勾選", lambda: q(".list-l input >> nth=1").is_checked())
    check(
        "焦點留在原項目",
        q(".list-l input >> nth=1").evaluate("e => e.getRootNode().activeElement === e"),
    )


def test_mentions_without_leading_space(page, at):
    """中文句子裡的 @ 前面通常沒有空白；電子郵件不能觸發。"""
    q = at("mentions")
    q("textarea").click()
    page.keyboard.type("請@")
    check("開清單", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    page.keyboard.press("Enter")
    check("插入", lambda: "請@林小安" in q("textarea").input_value())
    q("textarea").fill("")
    page.keyboard.type("mail a@")
    page.wait_for_timeout(100)
    check("電子郵件不觸發", not q(".pop").evaluate("e => e.matches(':popover-open')"))


def test_banner_pause_button_shows_own_state(page, at):
    """滑鼠移上去只是暫時停住，按鈕仍要顯示「暫停」，按下才變「繼續」。"""
    q = at("banner")
    q(".pp").hover()
    page.wait_for_timeout(100)
    check(
        "移上去仍是暫停",
        q(".pp").get_attribute("aria-label") == "暫停輪播",
        q(".pp").get_attribute("aria-label"),
    )
    q(".pp").click()
    check("按下變繼續", lambda: q(".pp").get_attribute("aria-label") == "繼續輪播")


def test_treeselect_expand_keeps_focus(page, at):
    q = at("treeselect")
    q(".trig").click()
    q(".exp >> nth=0").focus()
    page.keyboard.press("Enter")
    check(
        "焦點留在展開鈕",
        lambda: q(".exp >> nth=0").evaluate("e => e.getRootNode().activeElement === e"),
    )
    check("有層級", q("[role=treeitem] >> nth=0").get_attribute("aria-level") == "1")


def test_affix_pins_own_content(page, site):
    """放進自己的頁面時，釘在所在的容器裡，離開容器就放開。"""
    html = """<!doctype html><html lang=zh-Hant><meta charset=utf-8><body style="margin:0;height:3000px">
      <script src="effects/core.js"></script><script src="components/ui.js"></script><script src="components/affix.js"></script>
      <div style="height:200px"></div><section style="height:900px"><curio-affix active offset="10"><nav style="height:40px">目錄</nav></curio-affix></section></body>"""
    page.route("**/_affix.html", lambda route: route.fulfill(body=html, content_type="text/html"))
    page.goto(f"{site}/_affix.html")
    top = "document.querySelector('curio-affix').getBoundingClientRect().top"
    pinned = "document.querySelector('curio-affix').hasAttribute('data-pinned')"
    check("還沒捲到", not page.evaluate(pinned))
    page.evaluate("scrollTo(0, 500)")
    check(
        "釘住",
        lambda: page.evaluate(pinned) and page.evaluate(top) == 10,
        lambda: page.evaluate(top),
    )
    page.evaluate("scrollTo(0, 1400)")
    check("離開容器就放開", lambda: not page.evaluate(pinned) and page.evaluate(top) < 0)


def test_pull(page, at):
    q = at("pull")
    r = q(".s").bounding_box()
    a = q("li").count()
    page.mouse.move(r["x"] + 100, r["y"] + 40)
    page.mouse.down()
    page.mouse.move(r["x"] + 100, r["y"] + 90, steps=4)
    page.mouse.up()
    page.wait_for_timeout(1500)
    c0 = q("li").count()
    r = q(".s").bounding_box()
    page.mouse.move(r["x"] + 100, r["y"] + 40)
    page.mouse.down()
    page.mouse.move(r["x"] + 100, r["y"] + 220, steps=10)
    page.mouse.up()
    page.wait_for_timeout(2200)
    check(
        "下拉更新", lambda: c0 == a and q("li").count() == a + 1, lambda: (a, c0, q("li").count())
    )


def test_loaders(at):
    q = at("loaders")
    q("[data-v=撰寫]").click()
    check("載入動畫", lambda: "一行一行" in q(".m").inner_text())


def test_confetti(page, at):
    q = at("confetti")
    q(".b").evaluate("b=>{b.click();b.click()}")
    page.wait_for_timeout(900)
    check(
        "撒花",
        lambda: (
            "連續 2 次" in q("small").inner_text()
            and page.evaluate(
                "()=>{const c=document.querySelector('curio-confetti').shadowRoot.querySelector('canvas');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4==3&&v>0)}"
            )
        ),
    )


def test_icons(page, at):
    q = at("icons")
    q("button >> nth=0").click()
    check(
        "圖示播放",
        lambda: page.evaluate(
            "document.querySelector('curio-icons').shadowRoot.getAnimations().length>0||document.getAnimations().length>0"
        ),
    )


def test_beam(page, at):
    q = at("beam")
    page.wait_for_timeout(300)
    a = q(".o").evaluate("e=>e.style.getPropertyValue('--beam')")
    page.wait_for_timeout(400)
    check("流光移動", lambda: a != q(".o").evaluate("e=>e.style.getPropertyValue('--beam')"))


def test_custom_labels(page, at):
    at("datatable")
    r = page.evaluate(
        """()=>{const e=document.createElement('curio-datatable');e.data=[['A-1','林',0,1200]];e.labels={head:['訂單','客戶','狀態','金額'],unit:'元'};document.body.append(e);const s=e.shadowRoot,t=[...s.querySelectorAll('th[scope]')].map(x=>x.textContent).join()+s.querySelector('.r.num').textContent;e.remove();return t}"""
    )
    check("資料表換欄名與單位", r == "訂單,客戶,狀態,金額1,200 元", r)
    at("filter")
    r = page.evaluate(
        """()=>{const e=document.createElement('curio-filter');e.data=[['甲','<b>','完成'],['乙','林','處理中']];document.body.append(e);const s=e.shadowRoot,t=[...s.querySelectorAll('option')].map(x=>x.textContent).join()+s.querySelectorAll('li').length;e.remove();return t}"""
    )
    check("篩選選項來自資料", r == "所有人,<b>,林,任何狀態,完成,處理中2", r)


def test_marquee(at):
    q = at("marquee")
    q(".x").click()
    check(
        "跑馬燈暫停",
        lambda: q(".t").evaluate("e=>getComputedStyle(e).animationPlayState") == "paused",
    )


def test_expand(page, at):
    q = at("expand")
    q(".k >> nth=0").click()
    page.wait_for_timeout(900)
    a = q("dialog").evaluate("d=>d.open")
    page.keyboard.press("Escape")
    page.wait_for_timeout(900)
    check(
        "展開後關閉",
        lambda: a and not q("dialog").evaluate("d=>d.open") and q(".gone").count() == 0,
    )


def test_scratch(at):
    q = at("scratch")
    q(".r .b").click()
    check("刮刮卡直接看", lambda: "已刮開" in q("small[role]").inner_text())


def test_pile(page, at):
    q = at("pile")
    q(".s").evaluate("e=>e.scrollTop=9e3")
    page.wait_for_timeout(300)
    check("卡片退後", lambda: "scale(0." in q(".k >> nth=0").get_attribute("style"))


def test_dismiss(page, at):
    q = at("dismiss")
    q(".x >> nth=0").click()
    page.wait_for_timeout(900)
    a = q("li").count()
    q(".undo1").click()
    check(
        "收掉再復原",
        lambda: a == 2 and q("li").count() == 3 and "備份完成" in q("li >> nth=0").inner_text(),
        a,
    )


def test_preview(page, at):
    q = at("preview")
    q("li button >> nth=1").hover()
    page.wait_for_timeout(300)
    check("預覽圖出現", lambda: q(".p.on").count() == 1)


def test_styles_page(page, site, clip):
    page.goto(site)
    page.click("[data-m=style]")
    page.wait_for_timeout(200)
    check(
        "風格分區",
        lambda: (
            page.locator(".sty:visible").count() == page.evaluate("STYLES.length")
            and not page.locator("#grid").is_visible()
        ),
    )
    uses = page.locator("#uses button")
    shown = []
    for i in range(1, uses.count()):
        uses.nth(i).click()
        count = page.locator(".sty:visible").count()
        check("依用途篩選", str(count) == uses.nth(i).locator("span").inner_text(), count)
        shown.append(count)
    uses.nth(0).click()
    check("每一款都歸在一種用途", sum(shown) == page.locator(".sty:visible").count(), shown)
    page.click(".sty >> nth=1 >> .pal button >> nth=0")
    page.wait_for_timeout(100)
    check("複製色碼", lambda: clip() == "#161b33", lambda: clip())
    page.click("[data-s=swiss]")
    page.click("#stabs [data-t=md]")
    page.click("#scopy")
    page.wait_for_timeout(100)
    check(
        "複製風格筆記",
        lambda: clip().startswith("---") and "Swiss style" in clip() and "## Prompt" in clip(),
    )
    page.click("#sx")
    page.click("[data-m=ui]")
    check("切回元件", lambda: page.locator("#grid").is_visible())


def test_chipbar(at):
    q = at("chipbar")
    q(".c[data-t=攝影]").click()
    check(
        "交集篩選", lambda: "2 / 6" in q(".st").inner_text() and q(".c[data-t=手作]").is_disabled()
    )
    q(".clr").click()
    check("交集清除", lambda: "共 6 筆" in q(".st").inner_text())


def test_searchbox(at):
    q = at("searchbox")
    q("input").fill("毛玻璃")
    check("搜尋高亮", lambda: q("mark").count() >= 1 and "找到 1" in q(".cnt").inner_text())
    q(".clr").click()
    check("搜尋清除", lambda: "共 5 筆" in q(".cnt").inner_text())


def test_viewswitch(at):
    q = at("viewswitch")
    q("[data-v=list]").click()
    q("select").select_option("名稱")
    q(".dir").click()
    check(
        "檢視切換與排序",
        lambda: (
            q(".items.list").count() == 1
            and q("[data-v=list]").get_attribute("aria-pressed") == "true"
        ),
    )


def test_stackbar(at):
    q = at("stackbar")
    q(".seg >> nth=1").click()
    check("堆疊比例條選取", lambda: "高：28" in q(".val").inner_text())


def test_donut(at):
    q = at("donut")
    q(".leg button >> nth=0").click()
    check(
        "環形圖連動",
        lambda: "48%" in q(".mid b").inner_text() and "TypeScript" in q(".mid small").inner_text(),
    )


def test_ranklist(at):
    q = at("ranklist")
    check("排行榜符號", lambda: "★ 新進" in q("ol").inner_text() and "▲ 3" in q("ol").inner_text())


def test_kvlist(page, at, clip):
    q = at("kvlist")
    q(".cp >> nth=0").click()
    page.wait_for_timeout(120)
    check(
        "鍵值複製", lambda: clip() == "v2.4.1" and q(".cp >> nth=0").get_attribute("data-ok") == "1"
    )


def test_callout(at):
    q = at("callout")
    q(".more").click()
    check("提示橫幅展開", lambda: q(".det").is_visible())
    q(".x").click()
    check("提示橫幅關閉", lambda: q(".reopen").is_visible())
    q(".reopen").click()
    check("提示橫幅重開", lambda: q(".box").is_visible())


def test_settings(at):
    q = at("settings")
    q(".sw").click()
    check("設定修改標記", lambda: "已修改 1 項" in q(".st").inner_text() and q(".rst").is_enabled())
    q(".rst").click()
    check("設定恢復預設", lambda: "預設值" in q(".st").inner_text())


def test_countdown(at):
    q = at("countdown")
    q(".tg").click()
    check("倒數暫停", lambda: "已暫停" in q(".st").inner_text())
    q(".rs").click()
    check("倒數重設", lambda: q(".st").text_content() == "")


def test_theme(at):
    q = at("theme")
    q("[data-m=light]").click()
    q(".sws button >> nth=2").click()
    check(
        "主題與色票切換",
        lambda: "淺色" in q(".st").inner_text() and "#F5A623" in q(".st").inner_text(),
    )


def test_range(page, at):
    q = at("range")
    q(".lo").focus()
    page.keyboard.press("ArrowRight")
    check("雙頭滑桿鍵盤", lambda: q(".lo").get_attribute("aria-valuenow") == "210")


def test_range_shows_where_most_are(page, at):
    q = at("range")
    page.locator("curio-range").evaluate(
        "e => { e.data = [10, 0, 30, 40]; e.setAttribute('low', 0); e.setAttribute('high', 500); }"
    )
    check("一格一根", lambda: q(".dist i").count() == 4)
    check("只算選到的", lambda: "約 10 筆" in q(".hd small").inner_text())
    page.locator("curio-range").evaluate("e => { e.value = { low: 500, high: 880 }; }")
    check(
        "只選到半格就照比例",
        lambda: "約 51 筆" in q(".hd small").inner_text(),
        q(".hd small").inner_text,
    )


def test_flipcard(at):
    q = at("flipcard")
    q(".btn").click()
    check("翻面卡片切換", lambda: q(".btn").get_attribute("aria-pressed") == "true")


def test_spotlight(page, at):
    q = at("spotlight")
    r = q(".grid").bounding_box()
    page.mouse.move(r["x"] + 60, r["y"] + 40)
    check("聚光燈網格", lambda: q(".grid.on").count() == 1)


def test_strip(at):
    q = at("strip")
    q(".col >> nth=2").click()
    check("展開直欄切換", lambda: q(".col >> nth=2").get_attribute("aria-pressed") == "true")


def test_avatars(page, at):
    q = at("avatars")
    q(".more").click()
    check("頭像群組浮層", lambda: q(".pop").evaluate('e=>e.matches(":popover-open")'))
    page.keyboard.press("Escape")


def test_pushbtn(at):
    q = at("pushbtn")
    q(".key").click()
    q(".key").click()
    check("厚按鍵計數", lambda: "已按 2 次" in q("small").inner_text())


def test_merge(at):
    q = at("merge")
    q(".hunk >> nth=0").locator("[data-c=ours]").click()
    q(".hunk >> nth=1").locator("[data-c=theirs]").click()
    check(
        "衝突合併解決",
        lambda: (
            "全部衝突已解決" in q(".st").inner_text() and "fetchFresh" in q(".out").inner_text()
        ),
    )


def test_route(page, at):
    q = at("route")
    q('[data-ms="80"]').click()
    page.wait_for_timeout(160)
    check("換頁進度快切不閃現", lambda: "略過顯示" in q(".st").inner_text())


def test_prose(at):
    q = at("prose")
    q("[data-a=inc]").click()
    q("[data-f=serif]").click()
    check("閱讀控制列", lambda: q(".sz").inner_text() == "17" and q(".body.serif").count() == 1)


def test_deploy(at):
    q = at("deploy")
    q(".st >> nth=2").click()
    check("部署流程日誌切換", lambda: "健康檢查" in q(".log").inner_text())
    q(".rb").click()
    check("回滾二次確認", lambda: "再按一次" in q(".rb").inner_text())
    q(".rb").click()
    check("回滾完成", lambda: "已回滾" in q(".badge").inner_text())


def test_alerts(at):
    q = at("alerts")
    q("[data-l=crit]").click()
    check("告警篩選", lambda: q(".al").count() == 1)
    q(".hd").click()
    q("[data-a=ack]").click()
    check("告警確認", lambda: "已確認" in q(".al").inner_text())
    q(".rst").click()
    check("告警復原", lambda: "已確認" not in q(".al").inner_text())


def test_acl(at):
    q = at("acl")
    q('[data-r="1"][data-c="3"]').click()
    check("權限異動標記", lambda: "已變更 1 格" in q(".st").inner_text())
    q(".rst").click()
    check("權限還原", lambda: "已同步" in q(".st").inner_text())


def test_versus(at):
    q = at("versus")
    rows = q("tbody tr:not(.g)")
    high = q(".o").bounding_box()["height"]
    check("推薦的欄寫理由", q("thead .k .why").inner_text() == "五個人以上最划算" and q("tbody .k").count() == rows.count())  # fmt: skip
    check("有沒有都念得出來", [x.strip() for x in q("tbody tr >> nth=5").locator("td .sr").all_inner_texts()] == ["沒有", "有", "有"])  # fmt: skip
    check("只在寫了方向的列標最好", [x.split() for x in q(".best").all_inner_texts()] == [["500", "人", "最好"], ["1,000", "GB", "最好"]], q(".best").all_inner_texts())  # fmt: skip
    only = q(".only")
    only.click()
    check("說收了幾列", lambda: q("small[role]").inner_text() == "收起 1 列一樣的")
    check("一樣的收起來", lambda: not q("th:has-text('匯出 CSV')").is_visible() and q(".o").bounding_box()["height"] < high - 40)  # fmt: skip
    only.click()
    check("再按一次都回來", lambda: abs(q(".o").bounding_box()["height"] - high) < 1 and q("small[role]").inner_text() == "")  # fmt: skip


def test_cron(at):
    q = at("cron")
    q('[data-e="0 9 * * *"]').click()
    check(
        "排程快捷同步",
        lambda: q("input").input_value() == "0 9 * * *" and "09:00" in q(".sum").inner_text(),
    )
    q("input").fill("99 9 * * *")
    check("排程錯誤提示", lambda: "超出範圍" in q(".sum").inner_text())


def test_scrub(page, at):
    q = at("scrub")
    q(".thumb").focus()
    page.keyboard.press("ArrowRight")
    check("滑桿鍵盤", lambda: q(".thumb").get_attribute("aria-valuenow") == "440")
    page.keyboard.press("Shift+ArrowRight")
    check("滑桿微調", lambda: q(".thumb").get_attribute("aria-valuenow") == "442")


def test_hovercard(at):
    q = at("hovercard")
    q(".chip >> nth=1").click()
    check("懸停卡展開", lambda: "視覺設計" in q(".cardbox").inner_text())
    q(".chip >> nth=2").hover()
    check("懸停卡秒切換", lambda: "系統維運" in q(".cardbox").inner_text())


def test_dragcancel(page, at):
    q = at("dragcancel")
    r = q(".btn").bounding_box()
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + 160, steps=4)
    page.mouse.up()
    check("拖離取消", lambda: "已拖離取消" in q("small").inner_text())
    page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    page.mouse.down()
    page.mouse.up()
    check("範圍內確認", lambda: "已送出發布" in q(".btn").inner_text())


def test_pilltabs(at):
    q = at("pilltabs")
    q(".tab >> nth=2").click()
    check(
        "果凍分頁切換",
        lambda: (
            q(".tab >> nth=2").get_attribute("aria-selected") == "true"
            and "滑過去" in q(".panel").inner_text()
        ),
    )


def test_stamp(at):
    q = at("stamp")
    q(".picks button >> nth=1").click()
    q(".go").click()
    check("實體蓋章", lambda: "已歸檔" in q(".mark").inner_text())
    q(".clr").click()
    check("清除印章", lambda: q(".mark span").inner_text() == "")


def test_peelcard(at):
    q = at("peelcard")
    q(".front").click()
    check("捲角掀開", lambda: q(".cardbox.open").count() == 1)
    q(".close").click()
    check("捲角蓋回", lambda: q(".cardbox.open").count() == 0)


def test_tearlist(at):
    q = at("tearlist")
    q(".tear >> nth=0").click()
    check("撕下便條", lambda: "剩餘 3 張" in q(".st").inner_text())
    q(".undo").click()
    check("貼回復原", lambda: "剩餘 4 張" in q(".st").inner_text())


def test_scrollarea(page, at):
    q = at("scrollarea")
    page.locator("curio-scrollarea").evaluate("e => e.setAttribute('axis', 'both')")
    vp = q(".vp")
    check(
        "可直向與橫向捲動",
        vp.evaluate("e => e.scrollHeight > e.clientHeight && e.scrollWidth > e.clientWidth"),
    )
    vp.evaluate("e => { e.scrollTop = 90; e.scrollLeft = 60; }")
    check("捲動時浮現細軌", lambda: q(".tk-y").evaluate("e => e.classList.contains('on')"))
    # 拖曳直向拇指改變捲動位置
    before = vp.evaluate("e => e.scrollTop")
    box = q(".th-y").bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2 + 55, steps=6)
    page.mouse.up()
    check("拖曳拇指捲動", lambda: vp.evaluate("e => e.scrollTop") > before)
    # 切換為僅直向捲動
    page.evaluate(
        "document.querySelector('[data-id=scrollarea] curio-scrollarea').setAttribute('axis','y')"
    )
    check("橫向軌道隱藏", lambda: q(".tk-x").evaluate("e => e.classList.contains('off')"))


def test_sheet(page, at):
    q = at("sheet")
    q(".go").click()
    check("面板開啟", lambda: q("dialog").evaluate("d => d.open"))
    # 鍵盤調寬
    w0 = q("dialog").evaluate("d => d.getBoundingClientRect().width")
    q(".edge").focus()
    page.keyboard.press("ArrowLeft")
    check("鍵盤調寬", lambda: q("dialog").evaluate("d => d.getBoundingClientRect().width") > w0)
    # Esc 取消關閉並還原焦點
    page.keyboard.press("Escape")
    check("Esc 關閉", lambda: not q("dialog").evaluate("d => d.open"))
    check(
        "焦點還給觸發鈕",
        lambda: page.evaluate(
            "document.querySelector('[data-id=sheet] curio-sheet').shadowRoot.activeElement?.classList.contains('go')"
        ),
    )
    # 切換方向與套用關閉
    page.evaluate(
        "const e=document.querySelector('[data-id=sheet] curio-sheet');e.setAttribute('side','left');e.setAttribute('size','300');"
    )
    q(".go").click()
    check("左側展開", lambda: q("dialog").get_attribute("data-side") == "left")
    q(".ok").click()
    check(
        "套用關閉",
        lambda: not q("dialog").evaluate("d => d.open") and "已套用" in q(".st").inner_text(),
    )


def test_toggles(page, at):
    q = at("toggles")
    check("預設單選置中", lambda: q("[aria-checked=true]").inner_text() == "置中")
    q("[role=radio] >> nth=1").focus()
    page.keyboard.press("ArrowRight")
    check("右鍵切換單選", lambda: q("[aria-checked=true]").inner_text() == "靠右")
    # 切為多選模式
    page.evaluate(
        "const e=document.querySelector('[data-id=toggles] curio-toggles');e.setAttribute('mode','multi');e.setAttribute('value','靠左');"
    )
    check("多選群組角色", lambda: q(".grp").get_attribute("role") == "group")
    q(".btn >> nth=0").focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press(" ")
    check("多選可同時啟用兩項", lambda: q("[aria-pressed=true]").count() == 2)
    page.evaluate(
        "document.querySelector('[data-id=toggles] curio-toggles').toggleAttribute('disabled', true)"
    )
    check("停用全部按鈕", lambda: q(".btn").evaluate_all("els => els.every(e => e.disabled)"))


def test_inline(page, at):
    q = at("inline")
    h0 = q(".wrap").bounding_box()["height"]
    q(".view").click()
    check("進入編輯且版面不跳動", lambda: abs(q(".wrap").bounding_box()["height"] - h0) <= 1.0)
    # 編輯中改屬性不能清掉正在輸入的內容
    q("input").fill("暫存草稿")
    page.evaluate(
        "document.querySelector('[data-id=inline] curio-inline').setAttribute('value','外部更新')"
    )
    check("編輯中保留輸入", lambda: q("input").input_value() == "暫存草稿")
    # Esc 還原
    page.keyboard.press("Escape")
    check("Esc 還原", lambda: "年度設計系統規格" in q(".view .txt").inner_text())
    # Enter 儲存成功
    q(".view").click()
    q("input").fill("新版規格書")
    page.keyboard.press("Enter")
    check("Enter 儲存", lambda: "新版規格書" in q(".view .txt").inner_text())
    # 失敗路徑：停留編輯態並保留輸入
    page.evaluate(
        "document.querySelector('[data-id=inline] curio-inline').toggleAttribute('fail', true)"
    )
    q(".view").click()
    q("input").fill("未存成功文字")
    page.keyboard.press("Enter")
    check(
        "失敗保留輸入並報錯",
        lambda: (
            q("input").is_visible()
            and q("input").input_value() == "未存成功文字"
            and "保留" in q(".st").inner_text()
        ),
    )


def test_popconfirm(page, at):
    q = at("popconfirm")
    q(".go").click()
    check("氣泡展開", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    check(
        "焦點先落取消鈕",
        lambda: page.evaluate(
            "document.querySelector('[data-id=popconfirm] curio-popconfirm').shadowRoot.activeElement?.classList.contains('no')"
        ),
    )
    # Esc 關閉並還原焦點
    page.keyboard.press("Escape")
    check("Esc 關閉", lambda: not q(".pop").evaluate("e => e.matches(':popover-open')"))
    check(
        "焦點還給觸發鈕",
        lambda: page.evaluate(
            "document.querySelector('[data-id=popconfirm] curio-popconfirm').shadowRoot.activeElement?.classList.contains('go')"
        ),
    )
    # 取消與確認
    q(".go").click()
    q(".no").click()
    check("點取消", lambda: "已取消" in q(".st").inner_text())
    q(".go").click()
    q(".yes").click()
    check("點確認", lambda: "已確認" in q(".st").inner_text())


def test_timepicker(page, at):
    q = at("timepicker")
    raw, cols = q(".raw"), q("curio-wheel .c")
    raw.fill("930")
    raw.press("Enter")
    check("930 解析成 09:30", lambda: raw.input_value() == "09:30")
    # 非法格式：報錯且保留輸入
    raw.fill("2599")
    raw.press("Enter")
    check(
        "非法時間保留並報錯",
        lambda: raw.input_value() == "2599" and "23:59" in q(".st").inner_text(),
    )
    raw.press("Escape")
    check("Esc 還原有效時間", lambda: raw.input_value() == "09:30")
    # 滾輪接回開頭，不會把分鐘也帶過去
    check("預設只有時和分", cols.count() == 2, cols.count())
    cols.nth(0).focus()
    page.keyboard.press("End")
    check("End 到 23 時", lambda: raw.input_value() == "23:30")
    page.keyboard.press("ArrowDown")
    check("23 的下一個是 00", lambda: raw.input_value() == "00:30")
    page.keyboard.press("ArrowRight")
    page.keyboard.type("45")
    check("在分那一欄直接打數字", lambda: raw.input_value() == "00:45")
    # 12 小時制只換畫面，值還是 24 小時的寫法
    host = page.locator("[data-id=timepicker] curio-timepicker")
    value = lambda: host.evaluate("e => e.getAttribute('value')")  # noqa: E731
    host.evaluate("e => e.setAttribute('hours', 12)")
    check("半夜是上午 12 點", lambda: raw.input_value() == "上午 12:45", raw.input_value)
    check("多一欄時段", lambda: cols.count() == 3, cols.count)
    cols.nth(0).focus()
    page.keyboard.press("ArrowDown")
    check(
        "換成下午就是中午", lambda: value() == "12:45" and raw.input_value() == "下午 12:45", value
    )
    host.evaluate("e => e.setAttribute('seconds', '')")
    check("要秒數就多一欄", lambda: cols.count() == 4 and raw.input_value() == "下午 12:45:00")


@pytest.mark.parametrize(
    ("text", "want"),
    [
        ("14:35", "14:35"),
        ("9:5", "09:05"),
        ("下午2:30", "14:30"),
        ("2:30pm", "14:30"),
        ("上午12:10", "00:10"),
        ("12:10 PM", "12:10"),
        ("3點半", "03:30"),
        ("0", "00:00"),
        ("23:59", "23:59"),
        ("24:00", None),
        ("12:60", None),
        ("下午13:00x", None),
    ],
)
@pytest.mark.parametrize("hours", [24, 12])
def test_timepicker_reads_what_people_type(page, at, text, want, hours):
    q = at("timepicker")
    host = page.locator("[data-id=timepicker] curio-timepicker")
    host.evaluate("(e, h) => e.setAttribute('hours', h)", hours)
    raw = q(".raw")
    raw.fill(text)
    raw.press("Enter")
    value = lambda: host.evaluate("e => e.getAttribute('value')")  # noqa: E731
    if want:
        check(f"{text} 是 {want}", lambda: value() == want, value)
    else:
        check("看不懂就說", lambda: raw.get_attribute("aria-invalid") == "true", value)


def test_divider(page, at):
    q = at("divider")
    check(
        "水平實線標題",
        lambda: (
            q(".dv").get_attribute("aria-orientation") == "horizontal"
            and "基本資料" in q(".t").inner_text()
        ),
    )
    page.evaluate(
        "const e=document.querySelector('[data-id=divider] curio-divider');e.setAttribute('variant','dashed');e.setAttribute('align','start');"
    )
    check(
        "切換虛線與靠左",
        lambda: q(".dv").evaluate(
            "e => e.classList.contains('dashed') && e.classList.contains('start')"
        ),
    )
    page.evaluate(
        "const e=document.querySelector('[data-id=divider] curio-divider');e.setAttribute('orientation','vertical');e.setAttribute('variant','fade');e.setAttribute('label','');"
    )
    check(
        "切換垂直漸隱與空標題",
        lambda: q(".dv").get_attribute("aria-orientation") == "vertical" and q(".t").is_hidden(),
    )


def test_inputgroup(page, at):
    q = at("inputgroup")
    q(".inp").focus()
    check("聚焦輸入整組亮起", lambda: q(".grp").evaluate("e => e.classList.contains('lit')"))
    q(".sel").select_option("wss://")
    q(".inp").fill("live")
    # 編輯中改後綴不清空輸入
    page.evaluate(
        "document.querySelector('[data-id=inputgroup] curio-inputgroup').setAttribute('suffix','.io')"
    )
    check("編輯中保留輸入", lambda: q(".inp").input_value() == "live")
    q(".act").click()
    check("按鈕送出完整網址", lambda: "wss://live.io" in q(".st").inner_text())


def test_cascader(page, at):
    q = at("cascader")
    q(".trig").click()
    check("級聯展開", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 再點觸發鈕必須關閉（驗證 pointerdown 記住 wasOpen）
    q(".trig").click()
    check("再點觸發鈕關閉", lambda: not q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 鍵盤展開與選取三層路徑
    q(".trig").focus()
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    check("完整路徑顯示", lambda: "北部 / 市中心 / 中正區" in q(".val").inner_text())
    # Esc 取消不改變已選
    q(".trig").click()
    page.keyboard.press("Escape")
    check(
        "Esc 關閉且保留路徑",
        lambda: (
            not q(".pop").evaluate("e => e.matches(':popover-open')")
            and "中正區" in q(".val").inner_text()
        ),
    )
    # 清除
    q(".clr").click()
    check("清除路徑", lambda: "請選擇層級項目" in q(".val").inner_text())
    # 窄螢幕原地換頁與返回
    page.set_viewport_size({"width": 390, "height": 844})
    q(".trig").click()
    q(".opt >> nth=0").click()
    check("窄螢幕顯示返回鈕", lambda: q(".bk").is_visible())
    q(".bk").click()
    check("返回第一層", lambda: q(".bk").count() == 0)
    page.keyboard.press("Escape")
    # 空資料不出錯
    page.evaluate("const e=document.querySelector('[data-id=cascader] curio-cascader');e.items=[];")
    q(".trig").click()
    check("空資料提示", lambda: "沒有選項" in q(".empty").inner_text())


def test_transfer(page, at):
    q = at("transfer")
    q(".q-l").fill("專案")
    check("左欄搜尋", lambda: q(".list-l .row").count() == 1)
    q(".q-l").fill("")
    q(".all-l").click()
    check("全選左欄", lambda: q(".to-r").is_enabled())
    q(".to-r").click()
    check("全部移到右欄", lambda: q(".list-l .empty").is_visible())
    check(
        "搬移後焦點未掉落",
        lambda: page.evaluate(
            "!!document.querySelector('[data-id=transfer] curio-transfer').shadowRoot.activeElement"
        ),
    )
    # 改其他屬性不得還原已搬移結果
    page.evaluate(
        "document.querySelector('[data-id=transfer] curio-transfer').setAttribute('right','目標欄位')"
    )
    check("改屬性不還原搬移", lambda: q(".list-l .empty").is_visible())
    # 搬回一項
    q(".list-r input >> nth=0").check()
    q(".to-l").click()
    check("搬回左欄", lambda: q(".list-l .row").count() == 1)
    # 空資料不出錯
    page.evaluate("document.querySelector('[data-id=transfer] curio-transfer').items=[];")
    check("空資料按鈕停用", lambda: q(".to-r").is_disabled() and q(".to-l").is_disabled())


def test_treeselect(page, at):
    q = at("treeselect")
    q(".trig").click()
    check("浮層展開", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 搜尋查無結果與命中展開
    q(".q").fill("不存在項目")
    check("查無結果提示", lambda: "找不到" in q(".empty").inner_text())
    q(".q").fill("")
    # 勾選單一葉節點 → 父節點半選
    q("li[data-id=n3] input").click()
    check("父節點半選狀態", lambda: q("li[data-id=n2] input").evaluate("e => e.indeterminate"))
    check("已選標籤出現", lambda: "元件規格" in q(".chips").inner_text())
    # 移除標籤
    q("[data-rm=n3]").click()
    check("移除標籤後清空", lambda: "請選擇項目" in q(".chips").inner_text())
    # 勾選父節點全選子孫，再 Esc 關閉
    q(".trig").click()
    q("li[data-id=n2] input").click()
    check(
        "父節點全選子孫",
        lambda: q("li[data-id=n3] input").is_checked() and q("li[data-id=n4] input").is_checked(),
    )
    page.keyboard.press("Escape")
    check("Esc 關閉", lambda: not q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 空資料不出錯
    page.evaluate("document.querySelector('[data-id=treeselect] curio-treeselect').items=[];")
    q(".trig").click()
    check("空資料提示", lambda: "沒有項目" in q(".empty").inner_text())


def test_mentions(page, at):
    q = at("mentions")
    ta = q("textarea")
    ta.click()
    # 組字期間不觸發
    ta.evaluate(
        "e => { e.dispatchEvent(new CompositionEvent('compositionstart')); e.value='@'; e.dispatchEvent(new Event('input')); }"
    )
    check("組字期間不開清單", lambda: not q(".pop").evaluate("e => e.matches(':popover-open')"))
    ta.evaluate("e => { e.dispatchEvent(new CompositionEvent('compositionend')); }")
    check("組字結束開啟清單", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 方向鍵選第二項並 Enter 插入
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    check("插入提及", lambda: "@陳柏宇 " in ta.input_value())
    # 整個提及一次刪除
    page.keyboard.press("Backspace")
    check("退格整段刪除", lambda: ta.input_value() == "")
    # 打 # 觸發並 Esc 取消
    ta.type("#介面")
    check("主題清單展開", lambda: q(".pop").evaluate("e => e.matches(':popover-open')"))
    page.keyboard.press("Escape")
    check("Esc 關閉清單", lambda: not q(".pop").evaluate("e => e.matches(':popover-open')"))
    # 空清單不出錯
    page.evaluate(
        "document.querySelector('[data-id=mentions] curio-mentions').data={'@':[],'#':[]};"
    )
    ta.fill("@")
    ta.dispatch_event("input")
    check("空清單提示", lambda: "沒有符合" in q(".empty").inner_text())


def test_affix(page, at):
    q = at("affix")
    h0 = q(".hold").bounding_box()["height"]
    check("初始未釘住", lambda: "未釘住" in q(".badge").inner_text())
    # 捲過頂部哨兵 → 釘住且佔位高度不變
    q(".vp").evaluate("e => { e.scrollTop = 120; }")
    check("捲過後釘住", lambda: "已釘住" in q(".badge").inner_text())
    check("佔位高度不跳動", lambda: abs(q(".hold").bounding_box()["height"] - h0) <= 0.5)
    # 停用 active → 解除釘住
    page.evaluate("document.querySelector('[data-id=affix] curio-affix').removeAttribute('active')")
    check("停用後解除釘住", lambda: "未釘住" in q(".badge").inner_text())


def test_speeddial(page, at):
    q = at("speeddial")
    q(".fab").click()
    check("直排展開", lambda: q(".dial").evaluate("e => e.classList.contains('open')"))
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    check(
        "鍵盤執行並收合",
        lambda: (
            "上傳檔案" in q(".st").inner_text()
            and not q(".dial").evaluate("e => e.classList.contains('open')")
        ),
    )
    # Esc 取消並回焦主按鈕
    q(".fab").click()
    page.keyboard.press("Escape")
    check("Esc 關閉", lambda: not q(".dial").evaluate("e => e.classList.contains('open')"))
    check(
        "焦點還給主按鈕",
        lambda: page.evaluate(
            "document.querySelector('[data-id=speeddial] curio-speeddial').shadowRoot.activeElement?.classList.contains('fab')"
        ),
    )
    # 空資料不出錯
    page.evaluate("document.querySelector('[data-id=speeddial] curio-speeddial').items=[];")
    q(".fab").click()
    check("空資料提示", lambda: "沒有可用動作" in q(".empty").inner_text())


def test_banner(page, at):
    q = at("banner")
    check("顯示第一則與倒數", lambda: "1/3" in q(".idx").inner_text() and q(".cd").is_visible())
    q(".next").click()
    check("切到第二則", lambda: "2/3" in q(".idx").inner_text())
    q(".pp").click()
    check("手動暫停", lambda: q(".pp").get_attribute("aria-pressed") == "true")
    # 關閉並驗證 localStorage 記錄
    page.evaluate(
        "document.querySelector('[data-id=banner] curio-banner').setAttribute('storage','test-banner-key')"
    )
    q(".shut").click()
    check("關閉並顯示復原列", lambda: q(".closed").is_visible())
    check(
        "寫入 localStorage",
        lambda: page.evaluate("localStorage.getItem('test-banner-key') === '1'"),
    )
    q(".reopen").click()
    check(
        "重新顯示並清除記錄",
        lambda: (
            q(".bar").is_visible()
            and page.evaluate("localStorage.getItem('test-banner-key') === null")
        ),
    )
    # 空資料不出錯
    page.evaluate("document.querySelector('[data-id=banner] curio-banner').items=[];")
    check("空資料提示", lambda: "目前沒有公告" in q(".msg").inner_text())


def test_result(page, at):
    q = at("result")
    check("預設已完成", lambda: "已完成" in q(".tag").inner_text())
    q(".cp").click()
    check("複製單號回饋", lambda: "已複製" in q(".cp").inner_text())
    q(".pri").click()
    check("觸發主動作", lambda: "返回清單" in q(".st").inner_text())
    page.evaluate(
        "document.querySelector('[data-id=result] curio-result').setAttribute('status','partial')"
    )
    check("切換部分成功", lambda: "部分成功" in q(".tag").inner_text())
    page.evaluate(
        "document.querySelector('[data-id=result] curio-result').setAttribute('status','pending')"
    )
    check("切換等待審核", lambda: "等待審核" in q(".tag").inner_text())
    # 空資料不出錯
    page.evaluate("document.querySelector('[data-id=result] curio-result').items=[];")
    check("空摘要無清單", lambda: q(".list").count() == 0)


def test_watermark(page, at):
    q = at("watermark")
    check("含防截圖提醒", lambda: "無法防止截圖" in q(".note").inner_text())
    bg0 = q(".wm").evaluate("e => getComputedStyle(e).backgroundImage")
    check("已繪製水印背景", bg0.startswith("url("))
    # 點擊不被水印遮擋
    q(".act").click()
    check("按鈕可點擊", lambda: "已點擊 1 次" in q(".st").inner_text())
    # 更新文字會重畫水印
    page.evaluate(
        "document.querySelector('[data-id=watermark] curio-watermark').setAttribute('text','機密預覽')"
    )
    check(
        "文字變更重畫", lambda: q(".wm").evaluate("e => getComputedStyle(e).backgroundImage") != bg0
    )
    # 空文字清除水印
    page.evaluate(
        "document.querySelector('[data-id=watermark] curio-watermark').setAttribute('text','')"
    )
    check("空文字清空背景", lambda: q(".wm").evaluate("e => e.style.backgroundImage") == "none")


@pytest.mark.parametrize(
    "name",
    [
        "submit",
        "button",
        "copy",
        "errorpage",
        "offline",
        "toolcard",
        "message",
        "readalong",
        "progress",
    ],
)
def test_button_keeps_width(page, at, name):
    """按下按鈕後，按鈕不能變窄，也不能推動同一排的其他按鈕。"""
    at(name)
    moved = page.evaluate(
        """async i=>{const root=document.querySelector(`[data-id=${i}] curio-${i}`).shadowRoot,B=[...root.querySelectorAll('.b')].filter(b=>b.offsetWidth&&!b.disabled);if(!B.length)return 0;const W=B.map(b=>({width:b.offsetWidth,left:b.offsetLeft-B[0].offsetLeft}));let m=0;B[0].click();for(let k=0;k<24;k++){await new Promise(r=>setTimeout(r,60));B.forEach((b,n)=>{if(!b.isConnected||!b.offsetWidth)return;const c={width:b.offsetWidth,left:b.offsetLeft-B[0].offsetLeft};m=Math.max(m,Math.abs(c.width-W[n].width),n?Math.abs(c.left-W[n].left):0)})}return m}""",
        name,
    )
    check("位移的 px", moved <= 1.5, moved)


def test_gallery_search(page, site):
    page.goto(site)
    page.fill("#q", "驗證碼")
    check("只剩一個", lambda: page.locator(".card[data-id]:visible").count() == 1)


def test_gallery_compare(page, site):
    page.goto(site)
    for name in ("jelly", "calendar", "dial"):
        page.hover(f"[data-id={name}]")
        page.click(f"[data-c={name}]")
    check(
        "並排比較浮列",
        lambda: page.locator("#cmpbar").is_visible() and "3 / 4" in page.inner_text("#cmpcnt"),
    )
    page.click("#cmpgo")
    page.wait_for_timeout(300)
    check("三欄即時載入", lambda: page.locator("#cmp .ccol").count() == 3)
    check(
        "比較窗不停格",
        lambda: page.locator("#cmp .cstage > *[data-idle]").count() == 0,
    )
    page.click("#cmp [data-rm=calendar]")
    check("移除剩兩欄", lambda: page.locator("#cmp .ccol").count() == 2)
    page.click("#cmpclr2")
    check("清空並關閉", lambda: not page.locator("#cmp").evaluate("d => d.open"))


@pytest.mark.parametrize("name", ["dialog", "json", "silk"])
def test_gallery_source(page, at, name):
    at(name)
    page.click(f"[data-o={name}]")
    page.click("[data-t=src]")
    check(
        "原始碼",
        lambda: page.inner_text("#out").startswith("// <curio-"),
        lambda: page.inner_text("#out")[:80],
    )


def test_spring_survives_a_late_first_frame(page, site):
    """主執行緒卡住時，第一格的時間戳會早於出發時間，彈簧不能因此衝過頭。"""
    page.route("**/_spring.html", lambda r: r.fulfill(body="<p>", content_type="text/html"))
    page.goto(f"{site}/_spring.html")
    for f in ("effects/core.js", "components/ui.js"):
        page.add_script_tag(url=f)
    top = page.evaluate(
        """() => new Promise(done => {
          const raf = requestAnimationFrame.bind(window); let first = true;
          window.requestAnimationFrame = f => raw(f);
          const raw = f => raf(t => { const at = first ? t - 150 : t; first = false; f(at); });
          const xs = [], s = Curio.spring({ ends: [] }, x => { xs.push(x); if (!s.busy) done(Math.max(...xs)); }, { k: 300, c: 32 });
          s.to(400);
        })"""
    )
    check("最多超過一點點", 400 <= top < 420, top)
