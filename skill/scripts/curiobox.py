#!/usr/bin/env python3
"""curiobox 元件庫工具：search、info、look、copy、bundle、style、palette、motion、rule、pick、fit、purpose、tell、recent、remember、check、keep。只用標準函式庫。"""

import argparse
import functools
import hashlib
import http.server
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse

if sys.version_info < (3, 10):  # noqa: UP036
    sys.exit("需要 Python 3.10 以上，現在是 " + sys.version.split()[0])

# 不在 skill 資料夾留下 __pycache__
sys.dont_write_bytecode = True
import keep as facts  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent.parent


def load():
    return json.loads((HERE / "index.json").read_text(encoding="utf-8"))


def pick(rows, ids):
    by = {r["id"]: r for r in rows}
    bad = [i for i in ids if i not in by]
    if bad:
        near = {b: [r["id"] for r in rows if b in r["id"] or b in r["name"]][:5] for b in bad}
        sys.exit(
            "\n".join(
                f"找不到 {b}" + (f"，是不是：{'、'.join(n)}" if n else "，先用 search 找")
                for b, n in near.items()
            )
        )
    return [by[i] for i in dict.fromkeys(ids)]


def parse(d, ids):
    # button:industrial 表示元件 button 加上款式 industrial
    rows = pick(d["components"], [i.split(":")[0] for i in ids])
    have = {f"{k['component']}:{k['id']}": k for k in d["looks"]}
    want = [i for i in dict.fromkeys(ids) if ":" in i]
    bad = [i for i in want if i not in have]
    if bad:
        sys.exit(f"找不到款式 {'、'.join(bad)}，先用 look 列出")
    return rows + [have[i] for i in want]


def files(rows):
    # 一般元件要先載入 ui.js，順序不能換
    out = ["effects/core.js"]
    need = [f for r in rows for f in (*r.get("with", []), r["file"])]
    if any(f.startswith("components/") for f in need):
        out.append("components/ui.js")
    return list(dict.fromkeys(out + need))


def read_source(lib, rel):
    direct = lib / rel
    if direct.exists():
        return direct.read_text(encoding="utf-8")
    marker = f"// === curiobox: {rel} ===\n"
    packs = lib / "packs"
    if packs.exists():
        for p in sorted(packs.glob("*.js")):
            text = p.read_text(encoding="utf-8")
            if marker in text:
                part = text.split(marker, 1)[1]
                return part.split("\n// === curiobox: ", 1)[0].rstrip("\n") + "\n"
    sys.exit(f"找不到原始檔：{rel}")


def typo(a, b):
    """改幾個字母會變成另一個字；相鄰兩個字母對調算一次。"""
    was = old = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        now = [i]
        for j in range(1, len(b) + 1):
            now.append(min(was[j] + 1, now[j - 1] + 1, was[j - 1] + (a[i - 1] != b[j - 1])))
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                now[j] = min(now[j], old[j - 2] + 1)
        old, was = was, now
    return was[-1]


def cut(run, least, has):
    """從左邊開始，每次取最長的一個詞；回傳取到的詞和剩下幾個字。"""
    out, left, i = [], 0, 0
    while i < len(run):
        n = next((n for n in range(len(run) - i, least - 1, -1) if has(run[i : i + n])), 0)
        if n:
            out.append(run[i : i + n])
        else:
            left += 1
        i += n or 1
    return out, left


def alike(rows, q):
    """整串找不到時：中文拆成目錄裡有的詞；英文要能整個拆成完整的單字，不行就當成打錯字；最後看有沒有兩個字以上相同。
    規則和收藏頁 index.html 的 alike 相同，要一起改。"""
    text = [
        (
            r,
            r["name"].lower(),
            f" {r['id']} {r['name']} {r['aka']} ".lower(),
            f"{r['kind']} {r['note']}".lower(),
        )
        for r in rows
    ]
    known = list(dict.fromkeys(w for _, _, main, _ in text for w in re.findall("[a-z]{3,}", main)))

    def top(fit):
        hit = [(-fit(*t[1:]), i, t[0]) for i, t in enumerate(text)]
        return [r for n, _, r in sorted(hit, key=lambda x: x[:2]) if n < 0][:12]

    def latin(run):
        out, left = cut(run, 3, known.__contains__)
        if not left:
            return out
        if len(run) < 4:
            return []
        far, best = min((typo(run, k), i) for i, k in enumerate(known))
        return [known[best]] if far <= (2 if len(run) > 6 else 1) else []

    words = []
    for run in re.findall(
        r"[a-z]+|[^\sa-z0-9]+", re.sub(r"元件|組件|控件|components?|widgets?", " ", q)
    ):
        words += (
            latin(run)
            if re.match("[a-z]", run)
            else cut(run, 2, lambda w: any(w in main + rest for _, _, main, rest in text))[0]
        )
    words = list(dict.fromkeys(words))
    if words:
        return words, top(
            lambda name, main, rest: sum(
                10
                if w in name
                else 9.5
                if f" {w} " in main
                else 9
                if w in main
                else 1
                if w in rest
                else 0
                for w in words
            )
        )
    chars = set(re.findall(r"[^\sa-z0-9]", q))

    def same(_, main, rest):
        n = sum(c in main for c in chars)
        return n if n > 1 and n * 2 >= len(chars) else 0

    return words, top(same)


def symptoms(rows, q):
    """用使用者形容畫面的說法找改法；規則和 rules/picks.js 的 symptoms 相同，要一起改。"""
    q = re.sub(r"\s+", "", q.lower())
    hit = []
    for i, r in enumerate(rows):
        n = max(
            [
                100 if q == w else len(w) if w in q or (len(q) > 1 and q in w) else 0
                for w in r[0].split()
                if len(w) > 1 or q == w
            ]
            or [0]
        )
        if q and n:
            hit.append((-n, i, r))
    return [r for *_, r in sorted(hit, key=lambda x: x[:2])[:2]]


def tell(a, d):
    if not a.know:
        print(
            "先問四件事，符合的加上去再執行一次：\n  --seen   畫面上已經看得到結果，又不必給復原鈕\n  --mine   是使用者剛才的動作造成的\n  --act    需要使用者處理\n  --later  可以晚點再看；現在不說會影響他接下來要做的事，就不算\n都不符合就加 --none。\n"
        )
        for what, _, id_, why in d["tells"]:
            print(f"{what}\n  {id_ or '不用顯示'}：{why}")
        return
    names = {r["id"]: r["name"] for r in d["components"]}
    k = set(a.know)
    if "seen" in k:
        to = ""
    elif "mine" in k:
        to = "notice" if "act" in k and "later" not in k else "toasts"
    elif "act" in k:
        to = "banner" if "later" in k else "dialog"
    else:
        to = "" if "later" in k else "banner"
    print(f"用 {to}（{names[to]}）" if to else "不用顯示。想留紀錄就放進清單，讓人想看的時候再看")


def search(a, d):
    rows = d["components"]
    felt = symptoms(d["symptoms"], "".join(a.words))
    by = {r["id"]: r for r in d["rules"]}
    # 術語常是兩個字（focus ring），先整句比；規則和收藏頁 index.html 相同，要一起改
    said = {w: t for t in d["terms"] for w in t[0].split("、")}
    whole = " ".join(a.words).lower()
    asked = [whole] if whole in said else [w.lower() for w in a.words]
    terms = {w: said[w] for w in asked if w in said}
    paths = [p for t in terms.values() for p in t[3].split()]
    tips = [
        m
        for m in d["motion"]
        if m["path"] in paths
        or any(len(w) > 1 and w in f"{m['path'].replace('-', ' ')} {m['name']}" for w in asked)
    ]
    for words, rules, fixes in felt:
        print(f"「{words.split()[0]}」多半是這樣改：")
        print("\n".join(f"  {i}. {x}" for i, x in enumerate(fixes, 1)))
        print("  看規範：" + "、".join(f"{i}（{by[i]['name']}）" for i in rules.split()) + "\n")
    if a.words:
        # 和收藏頁 index.html 的 score 同樣的順序，提示詞裡提到的排最後
        def rank(r, w):
            name, aka = r["name"].lower(), f" {r['id']} {r['aka']} ".lower()
            every = f"{name}{aka}{r['kind']} {r['note']}".lower()
            return next(
                (
                    n
                    for n, hit in enumerate(
                        (
                            w in (name, r["id"]),
                            w in name and f" {w} " in aka,
                            name.startswith(w) or f" {w} " in aka,
                            w in name,
                            w in aka,
                            w in every,
                            all(x in name + aka for x in w.split()),
                            all(x in every for x in w.split()),
                            w in f"{r['usage']} {r['prompt']}".lower(),
                        )
                    )
                    if hit
                ),
                9,
            )

        ranked = [(min(rank(r, w) for w in asked), i, r) for i, r in enumerate(rows)]
        rows = [r for n, _, r in sorted(ranked, key=lambda x: x[:2]) if n < 9]
        first = [i for t in terms.values() for i in t[2].split()]
        known = {r["id"]: r for r in d["components"]}
        rows = [known[i] for i in first] + [r for r in rows if r["id"] not in first]
        if felt and not rows:
            return
        for w in asked:
            if w not in terms and all(rank(r, w) == 9 for r in d["components"]):
                words, like = alike(d["components"], w)
                if like:
                    print(
                        f"沒有完全符合「{w}」的，"
                        + (
                            f"改用{''.join(f'「{x}」' for x in words)}找到這些："
                            if words
                            else "名稱最像的是這些："
                        )
                    )
                    rows += [r for r in like if r not in rows]
    for w, t in terms.items():
        print(f"「{w}」{t[1]}")
    if not rows and not terms and not tips:
        sys.exit(
            f"沒有符合的元件，換個詞；分類有：{'、'.join(dict.fromkeys(r['kind'] for r in d['components']))}"
        )
    for r in rows:
        print(f"{r['id']:<14}{r['name']}（{r['kind']}）{r['note']}")
    if a.words and tips:
        print("\n動效與版面配方，用 motion 看全文：")
        for m in tips:
            print(f"  {m['path'].split('/')[1]:<18}{m['name']}　{m['what']}")


def info(a, d):
    for r in pick(d["components"], a.ids):
        print(f"\n# {r['name']}  <curio-{r['id']}>  {r['file']}\n{r['usage']}")
        for p in r["params"]:
            print(
                f"  屬性 {p['name']}：{p['label']}，預設 {p['default']!r}"
                + (f"，範圍 {p['range']}" if p["range"] else "")
            )
        for k, v in r["data"].items():
            print(f"  el.{k} 的預設值（照這個格式）：{v}")
        print(f"  設計重點：{r['prompt']}")


def look(a, d):
    rows = [k for k in d["looks"] if not a.id or k["component"] == a.id]
    if not rows:
        sys.exit(
            f"{a.id} 還沒有款式；有款式的元件：{'、'.join(dict.fromkeys(k['component'] for k in d['looks']))}"
        )
    for k in rows:
        print(f"{k['component'] + ':' + k['id']:<22}{k['name']}　{k['note']}\n  {k['prompt']}")


def copy(a, d):
    lib, to, rows, put = pathlib.Path(a.lib), pathlib.Path(a.to), parse(d, a.ids), {}
    for f in files(rows):
        dst = to / f
        # 目的地裡有連到別處的捷徑時不寫，免得蓋到資料夾外的檔案
        if not dst.resolve().is_relative_to(to.resolve()):
            sys.exit(f"{dst} 會寫到 {to} 外面，先拿掉那個捷徑")
        put[dst] = read_source(lib, f).encode()
    # 全部檢查完才開始寫，停下來時不會只換到一半
    clash = [str(p) for p, text in put.items() if p.exists() and p.read_bytes() != text]
    if clash and not a.force:
        sys.exit(
            "這些檔案已經有了，內容不一樣，都還沒動：\n"
            + "\n".join(f"  {x}" for x in clash)
            + "\n確定可以蓋掉再加 --force"
        )
    for dst, text in put.items():
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(text)
    # 沒寫明暗時元件是深色，放到淺色頁會看不清楚
    print(f"<style>:root{{--curio-scheme:{a.scheme};color-scheme:{a.scheme}}}</style>")
    print("\n".join(f'<script src="{f}"></script>' for f in files(rows)))


def bundle(a, d):
    lib, rows = pathlib.Path(a.lib), parse(d, a.ids)
    # 跳脫結尾標籤，貼進 <script> 才不會提早結束
    js = "\n".join(read_source(lib, f) for f in files(rows)).replace("</script", "<\\/script")
    out, head = pathlib.Path(a.out), js.split("\n", 1)[0].encode()
    # 以前產生的合併檔可以直接重做，別的檔案不蓋
    if out.exists() and not a.force and not out.read_bytes().startswith(head):
        sys.exit(f"{out} 已經有了，不是 bundle 產生的檔案；換個檔名，或確定可以蓋掉再加 --force")
    out.write_text(js, encoding="utf-8")
    print(f"{a.out}：{len(js) // 1024} KB，{len(rows)} 個元件與款式")


def style(a, d):
    if not a.id:
        for s in d["styles"]:
            print(f"{s['id']:<13}{s['name']}　{s['line']}　適合：{s['fit']}")
        return
    s = next((s for s in d["styles"] if a.id in (s["id"], s["name"])), None)
    if not s:
        sys.exit("沒有這個風格，用 style 列出全部")
    print(s["css"] if a.css else s["design"])
    if not a.css:
        print(f"（示範 CSS：style {s['id']} --css）")


def palette(a, d):
    if not a.id:
        for p in d["palettes"]:
            print(f"{p['id']:<13}{p['name']}　適合：{p['note']}")
        return
    p = next((p for p in d["palettes"] if a.id in (p["id"], p["name"])), None)
    print(p["css"] if p else sys.exit("沒有這套配色，用 palette 列出全部"))


def motion(a, d):
    rows = d["motion"]
    one = next(
        (
            m
            for m in rows
            if len(a.words) == 1 and a.words[0] in (m["path"], m["path"].split("/")[1])
        ),
        None,
    )
    if one:
        lib = pathlib.Path(a.lib)
        single = lib / "motion/recipes" / (one["path"] + ".md")
        merged = lib / "motion/recipes.md"
        marker = f"<!-- 配方：{one['path']} -->\n"
        if single.exists():
            print(single.read_text(encoding="utf-8"))
        elif merged.exists():
            print(
                merged.read_text(encoding="utf-8").split(marker, 1)[1].split("\n<!-- 配方：", 1)[0]
            )
        else:
            sys.exit(f"找不到配方：{one['path']}")
        return
    hit = [
        m
        for m in rows
        if not a.words or any(w.lower() in " ".join(m.values()).lower() for w in a.words)
    ]
    for m in hit or sys.exit("沒有符合的配方，不給關鍵字可列出全部"):
        print(
            f"{m['path']:<30}{m['name']}　{m['what']}"
            + (f"　→ 已有元件：{m['have']}" if m["have"] else "")
        )


def rule(a, d):
    rows = d["rules"]
    names = {r["id"]: r["name"] for r in d["components"]}
    hit = [
        r
        for r in rows
        if not a.words
        or any(
            w.lower() in f"{r['id']} {r['kind']} {r['name']} {r['say']}".lower() for w in a.words
        )
    ]
    for r in hit or sys.exit(
        f"沒有符合的規範，不給關鍵字可列出全部；分類有：{'、'.join(dict.fromkeys(r['kind'] for r in rows))}"
    ):
        uses = "、".join(f"{i}（{names[i]}）" for i in r["uses"].split())
        print(
            f"{r['name']}\n  {r['say']}\n  理由：{r['why']}"
            + (f"\n  照做的元件：{uses}" if uses else "")
        )


def suit(a, d):
    names = {r["id"]: r["name"] for r in d["components"]}
    hit = [
        r
        for r in d["picks"]
        if not a.words
        or any(
            w.lower() in " ".join(r).lower()
            or any(w.lower() in names[i].lower() for i in " ".join(r[1:4]).split())
            for w in a.words
        )
    ]

    def say(ids):
        return "、".join(f"{i}（{names[i]}）" for i in ids.split())

    for what, first, also, no, why in hit or sys.exit(
        "沒有符合的情境，不給關鍵字可列出全部；也可以用 search 找元件"
    ):
        print(
            f"{what}\n  先用：{say(first)}\n  也可以：{say(also)}\n  不要用：{say(no)}\n  原因：{why}"
        )


def fit(a, d):
    names = {r["id"]: r["name"] for r in d["components"]}
    rows = [r for r in d["fits"] if r[0] == a.id]
    if not rows:
        sys.exit(f"{a.id} 沒有資料量的限制；有的是：{'、'.join(r[0] for r in d['fits'])}")

    def say(i):
        return f"{i}（{names[i]}）"

    for id_, unit, low, high, less, more, why in rows:
        span = f"{low}" if low == high else f"{low} 到 {high}"
        if a.n is None:
            print(f"{say(id_)} 適合 {span} {unit}。{why}")
        elif low <= a.n <= high:
            print(f"可以：{a.n} {unit}用 {say(id_)}")
        else:
            to = less if a.n < low else more
            print(
                f"不適合：{say(id_)} 適合 {span} {unit}，現在有 {a.n} {unit}。"
                + ("先加總再畫" if to == id_ else f"改用 {say(to)}")
                + f"。原因：{why}"
            )


def purpose(a, d):
    rows = [
        p
        for p in d["purposes"]
        if not a.words or any(w in f"{p['id']} {p['name']} {p['fit']}" for w in a.words)
    ]
    for p in rows or sys.exit(f"沒有這種用途；有：{'、'.join(p['name'] for p in d['purposes'])}"):
        print(
            f"# {p['name']}：{p['fit']}\n首屏：{p['first']}\n風格候選：{p['styles']}\n配色候選：{p['palettes']}\n首屏排法候選：{'；'.join(p['hero'])}\n動效：{p['motion']}\n不要用：{p['avoid']}"
            + (f"\n段落：{p['flow']}" if p.get("flow") else "")
            + "\n"
        )


# 風格紀錄放使用者家目錄，跨專案共用；只記名稱，專案用路徑的雜湊值分辨，不記內容
def notes():
    return (
        pathlib.Path(os.environ.get("CURIOBOX_HOME") or pathlib.Path.home() / ".curiobox")
        / "recent.json"
    )


def past():
    try:
        rows = json.loads(notes().read_text(encoding="utf-8"))
        return [
            r
            for r in rows
            if isinstance(r, dict)
            and all(isinstance(r.get(k), str) for k in ("project", "style", "palette", "hero"))
        ]
    except (OSError, ValueError, TypeError):
        return []


def here(folder):
    return hashlib.sha256(str(pathlib.Path(folder).resolve()).encode()).hexdigest()[:12]


def differs(x, y):
    return sum(x[k] != y[k] for k in ("style", "palette", "hero"))


def recent(a, d):
    rows, me = past(), here(a.project)
    mine = next((r for r in reversed(rows) if r["project"] == me), None)
    if mine:
        print(
            f"這個專案用過：風格 {mine['style']}、配色 {mine['palette']}、首屏「{mine['hero']}」。沿用，不要為了不同而換。"
        )
        return
    # 每個專案只看最後一次，最近三個都要至少兩樣不同
    last = list({r["project"]: r for r in rows}.values())[-3:]
    if last:
        print("最近其他專案用過：")
        for r in reversed(last):
            print(f"  風格 {r['style']}、配色 {r['palette']}、首屏「{r['hero']}」")
    p = next((p for p in d["purposes"] if a.purpose and a.purpose in (p["id"], p["name"])), None)
    if a.purpose and not p:
        sys.exit(f"沒有這種用途；有：{'、'.join(p['name'] for p in d['purposes'])}")
    if p:
        options = [
            {"style": s, "palette": c, "hero": h}
            for h in p["hero"]
            for s in p["styles"].split()
            for c in p["palettes"].split()
        ]

        def used(o):
            return sum(o[k] == r[k] for r in last for k in o)

        best = min(options, key=lambda o: (any(differs(o, r) < 2 for r in last), used(o)))
        print(
            f"建議：風格 {best['style']}、配色 {best['palette']}、首屏「{best['hero']}」。使用者有指定時一律照指定的。"
        )
    elif not last:
        print("還沒有紀錄。加 --for 說服、操作、閱讀或體驗，會給一組建議。")


def remember(a, d):
    known = {s["id"]: s["id"] for s in d["styles"]} | {s["name"]: s["id"] for s in d["styles"]}
    colors = {p["id"]: p["id"] for p in d["palettes"]} | {p["name"]: p["id"] for p in d["palettes"]}
    row = {
        "project": here(a.project),
        "style": known.get(a.style, "自訂"),
        "palette": colors.get(a.palette, "自訂"),
        "hero": "自訂",
        "when": time.strftime("%Y-%m-%d"),
    }
    # 首屏排法只收清單裡的說法，專案的字不會寫進去
    row["hero"] = next((h for p in d["purposes"] for h in p["hero"] if h == a.hero), "自訂")
    f, rows = notes(), [*past(), row][-60:]
    try:
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    except OSError as e:
        print(f"紀錄寫不進去，不影響這一頁：{e.strerror}")
        return
    print(f"記下了：風格 {row['style']}、配色 {row['palette']}、首屏「{row['hero']}」")


def browser():
    env = os.environ.get("CURIOBOX_CHROME")
    names = [
        "google-chrome",
        "google-chrome-stable",
        "chromium",
        "chromium-browser",
        "microsoft-edge",
        "chrome",
        "msedge",
    ]
    home = pathlib.Path.home()
    spots = [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ]
    for root in (
        os.environ.get("PROGRAMFILES"),
        os.environ.get("PROGRAMFILES(X86)"),
        os.environ.get("LOCALAPPDATA"),
    ):
        if root:
            spots += [
                f"{root}/Google/Chrome/Application/chrome.exe",
                f"{root}/Microsoft/Edge/Application/msedge.exe",
            ]
    cache = [
        *home.glob(".cache/ms-playwright/chromium*/chrome-*/*"),
        *home.glob("Library/Caches/ms-playwright/chromium*/chrome-*/*"),
    ]
    spots += [
        str(p)
        for p in sorted(cache, reverse=True)
        if p.name in ("chrome", "headless_shell", "chrome-headless-shell")
    ]
    return (
        env
        or next((shutil.which(n) for n in names if shutil.which(n)), None)
        or next((s for s in spots if pathlib.Path(s).exists()), None)
    )


def visit(target, top, frame, tail):
    """在瀏覽器打開一頁，把 tail 插在頁尾；frame 是外層的頁面，量完用 POST 送回結果。頁面檔案不會被改到。"""
    page = pathlib.Path(target).resolve()
    if not page.is_file():
        sys.exit(f"找不到 {target}")
    chrome = browser()
    if not chrome:
        sys.exit(
            "要用 Chrome、Edge 或 Chromium 打開頁面才量得到；找不到的話，用環境變數 CURIOBOX_CHROME 指定執行檔"
        )
    root = pathlib.Path(top).resolve() if top else page.parent
    if not page.is_relative_to(root):
        sys.exit("頁面要放在 --root 指定的資料夾裡")
    shell, done, got = "/curiobox-check-frame", threading.Event(), {}

    class Serve(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.path.split("?")[0] == shell:
                return self.send(frame.encode())
            if (
                urllib.parse.unquote(self.path.split("?")[0]).lstrip("/")
                != page.relative_to(root).as_posix()
            ):
                return super().do_GET()
            html = page.read_text(encoding="utf-8")
            at = html.lower().rfind("</body>")
            self.send((html[:at] + tail + html[at:] if at >= 0 else html + tail).encode())

        def do_POST(self):
            if self.path != "/curiobox-check-done":
                return self.send_error(404)
            got.update(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            self.send(b"")
            done.set()

        def send(self, body):
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    with (
        http.server.ThreadingHTTPServer(
            ("127.0.0.1", 0), functools.partial(Serve, directory=str(root))
        ) as server,
        tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp,
        tempfile.TemporaryFile() as said,
    ):
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}{shell}?/{urllib.parse.quote(page.relative_to(root).as_posix())}"
        # 要量真的畫格，不能用虛擬時間；量完由頁面回報，再關掉瀏覽器
        job = subprocess.Popen(
            [
                chrome,
                "--headless=new" if "headless" not in pathlib.Path(chrome).name else "--headless",
                "--disable-gpu",
                "--no-first-run",
                "--hide-scrollbars",
                "--remote-debugging-port=0",
                f"--user-data-dir={temp}",
                "--window-size=1280,900",
                url,
            ],
            stdout=subprocess.DEVNULL,
            stderr=said,
        )
        try:
            for _ in range(180):
                if done.wait(0.5) or job.poll() is not None:
                    break
            quit_early = not done.is_set() and job.poll() is not None
        finally:
            job.terminate()
            job.wait(10)
            server.shutdown()
        said.seek(0)
        lines = [
            x.strip() for x in said.read().decode("utf-8", "replace").splitlines() if x.strip()
        ]
    if quit_early:
        why = next((x for x in lines if "FATAL" in x or "ERROR" in x), lines[-1] if lines else "")
        sys.exit(
            f"瀏覽器開起來就關掉了，不是頁面的問題：{chrome}\n"
            + (f"  它說：{why[:400]}\n" if why else "")
            + "  換一個瀏覽器試試：安裝 Chrome 或 Edge，或用環境變數 CURIOBOX_CHROME 指定執行檔"
        )
    if not done.is_set():
        sys.exit("沒有量到結果，頁面可能打不開或 90 秒還沒載完，先確認它打得開")
    return got


def check(a, d):
    tool = read_source(pathlib.Path(a.lib), "rules/page.js")
    # 檢查程式在送出時才插進去，頁面檔案不會被改到
    tail = f"<script>{tool}</script>"
    # Chrome 的視窗最窄約 500px，所以把頁面放進指定寬度的 iframe，媒體查詢與 innerWidth 才是真的那個寬度
    # 載入前後各看一次空白畫面順不順：空的都會掉格，就是電腦正在忙，捲動的結果不能算
    frame = f"""<!doctype html><meta charset=utf-8><style>body{{margin:0}}iframe{{display:block;width:{a.width}px;height:900px;border:0}}</style><script>
const wait = t => new Promise(r => setTimeout(r, t)), calm = async () => {{ let was = await new Promise(requestAnimationFrame), late = 0; for (let i = 0; i < 40; i++) {{ const now = await new Promise(requestAnimationFrame); if (now - was > 50) late++; was = now; }} return late < 2; }};
(async () => {{
  let out;
  try {{
    const before = await calm(), f = document.createElement('iframe'); f.src = location.search.slice(1); document.body.append(f); await new Promise(r => {{ f.onload = r; }}); await wait(1500);
    const w = f.contentWindow, width = w.innerWidth, found = [];
    const run = async go => {{ try {{ found.push(...await go()); }} catch (e) {{ found.push({{ rule: '檢查程式', at: '', got: String(e), fix: '' }}); }} }};
    await run(() => w.pageCheck());
    if (width < 1280) {{ f.style.width = '1280px'; await wait(600); await run(() => w.pageCheck(['repeat', 'sizes', 'even'])); f.style.width = '{a.width}px'; await wait(600); }}
    let slow = []; await run(async () => {{ slow = await w.pageScroll(); return []; }}); await run(() => w.pageFocus());
    f.remove(); out = {{ width, found, slow, busy: !before || !await calm() }};
  }} catch (e) {{ out = {{ width: {a.width}, found: [{{ rule: '檢查程式', at: '', got: String(e), fix: '' }}], slow: [], busy: false }}; }}
  fetch('/curiobox-check-done', {{ method: 'POST', body: JSON.stringify(out) }});
}})();
</script>"""
    got = visit(a.page, a.root, frame, tail)
    if got["width"] != a.width:
        sys.exit(f"打開的寬度是 {got['width']}px，不是 {a.width}px，量出來的不準，先停下來")
    # 電腦正在忙的時候，掉格不一定是頁面的問題：寫出來，但不算沒過
    unsure = got["slow"] if got["busy"] else []
    if not got["busy"]:
        got["found"] += got["slow"]
    found = got["found"]
    found = [x for i, x in enumerate(found) if x not in found[:i]]
    if a.json:
        print(
            json.dumps(
                found + [{**x, "unsure": True} for x in unsure], ensure_ascii=False, indent=1
            )
        )
    else:
        for x in found:
            print(f"{x['rule']}　{x['got']}\n  在哪裡：{x['at']}\n  怎麼改：{x['fix']}")
        if got["busy"]:
            print(
                "電腦正在忙，捲動順不順這一項不準，等它閒下來再量一次"
                + "".join(f"\n  這次量到：{x['got']}（{x['at']}）" for x in unsure)
            )
        print(f"\n{len(found)} 個地方要看，只回報、沒有改檔案" if found else "每一條都沒問題")
    sys.exit(1 if found else 0)


def keep(a, d):
    tail = f"<script>{read_source(pathlib.Path(a.lib), 'rules/keep.js')}</script>"
    frame = """<!doctype html><meta charset=utf-8><style>body{margin:0}iframe{display:block;width:1280px;height:900px;border:0}</style><body><script>
(async () => {
  const f = document.createElement('iframe'), wait = t => new Promise(r => setTimeout(r, t)); let out;
  try { f.src = location.search.slice(1); document.body.append(f); await new Promise(r => { f.onload = r; }); await wait(1500); out = f.contentWindow.pageFacts(); } catch (e) { out = { error: String(e) }; }
  fetch('/curiobox-check-done', { method: 'POST', body: JSON.stringify(out) });
})();
</script>"""
    pages = [visit(x, a.root, frame, tail) for x in (a.old, a.new) if x]
    for x, got in zip((a.old, a.new), pages, strict=False):
        if "error" in got:
            sys.exit(f"{x} 列不出內容：{got['error']}")
    if not a.new:
        L = facts.listing(pages[0])
        print(json.dumps(pages[0], ensure_ascii=False, indent=1) if a.json else "\n".join(L))
        return
    found = facts.compare(*pages)
    print(json.dumps(found, ensure_ascii=False, indent=1) if a.json else facts.report(found))
    sys.exit(1 if found["lost"] or found["changed"] or found["moved"] else 0)


p = argparse.ArgumentParser(description=__doc__)
p.add_argument("--lib", default=str(HERE / "library"), help="元件庫資料夾")
p.add_argument("--version", action="version", version=load().get("version", "未發布"))
c = p.add_subparsers(dest="cmd", required=True)
s = c.add_parser("search")
s.add_argument("words", nargs="*")
s.set_defaults(fn=search)
s = c.add_parser("info")
s.add_argument("ids", nargs="+")
s.set_defaults(fn=info)
s = c.add_parser("look")
s.add_argument("id", nargs="?")
s.set_defaults(fn=look)
s = c.add_parser("copy")
s.add_argument("ids", nargs="+")
s.add_argument("--to", required=True)
s.add_argument("--force", action="store_true", help="蓋掉內容不同的同名檔案")
s.add_argument(
    "--scheme",
    choices=["light", "dark", "light dark"],
    default="light",
    help="頁面是淺色、深色，還是跟著系統",
)
s.set_defaults(fn=copy)
s = c.add_parser("bundle")
s.add_argument("ids", nargs="+")
s.add_argument("--out", required=True)
s.add_argument("--force", action="store_true", help="蓋掉不是 bundle 產生的檔案")
s.set_defaults(fn=bundle)
s = c.add_parser("style")
s.add_argument("id", nargs="?")
s.add_argument("--css", action="store_true")
s.set_defaults(fn=style)
s = c.add_parser("palette")
s.add_argument("id", nargs="?")
s.set_defaults(fn=palette)
s = c.add_parser("motion")
s.add_argument("words", nargs="*")
s.set_defaults(fn=motion)
s = c.add_parser("pick")
s.add_argument("words", nargs="*")
s.set_defaults(fn=suit)
s = c.add_parser("rule")
s.add_argument("words", nargs="*")
s.set_defaults(fn=rule)
s = c.add_parser("fit", help="這種圖放得下幾筆資料")
s.add_argument("id")
s.add_argument("n", nargs="?", type=int)
s.set_defaults(fn=fit)
s = c.add_parser("purpose", help="四種頁面用途的首選風格、動效與不要用的元件")
s.add_argument("words", nargs="*")
s.set_defaults(fn=purpose)
s = c.add_parser("tell", help="訊息該用哪一種，還是不用顯示")
s.set_defaults(fn=tell, know=[])
for k in ("seen", "mine", "act", "later", "none"):
    s.add_argument(f"--{k}", dest="know", action="append_const", const=k)
s = c.add_parser("recent", help="上次用了什麼風格、這次建議什麼")
s.add_argument("--for", dest="purpose")
s.add_argument("--project", default=".")
s.set_defaults(fn=recent)
s = c.add_parser("remember", help="做完一頁後記下風格")
s.add_argument("--style", required=True)
s.add_argument("--palette", default="")
s.add_argument("--hero", default="")
s.add_argument("--project", default=".")
s.set_defaults(fn=remember)
s = c.add_parser("keep", help="比對改版前後的文字、數字、日期、連結與欄位，只回報")
s.add_argument("old", help="改版前的頁面；只給這一個時，列出它的內容")
s.add_argument("new", nargs="?", help="改版後的頁面")
s.add_argument("--root", help="頁面會引用上層的檔案時，指定網站根目錄")
s.add_argument("--json", action="store_true")
s.set_defaults(fn=keep)
s = c.add_parser("check", help="檢查做完的頁面，只回報")
s.add_argument("page")
s.add_argument("--root", help="網站的根目錄，預設是頁面所在的資料夾")
s.add_argument("--width", type=int, default=320)
s.add_argument("--json", action="store_true")
s.set_defaults(fn=check)
a = p.parse_args()
a.fn(a, load())
