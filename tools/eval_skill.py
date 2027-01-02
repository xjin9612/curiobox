"""量 skill 有沒有用：同一批題目，有 skill 和沒有 skill 各做一次，比較檢查結果、用了幾個現成元件與用量，截圖並排。

uv run python tools/eval_skill.py                       全部 8 題，會開 16 次 claude，用量不小
uv run python tools/eval_skill.py --only 訂單後台 咖啡新品   只跑這幾題
uv run python tools/eval_skill.py --mode with --against dist/eval/上一次   改完 skill 後只重跑「有 skill」，跟上一次比
結果在 dist/eval/<時間>/：index.html 並排截圖，results.json 是數字
"""

import argparse
import html
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
TASKS = {
    "訂單後台": "一間賣手沖器材的小店，做一頁訂單後台。店員每天早上打開，要先看到今天該出貨的訂單，可以篩選、改狀態、看單筆細節。",
    "客服工單": "做一頁客服工單工作台。左邊是還沒回的工單，右邊看內容和回覆；快超過回覆時限的要看得出來。",
    "活動報名表": "社區健行活動的報名表。要填姓名、手機、緊急聯絡人、想走的路線、會不會自己帶便當，送出後告訴他報名成功。",
    "通知設定": "一個記帳 App 的通知設定頁。每一種通知可以選電子郵件、手機推播或不通知，還有勿擾時段。",
    "咖啡新品": "咖啡店春天新品的宣傳頁。主角是一支柚子口味的冷萃，要讓人想在這週末去店裡喝。",
    "筆記App介紹": "一個離線也能用的筆記 App 的產品介紹頁。說清楚三件事：離線可用、搜尋快、資料存在自己的裝置。",
    "AI客服對話": "商店網站上的 AI 客服對話頁。客人會問訂單到哪了、怎麼退貨；AI 查資料時要看得出它在做什麼。",
    "AI助理進度": "一頁讓老闆看 AI 助理今天做了哪些事。有些事等他點頭才能做，有些已經做完，有一件失敗了。",
}
ASK = "{task}\n\n做成單一個 HTML 檔案 index.html，放在目前的資料夾，直接用瀏覽器打開就能用。內容用合理的虛構資料。手機寬度也要能用。做完就結束，不用問問題。"
SHOT = {"電腦": (1280, 900), "手機": (390, 844)}


def build():
    out = ROOT / "dist/curiobox"
    subprocess.run(
        ["node", str(ROOT / "tools/build-skill.mjs"), str(out)], check=True, capture_output=True
    )
    return out


def make(work, task, skill, model, minutes, home):
    """在空資料夾裡請 claude 做一頁；只載入這個資料夾的設定，自己電腦上的 skill 不會混進來。"""
    work.mkdir(parents=True)
    tools = ["Write", "Edit", "Read", "Glob", "Grep"]
    if skill:
        shutil.copytree(skill, work / ".claude/skills/curiobox")
        tools += ["Skill", "Bash(python3 .claude/skills/curiobox/scripts/curiobox.py:*)"]
    cmd = [
        "claude",
        "-p",
        ASK.format(task=task),
        "--output-format",
        "json",
        "--setting-sources",
        "project",
        "--strict-mcp-config",
        "--permission-mode",
        "acceptEdits",
        "--no-session-persistence",
        "--allowedTools",
        *tools,
    ]
    if model:
        cmd += ["--model", model]
    start = time.monotonic()
    try:
        r = subprocess.run(
            cmd,
            cwd=work,
            capture_output=True,
            text=True,
            encoding="utf-8",
            stdin=subprocess.DEVNULL,
            timeout=minutes * 60,
            env={**os.environ, "CURIOBOX_HOME": str(home)},
        )
        told = (
            json.loads(r.stdout)
            if r.stdout.strip().startswith("{")
            else {"error": (r.stderr or r.stdout)[-300:]}
        )
    except subprocess.TimeoutExpired:
        told = {"error": f"超過 {minutes} 分鐘"}
    u = told.get("usage") or {}
    return {
        "秒": round(time.monotonic() - start),
        "讀入": sum(
            u.get(k, 0)
            for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens")
        ),
        "寫出": u.get("output_tokens", 0),
        "費用": round(told.get("total_cost_usd") or 0, 3),
        "回合": told.get("num_turns", 0),
        "錯誤": told.get("error", ""),
    }


def judge(work, skill, shots, name):
    """用同一支檢查程式看兩種做法，再截圖。"""
    page = work / "index.html"
    if not page.exists():
        return {"做出來": False, "要看的地方": None, "現成元件": 0, "各條": {}}
    r = subprocess.run(
        [sys.executable, str(skill / "scripts/curiobox.py"), "check", str(page), "--json"],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    found = json.loads(r.stdout) if r.stdout.strip().startswith("[") else None
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch()
        errors, used = [], 0
        for size, (w, h) in SHOT.items():
            g = b.new_page(viewport={"width": w, "height": h})
            g.on("pageerror", lambda e: errors.append(str(e)[:160]))
            g.goto(page.as_uri())
            g.wait_for_timeout(1500)
            used = g.evaluate(
                "new Set([...document.querySelectorAll('*')].filter(e => e.localName.startsWith('curio-') && e.shadowRoot).map(e => e.localName)).size"
            )
            g.screenshot(path=str(shots / f"{name}-{size}.png"))
            g.close()
        b.close()
    kinds = {}
    for x in found or []:
        kinds[x["rule"]] = kinds.get(x["rule"], 0) + 1
    return {
        "做出來": True,
        "要看的地方": None if found is None else len(found),
        "現成元件": used,
        "各條": kinds,
        "程式錯誤": len(errors),
    }


def report(out, rows, old):
    """一題一列，左邊沒用、右邊有用。"""

    def cell(name, mode):
        r = rows.get(f"{name}|{mode}")
        if not r:
            return "<td>沒有跑</td>"
        was = old.get(f"{name}|{mode}")

        def num(k):
            v = r.get(k)
            return f"{'—' if v is None else v}" + (
                f"（上次 {was.get(k)}）" if was and was.get(k) != v else ""
            )

        shots = (
            "".join(
                f'<img src="shots/{html.escape(name)}-{mode}-{s}.png" alt="{html.escape(name)}，{s}" loading="lazy">'
                for s in SHOT
            )
            if r.get("做出來")
            else "<p>沒有做出頁面</p>"
        )
        kinds = "、".join(f"{k} {v}" for k, v in (r.get("各條") or {}).items())
        return f"<td><div class=s>{shots}</div><p>要看的地方 {num('要看的地方')}　現成元件 {num('現成元件')}　寫出 {num('寫出')} token　{num('秒')} 秒</p><small>{html.escape(kinds or r.get('錯誤') or '')}</small></td>"

    names = list(dict.fromkeys(k.split("|")[0] for k in rows))
    body = "".join(
        f"<tr><th>{html.escape(n)}</th>{cell(n, 'without')}{cell(n, 'with')}</tr>" for n in names
    )
    (out / "index.html").write_text(
        f"<!doctype html><html lang=zh-Hant><meta charset=utf-8><title>skill 有沒有用</title><style>body{{font:16px/1.6 system-ui;margin:24px;background:#f6f3ec;color:#222}}table{{border-collapse:collapse;width:100%}}th,td{{vertical-align:top;padding:12px;border-top:1px solid #ccc;text-align:left}}.s{{display:flex;gap:12px;align-items:flex-start}}.s img:first-child{{width:70%}}.s img{{width:26%;border:1px solid #ccc;border-radius:8px}}p{{margin:8px 0 0}}</style><h1>skill 有沒有用</h1><table><tr><th>題目</th><th>沒用 skill</th><th>有用 skill</th></tr>{body}</table>",
        encoding="utf-8",
    )


def total(rows, mode):
    R = [r for k, r in rows.items() if k.endswith(f"|{mode}")]
    ok = [r for r in R if r.get("要看的地方") is not None]
    return {
        "題數": len(R),
        "全過": sum(r["要看的地方"] == 0 for r in ok),
        "要看的地方": sum(r["要看的地方"] for r in ok),
        "現成元件": sum(r["現成元件"] for r in R),
        "寫出": sum(r["寫出"] for r in R),
        "讀入": sum(r["讀入"] for r in R),
        "費用": round(sum(r["費用"] for r in R), 2),
    }


p = argparse.ArgumentParser(
    description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
)
p.add_argument("--only", nargs="+", choices=TASKS, metavar="題目")
p.add_argument("--mode", choices=["both", "with", "without"], default="both")
p.add_argument("--against", type=pathlib.Path, help="上一次的結果資料夾")
p.add_argument("--model", default="")
p.add_argument("--minutes", type=int, default=20, help="每一題最多幾分鐘")
a = p.parse_args()
out = ROOT / "dist/eval" / time.strftime("%Y%m%d-%H%M%S")
(out / "shots").mkdir(parents=True)
skill, rows, old = build(), {}, {}
if a.against:
    old = json.loads((a.against / "results.json").read_text(encoding="utf-8"))
    rows = {k: v for k, v in old.items() if a.mode == "with" and k.endswith("|without")}
    for f in (a.against / "shots").glob("*-without-*.png"):
        shutil.copy(f, out / "shots")
for name in a.only or TASKS:
    for mode in ["without", "with"] if a.mode == "both" else [a.mode]:
        work = out / "pages" / f"{name}-{mode}"
        row = make(
            work, TASKS[name], skill if mode == "with" else None, a.model, a.minutes, out / "home"
        )
        row |= judge(work, skill, out / "shots", f"{name}-{mode}")
        shutil.rmtree(work / ".claude", ignore_errors=True)
        rows[f"{name}|{mode}"] = row
        (out / "results.json").write_text(
            json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        report(out, rows, old)
        print(name, mode, json.dumps(row, ensure_ascii=False), flush=True)
for mode in ("without", "with"):
    print(mode, total(rows, mode))
if old:
    now, was = total(rows, "with"), total(old, "with")
    a, b = (now["全過"], -now["要看的地方"]), (was["全過"], -was["要看的地方"])
    print(
        "比上一次好，留下這次的 skill"
        if a > b
        else "比上一次差，把 skill 的改動退回去"
        if a < b
        else "跟上一次一樣，這幾題分不出高下，看截圖決定"
    )
print(out / "index.html")
