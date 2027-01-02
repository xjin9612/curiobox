"""富文字編輯器：打字與快捷寫法、工具列、斜線選單、注音組字、貼上清理、圖片、復原、輸出 HTML 與 Markdown。"""

import io
import random

import pytest
from conftest import files_of
from PIL import Image
from support import check

PASTE = """(e, [html, text]) => { const d = new DataTransfer(); if (html) d.setData('text/html', html); if (text) d.setData('text/plain', text); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true, composed: true })); }"""


class Pad:
    def __init__(self, page):
        self.page, self.host = page, page.locator("curio-editor")
        self.pad = self.q(".ed")

    def q(self, css):
        return self.host.locator(css)

    @property
    def md(self):
        return self.host.evaluate("e => e.markdown")

    @property
    def html(self):
        return self.host.evaluate("e => e.html")

    def start(self, md=""):
        self.host.evaluate("(e, m) => { e.markdown = m; }", md)
        self.pad.click()
        self.key("Control+End")

    def key(self, *keys):
        for k in keys:
            self.page.keyboard.press(k)

    def type(self, text):
        self.page.keyboard.type(text)

    def paste(self, html="", text=""):
        self.pad.evaluate(PASTE, [html, text])

    def shown(self, css):
        return self.q(css).evaluate("e => e.matches(':popover-open')")

    def ime(self, *steps, commit):
        cdp = self.page.context.new_cdp_session(self.page)
        for t in steps:
            cdp.send(
                "Input.imeSetComposition",
                {"text": t, "selectionStart": len(t), "selectionEnd": len(t)},
            )
        self.page.wait_for_timeout(40)
        if commit:
            cdp.send("Input.insertText", {"text": commit})
            self.page.wait_for_timeout(80)


@pytest.fixture
def pad(open_page, site):
    def open_(attrs='name="x" label="內容"', **options):
        page = open_page(
            **{
                "viewport": {"width": 800, "height": 800},
                "permissions": ["clipboard-read", "clipboard-write"],
                **options,
            }
        )
        body = "<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{margin:16px}</style>"
        body += f"<form><curio-editor {attrs}></curio-editor></form>"
        body += "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of("editor"))
        )
        page.route("**/_editor.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_editor.html")
        page.wait_for_function("document.querySelector('curio-editor').mounted")
        return Pad(page)

    return open_


def png(w=80, h=50):
    out = io.BytesIO()
    Image.new("RGB", (w, h), (180, 140, 90)).save(out, "PNG")
    return {"name": "a.png", "mimeType": "image/png", "buffer": out.getvalue()}


def test_typing_shorthand(pad):
    e = pad()
    e.start()
    e.type("# 公告")
    e.key("Enter")
    e.type("- 甲")
    e.key("Enter")
    e.type("乙")
    e.key("Tab", "Enter", "Enter", "Enter")
    e.type("[] 買豆子")
    e.key("Control+Enter", "Enter", "Enter")
    e.type("> 引用")
    e.key("Enter", "Enter")
    e.type("``` a = 1")
    e.key("Enter", "Enter", "Enter")
    e.type("結尾 **粗** 和 `碼` 完")
    want = "## 公告\n\n- 甲\n    - 乙\n- [x] 買豆子\n\n> 引用\n\n```\na = 1\n```\n\n結尾 **粗** 和 `碼` 完"
    check("行首與行內的寫法", e.md == want, e.md)
    for _ in range(80):
        e.key("Control+z")
    check("一路復原到空白", e.md == "" and e.q("[data-do=undo]").is_disabled(), e.md)
    for _ in range(80):
        e.key("Control+Shift+z")
    check("重做回來", e.md == want, e.md)


def test_shorthand_can_be_undone(pad):
    e = pad()
    e.start()
    e.type("- ")
    check("換成清單", e.q(".ul").count() == 1)
    e.key("Control+z")
    check("復原一次換回打的字", e.q(".ed").inner_text().rstrip("\n") == "- ", e.md)


def test_toolbar_on_selection(pad):
    e = pad()
    e.start("第一段\n\n第二段")
    check("沒選字時不出現", not e.shown(".bar"))
    e.key("Shift+Home")
    check("選字後出現", lambda: e.shown(".bar"))
    bar, line = e.q(".bar").bounding_box(), e.q("p").last.bounding_box()
    check("在字的上方，不蓋住選到的字", bar["y"] + bar["height"] <= line["y"] + 2, (bar, line))
    e.q("[data-do=b]").click()
    check(
        "加粗，選取還在",
        e.md == "第一段\n\n**第二段**"
        and e.q("[data-do=b]").get_attribute("aria-pressed") == "true",
        e.md,
    )
    e.key("Tab", "ArrowRight", "Enter")
    check("鍵盤進工具列也能用", e.md == "第一段\n\n**~~第二段~~**", e.md)
    e.key("Escape")
    check(
        "Esc 收掉並回到編輯區",
        lambda: (
            not e.shown(".bar")
            and e.host.evaluate("h => h.shadowRoot.activeElement.className") == "ed"
        ),
    )
    e.key("Control+a")
    check("再選一次又出現", lambda: e.shown(".bar"))
    e.q(".kind").click()
    e.q(".menu [data-t=ul]").click()
    check("兩段一起改成清單", e.md == "- 第一段\n- **~~第二段~~**", e.md)


def test_slash_menu(pad):
    e = pad()
    e.start()
    e.type("寫 and/or")
    check("字中間的斜線不算", not e.shown(".menu"))
    e.type(" /")
    check("打斜線打開", lambda: e.shown(".menu"))
    e.type("引")
    check("可以篩選", lambda: e.q(".menu>*").count() == 1)
    e.key("Enter")
    e.type("一句話")
    check("插入在下面，斜線那幾個字拿掉", e.md == "寫 and/or \n\n> 一句話", repr(e.md))
    e.key("Enter", "Enter")
    e.type("/")
    e.key("Escape")
    e.type("路徑")
    check("Esc 之後不再打開，字留著", not e.shown(".menu") and e.md.endswith("/路徑"), e.md)
    e.key("Enter")
    e.q("[data-do=add]").click()
    check("按鈕也能打開", lambda: e.shown(".menu"))
    e.key("ArrowDown", "Enter")
    e.type("小")
    check("方向鍵選用", e.md.endswith("### 小"), e.md)


def test_composition_triggers_nothing(pad):
    e = pad()
    e.start()
    e.ime("ㄋ", "ㄋㄧˇ", commit="")
    check("組字中不寫進內容", e.md == "", e.md)
    cdp = e.page.context.new_cdp_session(e.page)
    for code in ("Enter", "Space", "Tab"):
        cdp.send(
            "Input.dispatchKeyEvent",
            {"type": "rawKeyDown", "key": "Process", "code": code, "windowsVirtualKeyCode": 229},
        )
    check("選字的按鍵不換行、不縮排", e.q(".ed>*").count() == 1)
    cdp.send("Input.insertText", {"text": "你"})
    check("選好才寫進去", lambda: e.md == "你", e.md)
    e.key("Enter")
    e.type("/")
    e.ime("ㄅ", "ㄅㄧㄠ", commit="編")
    check("斜線選單用中文篩選", lambda: e.q(".menu>*").count() == 1)
    e.key("Enter")
    e.key("Control+b")
    e.ime("ㄧ", commit="一")
    e.key("Control+b")
    e.ime("ㄦ", commit="二")
    check("先按粗體再組字", lambda: e.md == "你\n\n1. **一**二", lambda: e.md)
    e.key("Control+a")
    e.ime("ㄙ", commit="三")
    check("選了好幾段再組字，接成一段", lambda: e.md.endswith("三") and "\n" not in e.md, e.md)


def test_paste_keeps_only_known_formats(pad):
    e = pad()
    e.start()
    e.paste(
        """<meta charset=utf-8><b style="font-weight:normal"><h1 style="color:red">標題</h1><p class="x" onclick="window.bad=1"><span style="font-weight:700;color:#f00;font-size:40px">粗</span> 字
        <a href="javascript:window.bad=1">壞</a><a href="https://example.com">好</a></p><ul><li><p>一</p><ul><li>二</li></ul></li></ul></b>
        <script>window.bad=1</script><img src="https://example.invalid/x" width=1 height=1 onerror="window.bad=1"><img src="file:///c:/a.png"><iframe src="https://example.com"></iframe>
        <svg onload="window.bad=1"></svg><table><tr><td>A</td><td>B</td></tr></table>"""
    )
    want = '<h2>標題</h2><p><strong>粗</strong> 字 壞<a href="https://example.com">好</a></p><ul><li>一<ul><li>二</li></ul></li></ul>'
    check("留下格式，拿掉樣式與程式碼", e.html.startswith(want), e.html)
    check("表格變成文字", "<p>A | B</p>" in e.html, e.html)
    check("說明有圖讀不到", "1 張圖讀不到" in e.q(".say").inner_text(), e.q(".say").inner_text())
    raw = e.pad.inner_html()
    check(
        "畫面上也沒有",
        not any(
            x in raw for x in ("<script", "onclick", "onerror", "javascript:", "<svg", "color:")
        ),
        raw,
    )
    check("沒有執行", e.page.evaluate("window.bad") is None)


def test_paste_from_word(pad):
    e = pad()
    e.start()
    e.paste(
        "<p class=MsoListParagraph style='mso-list:l0 level1 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>1.<span>   </span></span><![endif]>第一</p>"
        "<p class=MsoListParagraph style='mso-list:l0 level2 lfo1'><span style='mso-list:Ignore'>·</span>子項</p><p class=MsoNormal>內<span lang=EN-US>text</span>文<o:p></o:p></p>"
    )
    check("Word 的清單", e.md == "1. 第一\n    - 子項\n\n內text文", e.md)


def test_paste_text(pad):
    e = pad()
    e.start("前")
    e.paste(text="## 標\n\n- a\n- b")
    check("Markdown 直接排好", e.md == "前\n\n## 標\n\n- a\n- b", e.md)
    e.key("Control+z")
    check("復原一次換回原本的字", e.md.startswith("前## 標"), e.md)
    e.key("Control+z")
    check("再一次就沒貼", e.md == "前", e.md)
    e.key("Control+a")
    e.paste(text="https://example.com/a")
    check("選了字再貼網址，變成連結", e.md == "[前](https://example.com/a)", e.md)
    e.start("## 標\n\n**粗**字\n\n- [x] 完")
    was = e.md
    e.key("Control+a", "Control+x")
    check("剪下", e.md == "")
    e.key("Control+v")
    check("貼回來一樣", lambda: e.md == was, lambda: e.md)


def test_link(pad):
    e = pad()
    e.start("看豆單")
    e.key("Shift+ArrowLeft", "Shift+ArrowLeft", "Control+k")
    check("跳到網址欄", lambda: e.q(".ln input").evaluate("i => i.matches(':focus')"))
    e.type("foo")
    e.key("Enter")
    check("不完整時說明", "不完整" in e.q(".ln small").inner_text())
    e.key("Control+a")
    e.type("example.com/x")
    e.key("Enter")
    check("補上 https", e.md == "看[豆單](https://example.com/x)", e.md)
    e.key("End")
    e.type("來")
    check("接著打的字不算連結", e.md == "看[豆單](https://example.com/x)來", e.md)
    e.q(".ed a").click()
    check("點連結看得到網址", lambda: e.q(".ln input").input_value() == "https://example.com/x")
    e.q("[data-do=unlink]").click()
    check("拿掉連結", e.md == "看豆單來", e.md)


def test_image_upload(pad):
    e = pad()
    e.host.evaluate(
        "h => { let n = 0; h.upload = async f => { window.sent = f.name; await new Promise(r => setTimeout(r, 250)); if (!n++) throw new Error('連線中斷'); return 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; }; }"
    )
    e.start("前")
    e.key("Enter")
    e.type("/圖")
    e.key("Enter")
    check("打開選圖", lambda: e.shown(".pic"))
    with e.page.expect_file_chooser() as f:
        e.q("[data-do=file]").click()
    f.value.set_files([png()])
    check("上傳中看得到", lambda: "正在上傳" in e.q("figure").inner_text())
    check(
        "還沒好不能送出",
        "還在上傳" in e.host.evaluate("h => h.validationMessage") and "figure" not in e.html,
    )
    check("失敗時說明", lambda: "連線中斷" in e.q("figure").inner_text())
    e.q("[data-again]").click()
    check("再試一次就好", lambda: "data:image/gif" in e.html, lambda: e.html)
    check("可以送出", e.host.evaluate("h => h.checkValidity()"))
    e.q("figure").click()
    e.q(".im input").fill("倉庫門口")
    e.q('[data-w="40"]').click()
    check("說明與寬度", 'alt="倉庫門口" style="width:40%"' in e.html, e.html)
    e.key("Escape", "Backspace")
    check("選起來刪掉", "figure" not in e.html, e.html)
    e.key("Control+z")
    check("救得回來", "倉庫門口" in e.html, e.html)


def test_image_without_uploader(pad):
    e = pad()
    e.start("前")
    e.q("[type=file]").set_input_files([png(2400, 1200)])
    check("存在內容裡", lambda: "data:image/" in e.html)
    wide = e.q("figure img").evaluate(
        "async i => { await i.decode(); return [i.naturalWidth, i.src.slice(0, 5)]; }"
    )
    check("看得到圖", wide[1] == "data:" and wide[0] <= 2400, wide)
    e.start("前\n\n![](data:image/gif;base64,R0lGODlhAQABAAAAACw=)\n\n後")
    e.key("ArrowUp")
    check("方向鍵停在圖上", "on" in (e.q("figure").get_attribute("class") or ""))
    e.key("ArrowUp")
    e.type("！")
    check("再往上到前一段", e.md.startswith("前！"), e.md)


def test_deleting_across_blocks(pad):
    e = pad()
    e.start("## 甲乙\n\n- 丙\n\n---\n\n丁戊")
    e.key("ArrowLeft", *["Shift+ArrowUp"] * 4, "Shift+Home", "Shift+ArrowRight", "Delete")
    check("頭尾接起來", e.md == "## 甲戊", e.md)
    e.key("Control+z")
    e.key("Control+End", "Home", "Backspace")
    check("退格先選到分隔線", "on" in (e.q(".hr").get_attribute("class") or ""))
    e.key("Backspace")
    check("再按就刪掉", e.md == "## 甲乙\n\n- 丙\n\n丁戊", e.md)
    e.key("Control+a", "Delete")
    check("全刪變回一般段落", e.md == "" and e.q(".ed>p").count() == 1)


def test_moving_blocks(pad):
    e = pad()
    e.start("甲\n\n乙\n\n丙")
    e.key("Alt+ArrowUp", "Alt+ArrowUp")
    check("往上移兩段", e.md == "丙\n\n甲\n\n乙", e.md)
    e.type("！")
    check("游標跟著走", e.md.startswith("丙！"), e.md)


def test_todo_by_mouse(pad):
    e = pad()
    e.start("- [ ] 買豆子")
    at = e.q(".todo").bounding_box()
    e.page.mouse.click(at["x"] + 8, at["y"] + 12)
    check("點方框打勾", e.md == "- [x] 買豆子", e.md)


def test_readonly_and_disabled(pad):
    e = pad('name="x" readonly value="&lt;p&gt;甲乙&lt;/p&gt;"')
    e.pad.click()
    e.type("丙")
    e.key("Backspace", "Control+b")
    e.paste(text="丁")
    check("唯讀改不了", e.html == "<p>甲乙</p>", e.html)
    check(
        "讀得出是唯讀",
        e.pad.get_attribute("aria-readonly") == "true"
        and e.pad.get_attribute("contenteditable") == "false",
    )
    check(
        "照樣送出",
        e.page.evaluate("new FormData(document.forms[0]).get('x')") == "<p>甲乙</p>",
    )
    e.host.evaluate("h => h.removeAttribute('readonly')")
    e.pad.click()
    e.key("End")
    e.type("丙")
    check("解除後可以改", e.html == "<p>甲乙丙</p>", e.html)
    e.host.evaluate("h => h.setAttribute('disabled', '')")
    check(
        "停用時碰不到",
        e.host.evaluate("h => h.shadowRoot.querySelector('.ed').closest('[inert]') !== null"),
    )


def test_limit_and_format(pad):
    e = pad('name="x" max="3" format="markdown"')
    e.start()
    e.type("# 一二三四")
    check("超過時擋下送出", "超過 1 個字" in e.host.evaluate("h => h.validationMessage"))
    check("送出 Markdown", e.host.evaluate("h => h.value") == "## 一二三四")
    e.key("Backspace")
    check("刪到上限內就好", e.host.evaluate("h => h.checkValidity()"))


def test_narrow_screen(pad):
    e = pad(viewport={"width": 320, "height": 640}, has_touch=True, is_mobile=True)
    e.start("選**這幾個字**看看，後面還有一段比較長的說明文字")
    e.q(".ed strong").evaluate(
        "s => getSelection().setBaseAndExtent(s.firstChild, 0, s.firstChild, 4)"
    )
    check("出現工具列", lambda: e.shown(".bar"))
    bar, word = e.q(".bar").bounding_box(), e.q(".ed strong").bounding_box()
    check("在螢幕裡", bar["x"] >= 0 and bar["x"] + bar["width"] <= 320, bar)
    check(
        "手機放在下面，不跟系統的選單打架", bar["y"] >= word["y"] + word["height"] - 2, (bar, word)
    )
    small = e.q(".bar button:visible, .f button").evaluate_all(
        "L => L.map(b => b.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).length"
    )
    check("按鈕都夠大", small == 0, small)
    check("頁面沒有撐寬", e.page.evaluate("document.documentElement.scrollWidth") == 320)


BITS = ["字", "甲乙", "a", "b_c", " ", "*", "**", "_x_", "`", "[", "](", ")", "# ", "- ", "1. ", "> ", "<b>", "&amp;", "~~", "\\", "!", "|", "，", "「", "---", "+ ", "[ ] ", "```"]  # fmt: skip


def test_symbols_survive_markdown(pad):
    """內容裡有 Markdown 的符號時，轉出去再讀回來還是同樣的字與格式。"""
    r = random.Random(7)

    def words():
        s = " ".join("".join(r.choice(BITS) for _ in range(r.randint(1, 5))).split()) or "字"
        s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        return r.choice(["{}", "{}", "<strong>{}</strong>", "<s>{}</s>", "<code>{}</code>", '<a href="https://example.com/a(1)">{}</a>']).format(s)  # fmt: skip

    def line():
        return "".join(words() for _ in range(r.randint(1, 3)))

    kinds = [
        "<p>{}</p>",
        "<h2>{}</h2>",
        "<ul><li>{}</li></ul>",
        "<ol><li>{}</li></ol>",
        "<blockquote><p>{}</p></blockquote>",
    ]
    docs = ["".join(r.choice(kinds).format(line()) for _ in range(4)) for _ in range(300)]
    e = pad()
    bad = e.host.evaluate(
        "(h, docs) => { const flat = s => s.replace(/<\\/?(strong|s)>/g, ''); return docs.map(d => { h.html = d; const a = h.html, m = h.markdown; h.markdown = m; return flat(a) === flat(h.html) ? null : [a, m, h.html]; }).filter(Boolean).slice(0, 2); }",
        docs,
    )
    check("一字不差", not bad, bad)


def test_other_components_read_the_markdown(open_page, site):
    page = open_page()
    page.goto(f"{site}/?only=message")
    page.wait_for_selector("curio-message")
    got = page.evaluate(
        "Curio.md('- [x] 完\\n- [ ] 沒\\n\\n\\\\*星\\\\* \\\\# `a\\\\b`').map(b => b[1]).join('')"
    )
    check(
        "待辦與反斜線",
        "☑ 完" in got and "☐ 沒" in got and "<p>*星* # <code>a\\b</code></p>" in got,
        got,
    )
