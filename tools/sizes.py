"""量每個元件在一欄（300、350、400、460）與兩欄（668）寬時有多高，寫進 wall-sizes.js：uv run python tools/sizes.py"""

import functools
import http.server
import json
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
BATCH = 20
# 內容會自己長出來的元件要等它長完，所以量幾次取最大
MEASURE = """async part => {
  const load = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = r; document.head.append(s); });
  const by = id => CATALOG.find(c => c.id === id);
  for (const [id, dir] of part) await load(`${dir}/${id}.js`);
  for (const [id] of part) for (const n of by(id).with || []) await load(`components/${n}.js`);
  for (const [id] of part) if (by(id).demo) await load(`components/${by(id).demo.split(' ')[0]}.js`);
  const put = (id, dir, width) => { const [tag, ...on] = (by(id).demo || id).split(' '), w = document.createElement('div'), e = document.createElement('curio-' + tag); on.forEach(k => e.toggleAttribute(k, true)); w.style.width = width + 'px'; for (const [k, , type, v] of by(id).params) type === 'bool' ? e.toggleAttribute(k, v) : e.setAttribute(k, v); if (dir === 'components') e.setAttribute('plain', ''); w.append(e); document.body.append(w); return e; };
  const rows = part.map(([id, dir]) => [id, put(id, dir, 300), put(id, dir, 668), put(id, dir, 350), put(id, dir, 400), put(id, dir, 460)]), out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(900);
  // 先記下元件自己想要的寬度，再像牆上那樣撐滿
  for (const [id, ...E] of rows) { out[id] = [0, Math.round(E[1].getBoundingClientRect().width), 0, 0, 0, 0]; for (const e of E) e.style.maxWidth = '100%'; }
  for (const ms of [600, 2300, 2300]) { await wait(ms); for (const [id, ...E] of rows) E.forEach((e, i) => { const k = [0, 2, 3, 4, 5][i]; out[id][k] = Math.max(out[id][k], Math.round(e.getBoundingClientRect().height)); }); }
  document.body.replaceChildren(); return out;
}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))
)
threading.Thread(target=server.serve_forever, daemon=True).start()
page = (
    '<!doctype html><meta charset="utf-8"><style>:root{--curio-scheme:light;color-scheme:light}</style>'
    + "".join(
        f'<script src="{f}"></script>'
        for f in ("catalog.js", "effects/core.js", "components/ui.js")
    )
    + "<body>"
)
sizes = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    g = b.new_page(viewport={"width": 900, "height": 900})
    g.route("**/_sizes.html", lambda r: r.fulfill(body=page, content_type="text/html"))
    g.goto(f"http://127.0.0.1:{server.server_port}/_sizes.html")
    parts = g.evaluate("CATALOG.map(c => [c.id, c.dir || 'effects'])")
    for i in range(0, len(parts), BATCH):
        sizes |= g.evaluate(MEASURE, parts[i : i + BATCH])
    b.close()
server.shutdown()
rows = ",\n".join(f"  {k}: {json.dumps(v)}" for k, v in sizes.items())
(ROOT / "wall-sizes.js").write_text(
    f"// 由 tools/sizes.py 產生：寬 300 時的高、自己想要的寬度、寬 668 時的高、寬 350 時的高、寬 400 時的高、寬 460 時的高\nwindow.WALL_SIZES = {{\n{rows}\n}};\n",
    encoding="utf-8",
)
print(f"{len(sizes)} 個元件 → wall-sizes.js")
