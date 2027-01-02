"""換資料測試：換成自己的資料後，示範文字要消失、特殊字元不能變成標籤、可以再換一次。"""

import json

import pytest
from conftest import files_of
from support import check

B = "<b id=bad>甲</b>"
# id: (設定, 一定要出現的字, 不能再出現的示範字)
IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'%3E%3Crect width='40' height='30' fill='red'/%3E%3C/svg%3E"
CASES = {
    "approvals": (
        {"items": [{"who": "人乙", "what": B, "effect": "影響丙", "risk": "high"}]},
        "影響丙",
        "印刷廠",
    ),
    "plan": ({"items": [{"name": "步驟乙", "note": B}, {"name": "丙"}]}, "步驟乙", "三月拍的"),
    "ledger": ({"items": [{"what": B, "where": "地方乙", "after": "改成丙"}]}, "改成丙", "報價單"),
    "autonomy": (
        {"items": [{"name": B, "from": 1}, {"name": "事乙", "lock": "原因丙"}]},
        "原因丙",
        "改錯字",
    ),
    "contextmap": ({"data": [[B, 900], ["區塊乙", 40000]]}, "區塊乙", "系統提示"),
    "recap": (
        {"items": [{"state": "need", "title": B, "note": "說明乙", "actions": ["做丙"]}]},
        "做丙",
        "印刷廠",
    ),
    "editor": ({"text": f"## 標題乙\n\n- {B}\n- 說明丙"}, "說明丙", "春季菜單"),
    "digits": ({"items": [[B, "0911222333", "phone"]]}, "333", "付款卡號"),
    "setup": ({"items": [{"name": B, "note": "說明乙", "action": "開始丙"}]}, "開始丙", "收款"),
    "flow": (
        {"items": [["a", B], ["b", "乙"]], "data": [["a", "b", "原因丙"]]},
        "原因丙",
        "外包帳號",
    ),
    "uptime": ({"items": [[B, [0, 5, 0]]]}, "", "付款"),
    "podium": (
        {"items": [[B, 9, "說明乙"], ["丙", 8], ["丁", 7], ["戊", 6, "說明己"]]},
        "說明己",
        "林書安",
    ),
    "sankey": ({"data": [[B, "乙", 30], ["乙", "丙", 20]]}, "丙", "薪水"),
    "turntable": ({"items": [[B, "樂手乙", "#224466", "#ffcc88"], ["丙", "丁"]]}, "", "雨停以後"),
    "filmroll": ({"items": [[B, IMG], ["乙", IMG]]}, "2 張", "8 張"),
    "earth": ({"items": [[B, 10, 20, "Asia/Tokyo"], ["乙", -10, 40, "壞掉的時區"]]}, "乙", "台北"),
    "showcase": ({"items": [[B, "vase", ["#224466", "#aa8844"]], ["乙", "cup", []]]}, "乙", "喇叭"),
    "globe": ({"data": [[B, 25, 121, 9], ["乙", 10, 20, 3]]}, "乙", "台北"),
    "charts": ({"data": [[B, 9], ["乙", 4]]}, "乙", "週一"),
    "annotate": ({"items": [{"target": "b", "by": "乙", "text": B}]}, "乙", "活動的照片"),
    "agents": (
        {"items": [{"name": B, "goal": "目標乙", "state": "fail", "result": "原因丙"}]},
        "原因丙",
        "銀行明細",
    ),
    "model": ({"items": [[B, "說明乙", 3, 2]]}, "說明乙", "推理"),
    "feedback": ({"items": [B, "原因乙"]}, "原因乙", "太長了"),
    "translate": ({"items": [["原文乙", B]]}, "原文乙", "湖在"),
    "dock": ({"items": [[B, "home"], ["乙", "search"]]}, "", "首頁"),
    "deck": ({"items": [[B, IMG], ["乙"], ["丙"], ["丁"], ["戊"]]}, "戊", "山稜"),
    "radial": ({"items": [[B, "edit"]]}, "", "拍照"),
    "toasts": ({"items": [[B, "說明", "red"]]}, "說明", "部署完成"),
    "dirtybar": (
        {"items": [[B, "a", "1"], ["乙", "b", "2", "number"], ["丙", "c", "3"]]},
        "乙",
        "觀測站",
    ),
    "jumpback": ({"items": [[B, "看[乙]這段"], ["乙", "內容"]]}, "這段", "安裝"),
    "filter": (
        {
            "items": [[B, "人一", "開"], ["乙", "人二", "關"]],
            "labels": {"before": "列出", "after": "的單"},
        },
        "人二",
        "首頁改版",
    ),
    "prompt": ({"items": [["天氣", B]]}, B, "搜尋網路"),
    "cite": ({"text": B + "[1]", "items": [[B, "原文甲"], ["", "原文乙"]]}, "原文乙", "逾時"),
    "terminal": ({"items": [B, "錯誤：乙"]}, "錯誤：乙", "讀取設定"),
    "keys": ({"items": [["x", B, "copy"]]}, "x", "粗體"),
    "env": (
        {
            "items": [["a", B, "danger", "小心"], ["b", "乙", "", ""]],
            "labels": {"title": "伺服器", "sql": "重開", "run": "開始"},
        },
        "小心",
        "資料庫",
    ),
    "errors": (
        {"items": [[B, "a", "text", "甲要填"], ["乙", "b", "number", "乙要填"]]},
        "乙",
        "姓名",
    ),
    "sidebar": ({"items": [[B, "home"], ["乙", "chat", 3, ["丙"]]]}, "乙", "總覽"),
    "submenu": ({"items": [[B], ["乙", ["丙"]]]}, "乙", "重新命名"),
    "crumbs": ({"items": [[B], ["乙", ["乙", "丙"]]]}, "乙", "首頁"),
    "toc": ({"items": [[B, "內文甲"], ["乙", ["一", "二"]]]}, "內文甲", "起因"),
    "tooltip": ({"items": [[B, "undo"]]}, "", "插入圖片"),
    "lightbox": ({"items": [[B, IMG], ["乙"]]}, "", "晨霧"),
    "context": ({"items": [["刪掉", "trash", True], [B, "open"]]}, "按住刪掉", "開啟"),
    "offline": ({"items": [[B, "說明甲"], ["乙", "說明乙", True]]}, "說明乙", "看筆記"),
    "presence": ({"items": [[B, "#fff", "on"], ["乙", "#fff", "away"]]}, "乙", "琳"),
    "kanban": (
        {"items": [[B, ["卡一", B], 1], ["乙", []], ["丙", []], ["丁", ["卡二"]]]},
        "卡二",
        "改登入頁",
    ),
    "tree": ({"items": [[B, [["子一"]]], ["乙"]]}, "子一", "讀我"),
    "timeline": (
        {"items": [["1", B], {"n": "兩件", "k": [["2", "中間"]]}, ["3", "乙"]]},
        "兩件，展開",
        "開始部署",
    ),
    "gantt": (
        {"items": [{"t": B, "s": 0, "n": 2}, {"t": "乙", "s": 3, "n": 2, "d": 0}]},
        "乙",
        "設計",
    ),
    "carousel": ({"items": [[B, "說明", IMG], ["乙"]]}, "說明", "海岸線"),
    "masonry": ({"items": [[IMG, 1, B], ["", 1.5, "乙"]]}, "乙", ""),
    "dash": (
        {
            "items": [
                {"t": B, "v": 9, "x": 0, "y": 0, "w": 2, "h": 1},
                {"t": "乙", "v": 8, "x": 0, "y": 3, "w": 1, "h": 1},
            ]
        },
        "乙",
        "今日訪客",
    ),
    "story": ({"items": [[B, "說明", IMG], ["乙", "說明二"]]}, "說明二", "一顆種子"),
    "windows": ({"items": [[B, "內文"], ["乙", "內文二"], ["丙", "內文三"]]}, "內文三", "24:59"),
    "wheel": ({"items": [[B, ["乙", "丙"]], ["丁", ["1", "2"]]]}, "乙", "上午"),
    "island": ({"items": [["star", B, "說明乙", 0.5], ["x", "丙", "丁"]]}, "說明乙", "上傳中"),
    "springlist": ({"items": [[B, "說明乙", "star"], ["丙", ""]]}, "說明乙", "帶外套"),
    "seats": ({"items": ["aa_xa"], "labels": [B]}, "", "輪椅席"),
    "panel": ({"items": [[B, "sun", True, "說明乙"]], "data": [["丙", "sun", 20]]}, "丙", "手電筒"),
    "reactions": ({"items": [[B, 5, True]]}, "5", "🎉"),
    "device": ({"items": [["battery", 41], ["wifi", 2, B]]}, "41%", "每分鐘心跳"),
    "wallet": ({"items": [["key", B, "說明乙", "#345", "NO 1"]]}, "說明乙", "河岸書店"),
    "welcome": ({"items": [[B, "說明乙", "plan"]]}, "說明乙", "自動排成清單"),
    "xypad": ({"labels": [B, "乙", "丙", "丁"]}, "丁", "熱情"),
    "marker": ({"text": B + "==重點=="}, "重點", "選項拿掉"),
    "sidenote": ({"text": B + "[[詞|註解]]。"}, "註解", "鯨油"),
    "tabbar": ({"items": [[B, "home"], ["乙", "user"]]}, "乙", "首頁"),
    "commits": ({"items": [[B, "我", 3, [1], "", []], ["乙", "你", 0]]}, "乙", "預測"),
    "message": ({"items": [{"q": B, "a": ["答"]}]}, "答", "台北"),
    "foldcard": ({"items": [[[B, "1"], ["乙", "2"]], [["丙", "3"]]]}, "丙", "車次"),
    "swipe": ({"items": [[B, "內容"]], "labels": ["刪掉", "釘選"]}, "左滑刪掉，右滑釘選", "報價單"),
    "liquid": ({"items": [[B, "說明", "", "home"], ["乙"]]}, "說明", "出發前"),
    "icons": ({"items": [["下載", B], ["完成", "乙"]]}, "乙", "同步"),
    "envelope": ({"items": [[B, "說明甲", "red;x", "star"], ["乙", "說明乙"]]}, "說明乙", "邀請函"),
    "cardindex": ({"items": [[B, "說明甲", "red;x"], ["乙", "說明乙"]]}, "說明乙", "留白"),
    "strata": ({"items": [[B, "說明甲", "一樓"], ["乙", "說明乙"]]}, "說明甲", "表土"),
    "letterpress": ({"text": "甲<b>"}, "<", "河"),
    "dayring": ({"data": [3, 9, 5], "labels": ["早", B, "晚"]}, "9k", "82k"),
    "voyage": ({"items": [[B, "說明甲"], ["乙", "說明乙"]]}, "乙", "找資料"),
    "accordion": ({"items": [["標題甲", "內容甲"]]}, "內容甲", ""),
    "chipbar": (
        {"items": [[B, ["乙", "丙"], "說明甲"], ["丁", ["乙"], "說明乙"]]},
        "丁",
        "陶藝入門班",
    ),
    "searchbox": ({"items": [[B, "摘要乙", "標籤丙"]]}, "摘要乙", "捲動固定舞台"),
    "viewswitch": ({"items": [[B, 99, "2026-01-01", "乙"]]}, "2026-01-01", "原生浮層定位"),
    "stackbar": ({"items": [[B, 30, "#ff0000"], ["乙", 70, "#00ff00"]]}, "乙", "嚴重"),
    "donut": ({"items": [[B, 40, "#ff0000"], ["乙", 60, "#00ff00"]]}, "乙", "TypeScript"),
    "ranklist": ({"items": [[B, 500, 2, "說明乙"], ["丁", 200, "new", "戊"]]}, "丁", "潮汐週報"),
    "kvlist": ({"items": [[B, "值乙", True], ["丙", "值丁", False, "#00ff00"]]}, "值乙", "v2.4.1"),
    "callout": ({"text": B + "內文乙"}, "內文乙", "無須手動重啟"),
    "settings": ({"items": [["k1", B, "說明乙", "bool", True]]}, "說明乙", "啟用提醒通知"),
    "theme": ({"items": [[B, "#336699"], ["乙", "#993366"]]}, "乙", "海藍"),
    "flipcard": ({"items": [B, "提示乙", "背標丙", "背文丁"]}, "背文丁", "效能基準"),
    "spotlight": ({"items": [[B, "說明乙", "star"], ["丙", "丁", "grid"]]}, "說明乙", "零依賴架構"),
    "strip": (
        {"items": [[B, "01", "說明乙", "#336699"], ["丙", "02", "丁", "#663399"]]},
        "說明乙",
        "觀測",
    ),
    "avatars": (
        {"items": [[B, "職稱乙", "on", "#336699"], ["丙", "丁", "busy", "#663399"]]},
        "丙",
        "林小安",
    ),
    "merge": ({"items": [[B, "codeA()", "codeB()"]]}, "codeB()", "config.js:12"),
    "prose": ({"text": B + "正文乙"}, "正文乙", "安靜的書房"),
    "deploy": ({"items": [[B, "5s", "done", ["log乙"]]]}, "log乙", "建置映像"),
    "alerts": ({"items": [["crit", B, "svc-乙", "剛剛", "詳情丙"]]}, "svc-乙", "付款服務"),
    "daylist": (
        {
            "items": [
                {"title": B, "start": "2020-01-01", "end": "2099-01-01"},
                {
                    "title": "行程丙",
                    "start": "2020-01-01",
                    "end": "2099-01-01",
                    "steps": ["步驟丁"],
                },
            ]
        },
        "步驟丁",
        "寫企劃書",
    ),
    "versus": (
        {
            "data": {
                "cols": [[B, "說明乙"], "丙"],
                "rows": [{"name": "項目丁", "values": [1, 2], "unit": "單位戊"}],
            }
        },
        "項目丁",
        "每月 0 元",
    ),
    "acl": ({"labels": ["權限乙"], "items": [[B, [1], False]]}, "權限乙", "擁有者"),
    "hovercard": (
        {
            "items": [
                [B, "職稱乙", "on", "簡介丙", "指標丁"],
                ["戊", "職稱己", "off", "簡介庚", "指標辛"],
            ]
        },
        "戊",
        "林小安",
    ),
    "pilltabs": ({"items": [[B, "標題乙", "內容丙"], ["丁", "戊", "己"]]}, "內容丙", "彈性伸展"),
    "stamp": ({"items": [[B, "#224a8c", "SUB-B"]]}, "甲", "已核准"),
    "peelcard": ({"items": [B, "標題乙", "摘要丙", "背標丁", "背文戊"]}, "背文戊", "秘密筆記"),
    "tearlist": ({"items": [[B, "備註乙", "#224a8c"]]}, "備註乙", "整理設計風格"),
    "scrollarea": ({"items": [[B, "細節乙"], ["丙", "細節丁"]]}, "細節乙", "觀測站日誌"),
    "sheet": ({"items": [[B, "數值乙"], ["丙", "數值丁"]]}, "數值乙", "亞太東區"),
    "toggles": ({"items": [[B, "edit"], ["乙", "check"]]}, "乙", "置中"),
    "inline": ({"text": B + "標題乙"}, "標題乙", "年度設計系統規格"),
    "popconfirm": (
        {"text": B + "確認乙", "labels": {"trigger": "觸發丙", "ok": "好丁", "cancel": "算了戊"}},
        "確認乙",
        "移除成員",
    ),
    "spark": ({"items": [[B, [1, 2, 3]], ["退貨丙", [4, 9, 2]]]}, "退貨丙", "訪客"),
    "versions": ({"items": [B + "第一版", B + "第二版丙"]}, "丙", "逾時"),
    "toolcard": ({"items": [[B, "甲.txt"], ["新增", "丙.txt"]]}, "丙.txt", "timeout"),
    "diff": ({"items": [B + "\n舊的丙", B + "\n新的丁"]}, "新的丁", "0.0.0.0"),
    "timepicker": ({"labels": {"label": B + "欄位乙", "hint": "提示丙"}}, "提示丙", "會議時間"),
    "divider": ({"text": B + "章節乙"}, "章節乙", "基本資料"),
    "inputgroup": (
        {
            "items": [B, "ftp://"],
            "labels": {
                "label": "標籤乙",
                "prefix": "pre-",
                "suffix": ".tw",
                "action": "查詢丙",
                "placeholder": "輸入丁",
            },
        },
        "查詢丙",
        "服務網址",
    ),
    "cascader": ({"items": [[B, [["子層乙"]]], ["選項丙"]]}, "選項丙", "北部"),
    "transfer": ({"items": [["a", B, False], ["b", "欄位乙", True]]}, "欄位乙", "專案名稱"),
    "treeselect": ({"items": [[B, [["部門乙"]]]]}, "部門乙", "互動設計"),
    "mentions": ({"data": {"@": [B, "成員乙"], "#": ["主題丙"]}}, "成員乙", "林小安"),
    "affix": ({"text": B + "標題乙", "items": ["內文丙"]}, "內文丙", "章節導覽列"),
    "speeddial": ({"items": [[B, "edit"], ["動作乙", "link"]]}, "動作乙", "新增筆記"),
    "banner": (
        {"items": [{"text": B + "公告乙", "linkText": "詳情丙", "link": "#a"}]},
        "公告乙",
        "例行維護",
    ),
    "result": ({"text": B + "說明乙", "items": [["項目丙", "ok"]]}, "項目丙", "基本資料檢核"),
    "watermark": ({"items": [B, "第二行乙"]}, "第二行乙", "內部文件"),
}

# 收集陰影 DOM 裡的文字、aria-label、title 與欄位的值
TEXT = """el => { const t = []; const w = n => { if (n.nodeType === 3) t.push(n.data); if (['STYLE','SCRIPT'].includes(n.nodeName)) return; if (n.getAttribute) for (const a of ['aria-label','title']) t.push(n.getAttribute(a) || ''); if (n.value && n.nodeName !== 'BUTTON') t.push(n.value); n.childNodes.forEach(w); }; w(el.shadowRoot); return t.join('|'); }"""


@pytest.fixture
def blank(open_page, site):
    """只載入一個元件的空白頁，回傳頁面與錯誤清單。"""

    def open_(name, body=""):
        page = open_page(viewport={"width": 760, "height": 700})
        errors = []
        page.on(
            "console",
            lambda m: (
                errors.append(m.text)
                if m.type == "error" and "Failed to load" not in m.text
                else None
            ),
        )
        files = ("effects/core.js", "components/ui.js", *files_of(name))
        html = (
            "<!doctype html><html lang=zh-Hant><meta charset=utf-8>"
            + "".join(f'<script src="{f}"></script>' for f in files)
            + f"<body>{body}"
        )
        page.route(
            "**/_data.html*", lambda route: route.fulfill(body=html, content_type="text/html")
        )
        page.goto(f"{site}/_data.html")
        return page, errors

    return open_


def shown(text, name, want, gone):
    check("新資料有顯示", want in text and (name == "accordion" or "甲" in text), text[:300])
    check("示範字消失", not gone or gone not in text, text[:300])


@pytest.mark.parametrize("name", CASES)
def test_assign(blank, name):
    data, want, gone = CASES[name]
    page, errors = blank(name, f"<curio-{name}></curio-{name}>")
    host = page.locator(f"curio-{name}")
    host.evaluate("(e, d) => { Object.assign(e, d); }", data)
    page.wait_for_timeout(120)
    shown(host.evaluate(TEXT), name, want, gone)
    check("特殊字元有跳脫", host.evaluate("e => !e.shadowRoot.querySelector('#bad')"))
    if "items" in data:
        host.evaluate("e => { e.items = []; }")
        page.wait_for_timeout(60)
    check("沒有錯誤", not errors, errors[:2])


@pytest.mark.parametrize("name", CASES)
def test_inline_json(blank, name):
    data, want, gone = CASES[name]
    raw = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
    page, errors = blank(
        name, f'<curio-{name}>\n<script type="application/json">{raw}</script>\n</curio-{name}>'
    )
    page.wait_for_timeout(120)
    shown(page.locator(f"curio-{name}").evaluate(TEXT), name, want, gone)
    check("沒有錯誤", not errors, errors[:2])


def test_animation_time_never_runs_backwards(blank):
    """剛喚醒的第一格，瀏覽器給的時間可能早於現在；元件收到的時間差不能是負的。"""
    page, _ = blank("beam")
    least = page.evaluate(
        """() => new Promise(done => { const real = window.requestAnimationFrame, e = document.body.appendChild(document.createElement('div')); e.style.cssText = 'width:50px;height:50px'; let n = 0, low = 1;
        window.requestAnimationFrame = f => real(t => f(n++ ? t : t - 500)); const a = Curio.loop(e, (_, dt) => { low = Math.min(low, dt); if (n > 5) { a.stop(); done(low); } }); })"""
    )
    check("時間差不是負的", least >= 0, least)


def test_think_uses_given_steps(blank):
    page, errors = blank("think", "<curio-think></curio-think>")
    host = page.locator("curio-think")
    host.evaluate("(e, d) => { e.items = d; }", [B, "再看丙段"])
    check("換成給的步驟", lambda: host.locator("li").all_inner_texts() == [B, "再看丙段"])
    check("沒有錯誤", not errors, errors[:2])


def test_removing_while_dragging_stays_silent(blank):
    """拖到一半把元件拿掉，之後放開滑鼠不能再送出事件。"""
    page, errors = blank("slide", "<curio-slide></curio-slide>")
    host = page.locator("curio-slide")
    box = host.locator("button, .k").first.bounding_box()
    page.evaluate(
        "() => { window.seen = 0; const e = document.querySelector('curio-slide'); for (const t of ['confirm', 'change']) e.addEventListener(t, () => seen++); }"
    )
    page.mouse.move(box["x"] + 10, box["y"] + 10)
    page.mouse.down()
    page.mouse.move(box["x"] + 900, box["y"] + 10, steps=4)
    host.evaluate("e => e.remove()")
    page.mouse.up()
    page.wait_for_timeout(200)
    check("沒有再送出事件", page.evaluate("seen") == 0, lambda: page.evaluate("seen"))
    check("沒有錯誤", not errors, errors[:2])


def test_pager_with_one_page(blank):
    page, _ = blank("pager", '<curio-pager total="1" page="1"></curio-pager>')
    host = page.locator("curio-pager")
    check("上一頁、下一頁都停用", host.locator(".x:disabled").count() == 2)
