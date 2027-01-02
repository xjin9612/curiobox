"""換資料會整個重畫：舊的監聽要收掉，還沒做完的舊動作不能寫進新的內容。"""

import subprocess
import sys

import pytest
from conftest import ROOT, files_of
from support import check
from test_data import blank as blank
from test_rule_check import PARTS, groups

# 記下還掛在視窗、文件、元件外層與 shadow root 上的監聽；這幾個在重畫後都還在
COUNT = """(() => {
  const live = new Map(), key = (t, f, o) => `${t}|${!!(typeof o === 'object' ? o?.capture : o)}`, kept = x => x === window || x === document || x instanceof ShadowRoot || (x instanceof Element && x.localName.startsWith('curio-'));
  const P = EventTarget.prototype, add = P.addEventListener, cut = P.removeEventListener;
  const drop = (x, t, f, o) => { const L = live.get(x), i = L ? L.findIndex(r => r.k === key(t, f, o) && r.f === f) : -1; if (i >= 0) L.splice(i, 1); };
  P.addEventListener = function (t, f, o) { const x = this ?? window; if (f && kept(x) && !o?.once && !o?.signal?.aborted) { const L = live.get(x) || live.set(x, []).get(x); if (!L.some(r => r.k === key(t, f, o) && r.f === f)) { L.push({ k: key(t, f, o), f }); if (o?.signal) add.call(o.signal, 'abort', () => drop(x, t, f, o)); } } return add.call(x, t, f, o); };
  P.removeEventListener = function (t, f, o) { const x = this ?? window; drop(x, t, f, o); return cut.call(x, t, f, o); };
  window.tally = host => [window, document, host, host.shadowRoot].map(x => (live.get(x) || []).map(r => r.k).sort());
})()"""


@pytest.mark.parametrize("rows", groups(PARTS, 40))
def test_redraw_leaves_no_listeners(open_page, site, rows):
    page = open_page(viewport={"width": 900, "height": 900})
    files = dict.fromkeys(f for name, *_ in rows for f in files_of(name))
    body = "<!doctype html><meta charset=utf-8><body><script>" + COUNT + "</script>"
    body += "".join(
        f"<script src={f}></script>" for f in ("effects/core.js", "components/ui.js", *files)
    )
    page.route("**/_redraw.html", lambda r: r.fulfill(body=body, content_type="text/html"))
    page.goto(f"{site}/_redraw.html")
    more = page.evaluate(
        """async names => { const out = [], wait = () => new Promise(r => setTimeout(r, 30));
          for (const n of names) { const e = document.createElement('curio-' + n); document.body.append(e); await wait(); if (!e.redraw) { e.remove(); continue; }
            const was = tally(e); e.redraw(); await wait(); e.redraw(); await wait(); const now = tally(e);
            now.forEach((L, i) => { if (L.length > was[i].length) out.push(`${n} 的 ${['window', 'document', '外層', 'shadow root'][i]}：${was[i].length} → ${L.length}（${L.filter(k => L.filter(x => x === k).length > was[i].filter(x => x === k).length).filter((k, i, A) => A.indexOf(k) === i)}）`); });
            e.remove(); await wait(); }
          return out; }""",
        [name for name, *_ in rows],
    )
    check("重畫後沒有多出監聽", not more, more)


def test_review_ignores_an_old_edit(blank):
    page, errors = blank("review", "<curio-review></curio-review>")
    page.evaluate(
        """() => { const e = document.querySelector('curio-review'); window.log = []; e.addEventListener('change', v => log.push(v.detail));
          e.items = [['甲組', [['欄位', '舊的']]]]; e.edit = () => new Promise(r => { window.done = r; }); }"""
    )
    page.wait_for_timeout(50)
    page.click("curio-review .c")
    page.evaluate("document.querySelector('curio-review').items = [['乙組', [['欄位', '新的']]]]")
    page.wait_for_timeout(50)
    page.evaluate("done('不該出現')")
    page.wait_for_timeout(80)
    text = page.inner_text("curio-review dl")
    check("新的內容沒被舊的結果蓋掉", "新的" in text and "不該出現" not in text, text)
    check("也沒有發事件", page.evaluate("log") == [] and not errors, page.evaluate("log"))


def test_plan_stops_when_the_steps_change(blank):
    page, errors = blank("plan", "<curio-plan></curio-plan>")
    page.evaluate(
        """() => { const e = document.querySelector('curio-plan'); window.log = []; for (const k of ['step', 'finish']) e.addEventListener(k, v => log.push([k, v.detail.id, v.detail.state]));
          e.items = [{ id: 'a', name: '第一步' }, { id: 'b', name: '第二步' }]; e.run = () => new Promise(r => { window.done = r; }); }"""
    )
    page.wait_for_timeout(50)
    page.click("curio-plan .go")
    check("開始了", lambda: page.evaluate("log.length") == 1, page.evaluate("log"))
    page.evaluate("document.querySelector('curio-plan').items = [{ id: 'x', name: '換掉的' }]")
    page.wait_for_timeout(50)
    page.evaluate("done(1)")
    page.wait_for_timeout(80)
    check("舊的流程到此為止", page.evaluate("log.length") == 1 and not errors, page.evaluate("log"))


def test_skill_copy_stays_inside(tmp_path):
    skill, out, away = tmp_path / "skill", tmp_path / "out", tmp_path / "away"
    subprocess.run(["node", ROOT / "tools/build-skill.mjs", skill], check=True, capture_output=True)
    out.mkdir()
    away.mkdir()
    (out / "components").symlink_to(away)
    done = subprocess.run(
        [sys.executable, skill / "scripts/curiobox.py", "copy", "calendar", "--to", out],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    check("不會寫到資料夾外", done.returncode != 0 and not list(away.iterdir()), done.stderr)
