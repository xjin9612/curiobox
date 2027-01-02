"""比對改版前後兩頁的內容：文字、數字、日期、連結與表單欄位。輸入是 rules/keep.js 列出的清單；只用標準函式庫。"""

import difflib
import re

MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
UNITS = {"k": 1e3, "m": 1e6, "b": 1e9, "萬": 1e4, "億": 1e8}
# 順序就是優先順序：日期和時間先認，剩下的才是數字
TOKEN = re.compile(
    r"(?P<ymd>\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}(?:\s*日)?)"
    r"|(?P<md>\d{1,2}\s*月\s*\d{1,2}\s*日)"
    r"|(?P<en>(?<![a-z])(?:" + "|".join(MONTHS) + r")[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?(?!\d))"
    r"|(?P<time>(?:凌晨|早上|上午|中午|下午|晚上)?\s*\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m(?![a-z]))?)"
    r"|(?P<sl>(?<![\d/])\d{1,2}/\d{1,2}(?![\d/]))"
    r"|(?P<num>(?<![a-z0-9_.])[-+−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s*[萬億]|[kmb](?![a-z]))?(?:\s*[%％])?)",
    re.I,
)
# 這些不算名字：旁邊只有它們時，要再往外找是誰的數字
PLAIN = {"nt", "ntd", "twd", "us", "usd", "hk", "hkd", "jpy", "eur", "am", "pm"}
COUNT = "筆件個人次天張台趟元家間本份"
STATE = {"seen": 0, "shut": 1, "said": 2}


def norm(text):
    return re.sub(r"[\W_]+", "", text.lower())


def value(m):
    """認出來的東西換成可以比的值：[種類, 值, 小數精度]。"""
    kind, raw = m.lastgroup, m.group().strip()
    n = [int(x) for x in re.findall(r"\d+", raw)]
    if kind == "ymd":
        return ["date", (n[0], n[1], n[2]), 0]
    if kind == "en":
        return ["date", (n[1] if len(n) > 1 else 0, MONTHS.index(raw[:3].lower()) + 1, n[0]), 0]
    if kind == "md" or (kind == "sl" and 1 <= n[0] <= 12 and 1 <= n[1] <= 31):
        return ["date", (0, n[0], n[1]), 0]
    if kind == "time":
        # 十二點整點最容易弄反：12 AM、凌晨與晚上的 12 點是 0 點，12 PM、中午與下午的是 12 點
        half = re.search(r"凌晨|早上|上午|中午|下午|晚上|[ap]m", raw, re.I)
        word = half.group().lower() if half else ""
        hour = n[0]
        if hour == 12 and word in ("am", "凌晨", "上午", "晚上"):
            hour = 0
        elif (hour < 12 and word in ("pm", "下午", "晚上")) or (hour < 3 and word == "中午"):
            hour += 12
        return ["time", (hour, n[1], n[2] if len(n) > 2 else 0), 0]
    if kind == "sl":
        return ["text", raw, 0]
    digits = re.sub(r"[,\s%％萬億kmb]", "", raw.replace("−", "-"), flags=re.I)
    unit = next((v for k, v in UNITS.items() if k in raw.lower()), 1)
    step = 10 ** -len(digits.partition(".")[2]) * unit
    return [
        "rate" if re.search("[%％]", raw) else "num",
        float(digits) * unit,
        step if unit > 1 else 0,
    ]


def alike(a, b):
    """同一個值；沒寫年份的日期只比月日，寫成 1.2 萬這種的照它的精度比。"""
    if a[0] != b[0]:
        return False
    if a[0] == "date":
        return a[1][1:] == b[1][1:] and (a[1][0] == b[1][0] or 0 in (a[1][0], b[1][0]))
    if a[0] in ("num", "rate"):
        return abs(abs(a[1]) - abs(b[1])) <= max(a[2], b[2]) / 2 + 1e-9
    return a[1] == b[1]


def like_kind(a, b):
    """可以說成「從這個改成那個」的同一類；拿掉百分號也算改了。"""
    amount = {"num", "rate"}
    return a[0] == b[0] or {a[0], b[0]} <= amount


def field_name(x):
    return f"欄位「{x['label'] or x['name'] or x['type']}」"


def same_field(a, b):
    """同一個欄位：標籤或名稱相同。單選、複選要連選項也相同；都沒寫的比種類。"""
    label, name = norm(a["label"]), norm(a["name"])
    if a["type"] in ("radio", "checkbox") and b["type"] == a["type"]:
        if name != norm(b["name"]):
            return bool(label) and label == norm(b["label"])
        return label == norm(b["label"]) if label else a["value"] == b["value"]
    if not label and not name:
        return not b["label"] and not b["name"] and a["type"] == b["type"]
    return bool((label and label == norm(b["label"])) or (name and name == norm(b["name"])))


def words(text):
    """拿掉數字與日期後，剩下的詞。"""
    parts = re.split(r"[^\w\s%$&'-]+|\s{2,}", TOKEN.sub("  ", text))
    return [p for p in (p.strip() for p in parts) if re.search(r"[^\W\d_]{2,}|[一-鿿]", p)]


def tidy(text, most=40):
    text = re.sub(r"\s+", " ", text)
    return text if len(text) <= most else text[:most] + "…"


def numbers(page):
    out = []
    for t in page["texts"]:
        cell = [norm(x) for x in t["cell"]] if t["cell"] else None
        near = [w for w in words(t["text"]) if len(norm(w)) > 1 and norm(w) not in PLAIN]
        # 自己這段就寫了是誰的，不再看旁邊，才分得出兩列對調
        near = near or [w for x in t["near"] for w in words(x)]
        name = "・".join(x for x in t["cell"] or near[:1] if x)
        for m in TOKEN.finditer(t["text"]):
            own = {norm(w) for w in near} - {""}
            out.append(
                {"show": m.group().strip(), "value": value(m), "own": own, "cell": cell,
                 "who": tidy(name, 24), "state": t["state"], "text": t["text"]}
            )  # fmt: skip
    return out


def same_owner(a, b):
    """同一個東西的數字：表格比列名與欄名，其他的旁邊有一個詞相同就算。"""
    if a["cell"] and b["cell"]:
        return all(x == y or not x or not y for x, y in zip(a["cell"], b["cell"], strict=True))
    if not a["own"] or not b["own"]:
        return True
    return any(x == y or (min(len(x), len(y)) > 1 and (x in y or y in x)) for x in a["own"] for y in b["own"])  # fmt: skip


def compare(old, new):
    """回傳 { lost, changed, moved, shut, ask, more }，每一項是一句話。"""
    out = {k: [] for k in ("lost", "changed", "moved", "shut", "ask", "more")}
    was, now = numbers(old), numbers(new)
    used, left = set(), []

    def hits(a, test, free=False):
        """符合的幾筆；還沒配對過、看得到的程度相同的排前面。"""
        hit = [i for i, b in enumerate(now) if not (free and i in used) and test(a, b)]
        return sorted(hit, key=lambda i: (i in used, now[i]["state"] != a["state"]))

    def who(a):
        return f"（{a['who']}）" if a["who"] else ""

    def where(a, state):
        if STATE[state] > STATE[a["state"]]:
            out["shut"].append(f"「{tidy(a['text'])}」，" + ("要點開才看得到" if state == "shut" else "只剩報讀文字或提示"))  # fmt: skip

    for a in was:
        L = hits(a, lambda a, b: alike(a["value"], b["value"]) and same_owner(a, b))
        if not L:
            left.append(a)
            continue
        b = now[L[0]]
        used.add(L[0])
        where(a, min((now[i]["state"] for i in L), key=STATE.get))
        if b["value"][2] > a["value"][2] and a["value"][1] != b["value"][1]:
            out["ask"].append(f"{a['show']}{who(a)}寫成了 {b['show']}，看不到原本的尾數")
        if a["value"][0] in ("num", "rate") and a["value"][1] * b["value"][1] < 0:
            out["ask"].append(f"{a['show']}{who(a)}寫成了 {b['show']}，正負號不同")
    for a in left:
        if L := hits(a, lambda a, b: alike(a["value"], b["value"]), free=True):
            used.add(i := L[0])
            out["moved"].append(f"{a['show']} 原本是「{a['who']}」，現在是「{now[i]['who']}」")
            continue
        if L := hits(a, lambda a, b: like_kind(a["value"], b["value"]) and bool(a["own"]) == bool(b["own"]) and same_owner(a, b) and (a["own"] or re.sub(r"\D", "", a["show"]) == re.sub(r"\D", "", b["show"])), free=True):  # fmt: skip
            used.add(i := L[0])
            out["changed"].append(f"{a['show']} → {now[i]['show']}{who(a)}")
        elif new["charts"] > old["charts"]:
            out["ask"].append(f"{a['show']}{who(a)}在文字裡找不到，可能畫成圖了")
        else:
            out["lost"].append(f"數字 {a['show']}{who(a)}")

    full = {s: "\n".join(norm(" ".join(words(t["text"]))) for t in new["texts"] if t["state"] == s) for s in STATE}  # fmt: skip
    lines = {t["text"] for t in new["texts"]} - {t["text"] for t in old["texts"]}
    told = set()
    for t in old["texts"]:
        for w in words(t["text"]):
            key = norm(w)
            # 單獨一個字多半是量詞或「共」；數字後面的量詞換個寫法會不見，不算少
            if len(key) < 2 or key in told:
                continue
            told.add(key)
            keys = [key, key[1:]] if key[0] in COUNT and len(key) > 2 else [key]
            at = next((s for s in STATE if any(k in full[s] for k in keys)), None)
            if at:
                where(t, at)
                continue
            like = difflib.get_close_matches(t["text"], lines, 1, 0.6)
            if like:
                out["changed"].append(f"「{tidy(t['text'])}」→「{tidy(like[0])}」")
            else:
                out["lost"].append(f"文字「{tidy(w)}」")
    hrefs = {x["href"].rstrip("/") for x in new["links"]}
    for x in old["links"]:
        if x["href"].rstrip("/") not in hrefs:
            out["lost"].append(f"連結「{x['text']}」{x['href']}")
    pairs, gone, taken = [], set(), set()
    for i, x in enumerate(old["fields"]):
        for j, y in enumerate(new["fields"]):
            if same_field(x, y):
                like = [x[k] and x[k] == y[k] for k in ("name", "label", "value")]
                score = sum(w for w, ok in zip((8, 4, 2), like, strict=True) if ok)
                pairs.append((-score - (x["state"] == y["state"]), abs(i - j), i, j))
    # 最像的先配成一對，剩下的才輪到只有一處相同的
    for _, _, i, j in sorted(pairs):
        if i in gone or j in taken:
            continue
        gone.add(i)
        taken.add(j)
        x, y = old["fields"][i], new["fields"][j]
        name = field_name(x)
        if x["type"] in ("radio", "checkbox") and x["value"] != y["value"]:
            out["changed"].append(f"{name}送出的值 {x['value']} → {y['value']}")
        if STATE[y["state"]] > STATE[x["state"]]:
            out["shut"].append(f"{name}，" + ("要點開才看得到" if y["state"] == "shut" else "畫面上看不到"))  # fmt: skip
    out["lost"] += [field_name(x) for i, x in enumerate(old["fields"]) if i not in gone]
    past = "\n".join(norm(" ".join(words(t["text"]))) for t in old["texts"])
    for t in new["texts"]:
        for w in words(t["text"]):
            if t["state"] == "seen" and norm(w) and norm(w) not in past:
                out["more"].append(f"「{tidy(w)}」")
    out["more"] += [f"{b['show']}{who(b)}" for i, b in enumerate(now) if i not in used and b["state"] == "seen"]  # fmt: skip
    return {k: list(dict.fromkeys(v)) for k, v in out.items()}


def listing(page):
    """動手前的清單：這一頁有哪些內容。"""
    return [
        *(tidy(t["text"], 200) + {"seen": "", "shut": "（要點開）", "said": "（報讀文字或提示）"}[t["state"]] for t in page["texts"]),
        *(f"連結「{x['text']}」{x['href']}" for x in page["links"]),
        *(f"欄位「{x['label'] or x['name'] or x['type']}」" for x in page["fields"]),
    ]  # fmt: skip


TITLE = {
    "lost": "少了",
    "changed": "改了",
    "moved": "數字還在，但換了主人",
    "shut": "還在，但不是一眼看得到",
    "ask": "請自己確認",
    "more": "多了",
}


def report(found, most=40):
    out = []
    for k, name in TITLE.items():
        if L := found[k]:
            out.append(f"{name}（{len(L)}）")
            out += [f"  {x}" for x in L[:most]]
            if len(L) > most:
                out.append(f"  另外還有 {len(L) - most} 項，加 --json 看全部")
    return "\n".join(out) or "內容都還在"
