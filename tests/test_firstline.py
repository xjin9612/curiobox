"""標題有兩行或下面還有說明時，旁邊的勾選框、開關、標籤、數值對齊第一行。"""

import pytest
from conftest import files_of
from support import check

LONG = "寄電子報與活動通知到我的信箱也包含合作夥伴提供的優惠與問卷邀請"
# 元件 → 一列、標題、要對齊的東西
ROWS = {
    "agents": (".t", "b", ".s,time"),
    "alerts": (".hd", "b", ".lv,.tm"),
    "check": ("li label", "span", "svg"),
    "choice": (".it", ".n", ".bx"),
    "ledger": (".e", ".c b", "time,.d i,.un"),
    "model": (".r", "b", "i"),
    "palette": (".ls>div", "b", ".was,.to"),
    "plan": (".s", "textarea", ".n,.x"),
    "podium": ("ol button", "b", "i,.num"),
    "radio": ("label", "label", "input"),
    "ranklist": ("li button", "b", ".rk,.dt,.vl"),
    "recap": (".fail li", ".ti", "svg.i,.r .b"),
    "settings": ("li", "b", ".sw,select,input"),
    "switch": (".o", ".n", "i"),
    "callout": (".box", ".hd", ".x"),
}
TAG = {
    "check": f"<curio-check items='{LONG},短的'></curio-check>",
    "choice": f"<curio-choice options='{LONG},短的'></curio-choice>",
    "radio": f"<curio-radio options='{LONG},短的'></curio-radio>",
    "switch": f"<curio-switch label='{LONG}'></curio-switch>",
    "model": "<curio-model inline></curio-model>",
    "callout": "<curio-callout dismissible></curio-callout>",
}
# 每個控制項的中心，離標題第一行的中心多遠；窄的時候換到標題下面的不算
OFF = """([name, row, title, beside]) => {
  const root = document.querySelector(`curio-${name}`).shadowRoot, out = [];
  for (const r of root.querySelectorAll(row)) {
    const t = r.matches(title) ? r : r.querySelector(title); if (!t?.checkVisibility()) continue;
    let top, bottom; if (t.localName === 'input') ({ top, bottom } = t.getBoundingClientRect()); else if (t.localName === 'textarea') { const c = getComputedStyle(t); top = t.getBoundingClientRect().top + parseFloat(c.borderTopWidth) + parseFloat(c.paddingTop); bottom = top + parseFloat(c.lineHeight); } else { const range = document.createRange(); range.selectNodeContents(t); const L = [...range.getClientRects()].filter(b => b.width > 4 && b.height > 8); if (r === t) L.shift(); ({ top, bottom } = L[0]); }
    for (const c of r.querySelectorAll(beside)) { if (!c.checkVisibility() || !c.offsetWidth && !c.getBoundingClientRect().width) continue; let b = c.getBoundingClientRect(); if (c.localName === 'time') { const range = document.createRange(); range.selectNodeContents(c); b = range.getBoundingClientRect(); } if (b.top > bottom && b.left < t.getBoundingClientRect().right) continue; out.push([c.className.baseVal ?? (c.className || c.localName), Math.round((b.top + b.bottom - top - bottom) / 2 * 10) / 10]); }
  }
  return out;
}"""


@pytest.fixture
def show(open_page, site):
    def open_(tag, *files, width=420, css=""):
        page = open_page(viewport={"width": width + 40, "height": 1200})
        names = ("effects/core.js", "components/ui.js", *files)
        body = f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><style>body{{margin:20px}}{css}</style>{tag}"
        body += "".join(f"<script src={f}></script>" for f in names)
        page.route("**/_a.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_a.html")
        page.wait_for_timeout(500)
        return page

    return open_


@pytest.mark.parametrize("width", [320, 420])
@pytest.mark.parametrize("name", ROWS)
def test_controls_line_up_with_the_first_line(show, name, width):
    page = show(TAG.get(name, f"<curio-{name}></curio-{name}>"), *files_of(name), width=width)
    found = page.evaluate(OFF, [name, *ROWS[name]])
    check("量得到", found, found)
    check("對齊第一行", all(abs(d) <= 3 for _, d in found), found)


@pytest.mark.parametrize(
    "look",
    [
        "nightglass",
        "porcelain",
        "swiss",
        "liquidglass",
        "titanium",
        "washi",
        "industrial",
        "darkroom",
        "celestial",
        "concrete",
    ],
)
def test_every_choice_look_too(show, look):
    tag = f"<curio-choice look={look} options='{LONG},短的'></curio-choice>"
    page = show(tag, "components/choice.js", f"looks/choice/{look}.js", width=300)
    found = page.evaluate(OFF, ["choice", *ROWS["choice"]])
    check("對齊第一行", found and all(abs(d) <= 3 for _, d in found), found)
