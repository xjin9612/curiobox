"""邊寫邊出字與打字：已經出現的字不會換到別行。"""

import pytest
from conftest import ROOT, files_of
from support import check

MIXED = "把 `timeout` 從 5 秒調到 15 秒之後，記得重新載入 nginx config，再用 curl 打一次 health check endpoint 確認回傳 200 OK。如果 staging 環境的 connection pool 還是滿的，先看 slow query log，通常是 orders 這張 table 少了 index，跟 timeout 本身沒有關係。\n\n> 正式環境 production deploy 之前，先請 reviewer 看過 migration script，確認 rollback plan 寫得出來再動手。\n\n- 觀察 dashboard 上的 p95 latency 至少 24 hours，沒有再出現 504 Gateway Timeout 才算完成\n\n### 最後 double check 一次 environment variables 跟 secrets 有沒有同步到 production cluster"

# 每個字在第幾行：記下離容器上緣多遠，之後再看同一個字有沒有移動。
# 還沒打完的最後一個單字放不下會整個換行，中文字後面接標點時也會一起換行，所以每次的最後一個字不算。
WATCH = r"""([host, box]) => {
  const node = document.querySelector(host).shadowRoot.querySelector(box); let was = [], text = ''; const bad = window.bad = [];
  window.look = () => {
    const top = node.getBoundingClientRect().top - node.scrollTop, r = document.createRange(), walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), now = []; let all = '';
    for (let n = walk.nextNode(); n; n = walk.nextNode()) for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); now.push(b.width ? Math.round(b.top + b.height / 2 - top) : null); all += n.data[i]; }
    const settled = text.replace(/(?:[\w.,:/%'"-]+|\S)\s*$/u, '').length;
    for (let i = 0; i < settled; i++) if (all[i] === text[i] && was[i] !== null && now[i] !== null && Math.abs(now[i] - was[i]) > 6) { bad.push(`「${all.slice(Math.max(0, i - 6), i + 6)}」${was[i]} → ${now[i]}`); break; }
    was = now; text = all; return all.length;
  };
}"""


@pytest.fixture
def show(open_page, site):
    def open_(name, attrs="", width=700, css=""):
        page = open_page(viewport={"width": width + 32, "height": 900})
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{{margin:16px}}{css}</style><curio-{name} {attrs}></curio-{name}>"
        body += "".join(
            f"<script src={f}></script>"
            for f in ("effects/core.js", "components/ui.js", *files_of(name))
        )
        page.route("**/_t.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_t.html")
        page.wait_for_timeout(200)
        return page

    return open_


@pytest.mark.parametrize("width", [320, 420, 700])
@pytest.mark.parametrize("step", [1, 3])
def test_stream_never_moves_a_word_already_read(show, width, step):
    page = show("stream", 'text=""', width)
    page.evaluate(WATCH, ["curio-stream", ".md"])
    page.evaluate(
        "([text, n]) => { const e = document.querySelector('curio-stream'); for (let i = 0; i < text.length; i += n) { e.push(text.slice(i, i + n)); look(); } e.end(); look(); }",
        [MIXED, step],
    )
    check("有寫進去", page.evaluate("look()") > 300)
    check("已出現的字不換行", not page.evaluate("bad"), page.evaluate("bad"))


@pytest.mark.parametrize("width", [320, 420, 700])
def test_message_never_moves_a_word_already_read(show, width):
    page = show("message", "", width)
    page.evaluate(
        "text => { const e = document.querySelector('curio-message'); e.task = async (s, push) => { for (let i = 0; i < text.length; i += 3) { push(text.slice(i, i + 3)); window.look?.(); } window.done = true; }; }",
        MIXED,
    )
    page.evaluate(WATCH, ["curio-message", ".md"])
    page.locator("curio-message .re").click()
    check("寫完", lambda: page.evaluate("window.done && look() > 300"))
    check("已出現的字不換行", not page.evaluate("bad"), page.evaluate("bad"))


@pytest.mark.parametrize("width", [320, 700])
def test_editor_never_moves_a_word_already_typed(show, width):
    page = show("editor", "", width)
    e = page.locator("curio-editor")
    for block in ("", "## ", "> ", "- "):
        e.evaluate("(e, m) => { e.markdown = m; }", "")
        e.locator(".ed").click()
        page.keyboard.type(block)
        page.evaluate(WATCH, ["curio-editor", ".ed"])
        for c in MIXED.split("\n")[0][:110]:
            page.keyboard.type(c)
            page.evaluate("look()")
        bad = page.evaluate("bad")
        check(f"「{block}」已打的字不換行", not bad, bad)


AREAS = [
    p.stem
    for p in sorted((ROOT / "components").glob("*.js"))
    if "<textarea" in p.read_text(encoding="utf-8")
]


def test_every_text_box_ignores_the_page(show):
    """頁面替整頁設了 pretty 或 balance，打字的欄位也不跟著回頭換行。"""
    page = show("prompt", css="body{text-wrap-style:pretty}")
    wrong = page.evaluate(
        """async names => { const out = []; for (const n of names) { await new Promise(r => { const s = document.createElement('script'); s.src = `components/${n}.js`; s.onload = s.onerror = r; document.head.append(s); });
          const h = document.createElement('div'); h.style.textWrapStyle = 'balance'; const e = document.createElement(`curio-${n}`); h.append(e); document.body.append(h); if (!e.root) { out.push(n + ' 沒載到'); continue; }
          const t = document.createElement('textarea'); e.root.append(t); if (getComputedStyle(t).textWrapStyle !== 'stable') out.push(n); h.remove(); } return out; }""",
        [n for n in AREAS if n not in ("ui", "prompt")],
    )
    check("都是 stable", not wrong, wrong)
