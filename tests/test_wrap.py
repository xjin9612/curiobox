"""數字、時間、按鈕上的字這類短文字不能折成兩行；字比較寬的電腦上也一樣。"""

import pytest
from support import check
from test_jump import lay as lay
from test_rule_check import PARTS, groups

# 本來就會換行的：直排的字、一字一行的標籤
OK = {
    "curve",
    "marquee",
    "flip",
    "decode",
    "inktitle",
    "letterpress",
    "watermark",
    "stamp",
    "story",
    # 欄寬由一天分幾欄決定，名稱折行才看得到全名
    "agenda",
}

# 內容短、又放在強調或按鈕裡的文字，畫出來超過一行就算；操作過幾次再量一次
WRAP = """async () => {
  const out = new Set(), wait = ms => new Promise(r => setTimeout(r, ms));
  const look = () => { for (const s of document.querySelectorAll('.spot')) { const host = s.firstElementChild; if (!host?.root) continue; for (const e of host.root.querySelectorAll('b,strong,time,output,button,[role=tab],[role=radio],.num,.pc,dd')) {
    const t = e.textContent.trim().replace(/\\s+/g, ' '); if (!t || [...t].length > 8 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.offsetWidth < 4) continue;
    if (e.querySelector('br,small,p,div,ul,span[class],svg + span') || getComputedStyle(e).writingMode !== 'horizontal-tb') continue;
    if ([...t].length > 5 && !/\\d/.test(t) && !e.matches('button,[role=tab],[role=radio]')) continue; const n = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); if (n.length !== 1) continue; const r = document.createRange(); r.selectNodeContents(n[0]); const tops = new Set([...r.getClientRects()].filter(b => b.width > 1).map(b => Math.round(b.top)));
    if (tops.size > 1) out.add(`${s.dataset.who}：「${t}」折成 ${tops.size} 行`);
  } } };
  await wait(900); look();
  for (let i = 0; i < 3; i++) { for (const s of document.querySelectorAll('.spot')) { const h = s.firstElementChild, b = [...(h?.root?.querySelectorAll('button') || [])].filter(x => !x.disabled && !x.closest('[popover],dialog') && x.checkVisibility())[i]; b?.click(); h?.root?.querySelectorAll('dialog[open]').forEach(d => d.close()); } await wait(500); look(); }
  return [...out];
}"""


@pytest.mark.parametrize("space", ["", ".045em"], ids=["一般", "字比較寬"])
@pytest.mark.parametrize("width", [300, 380])
@pytest.mark.parametrize("rows", groups([r for r in PARTS if r[0] not in OK], 24))
def test_short_text_stays_on_one_line(lay, rows, width, space):
    page = lay(rows, width)
    if space:
        page.add_style_tag(content=f".spot > * {{ letter-spacing: {space} }}")
    found = page.evaluate(WRAP)
    check("短文字沒有折行", not found, "\n" + "\n".join(found))
