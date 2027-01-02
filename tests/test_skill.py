"""給 AI 用的 skill：產生出來的說明、情境表與指令都對得上元件庫。"""

import json
import re
import subprocess
import sys

import pytest
from conftest import ROOT
from support import check


@pytest.fixture(scope="session")
def skill(tmp_path_factory):
    out = tmp_path_factory.mktemp("skill") / "curiobox"
    subprocess.run(["node", ROOT / "tools/build-skill.mjs", out], check=True, capture_output=True)
    return out


def run(skill, *words):
    r = subprocess.run(
        [sys.executable, skill / "scripts/curiobox.py", *words],
        capture_output=True, text=True, encoding="utf-8",
    )  # fmt: skip
    return r.stdout + r.stderr


def test_every_pick_exists(skill):
    data = json.loads((skill / "index.json").read_text(encoding="utf-8"))
    ids = {c["id"] for c in data["components"]}
    for what, first, also, avoid, why in data["picks"]:
        used = [first, *also.split(), *avoid.split()]
        check(f"{what}：元件都在", set(used) <= ids, set(used) - ids)
        check(f"{what}：同一個元件只出現一次", len(used) == len(set(used)), used)
        check(f"{what}：首選只有一個，並寫明原因", " " not in first and len(why) > 6)


@pytest.mark.parametrize("name", ["README.md", "README.zh-TW.md"])
def test_readme_links_work_in_the_skill(skill, name):
    text = (skill / "library" / name).read_text(encoding="utf-8")
    links = re.findall(r"(?:\]\(|href=\")([^)\"#]+)", text)
    lost = [x for x in links if "://" not in x and not (skill / "library" / x).exists()]
    check("相對連結都在", links and not lost, lost)
    far = re.findall(r"https://github.com/xjin9612/curiobox/(blob|raw)/main/([^)\"#]+)", text)
    gone = [x for _, x in far if not (ROOT / x).exists()]
    check("改連 GitHub 的檔案真的有", far and not gone, gone)
    check("圖片連到圖檔本身", all((how == "raw") == x.endswith(".png") for how, x in far), far)


def test_document_is_filled_in(skill):
    text = (skill / "SKILL.md").read_text(encoding="utf-8")
    check("沒有留下空格", "{{" not in text)
    for part in (
        "| 要做什麼 | 先用 |",
        "先看適不適合",
        "改舊頁",
        "不要有 AI 味",
        "### 節奏",
        "輸入名稱才能按",
        "要不要跳訊息",
        "使用者說的感覺",
    ):
        check(f"有「{part}」", part in text)


def test_pick_command(skill):
    out = run(skill, "pick", "日期")
    check("首選是日曆", "先用：calendar" in out, out)
    check("用元件名稱也找得到", "選一段日期" in run(skill, "pick", "calendar"))
    check("找不到時說清楚", "沒有符合的情境" in run(skill, "pick", "火箭"))


def test_palette_command(skill):
    check("列出配色", "深空鈷藍" in run(skill, "palette"))
    check("印出 CSS", "--curio-accent" in run(skill, "palette", "cobalt"))
    check("中文名稱也可以", run(skill, "palette", "夜松") == run(skill, "palette", "pine"))
    check("找不到時說清楚", "palette 列出全部" in run(skill, "palette", "沒有這套"))
    check("版面配方找得到", "便當盒" in run(skill, "motion", "layout"))
    out = subprocess.run(["node", skill / "scripts/ramp.mjs", "#2f6fe4"], capture_output=True, text=True, encoding="utf-8")  # fmt: skip
    check("色階工具跟著 skill 走", "--brand-50" in out.stdout, out.stderr)


def test_build_refuses_a_folder_with_other_files(tmp_path):
    keep = tmp_path / "重要.txt"
    keep.write_text("內容", encoding="utf-8")
    r = subprocess.run(["node", ROOT / "tools/build-skill.mjs", tmp_path], capture_output=True)
    check("停下來，不清掉別人的檔案", r.returncode != 0 and keep.exists())


def test_build_only_replaces_what_it_made(skill, tmp_path):
    for f in ("index.json", "SKILL.md"):
        (tmp_path / f).write_text("別人的", encoding="utf-8")
    (tmp_path / "library").mkdir()
    r = subprocess.run(["node", ROOT / "tools/build-skill.mjs", tmp_path], capture_output=True)
    check("檔名剛好一樣也不清掉", r.returncode != 0 and (tmp_path / "SKILL.md").exists())
    r = subprocess.run(["node", ROOT / "tools/build-skill.mjs", skill], capture_output=True)
    check("自己產生的可以重做", r.returncode == 0, r.stderr)


def test_copy_keeps_changed_files(skill, tmp_path):
    first = run(skill, "copy", "select", "--to", tmp_path)
    check("第一次直接放進去", "components/select.js" in first, first)
    check("帶上明暗，預設淺色", "--curio-scheme:light" in first, first)
    dark = run(skill, "copy", "select", "--to", tmp_path, "--scheme", "dark")
    check("深色頁", "--curio-scheme:dark" in dark, dark)
    check("一樣的檔案可以再放一次", run(skill, "copy", "select", "--to", tmp_path) == first)
    mine = tmp_path / "components/select.js"
    mine.write_text("改過的", encoding="utf-8")
    (tmp_path / "components/ui.js").unlink()
    out = run(skill, "copy", "select", "--to", tmp_path)
    check("說出哪個檔案", "select.js" in out and "--force" in out, out)
    check("一個檔案都沒動", mine.read_text(encoding="utf-8") == "改過的" and not (tmp_path / "components/ui.js").exists())  # fmt: skip
    run(skill, "copy", "select", "--to", tmp_path, "--force")
    check("加上 --force 才蓋掉", mine.read_text(encoding="utf-8") != "改過的")


def test_bundle_keeps_other_files(skill, tmp_path):
    out = tmp_path / "app.js"
    out.write_text("我的程式", encoding="utf-8")
    check("不是自己產生的就停下來", "--force" in run(skill, "bundle", "select", "--out", out))
    check("內容還在", out.read_text(encoding="utf-8") == "我的程式")
    run(skill, "bundle", "select", "--out", out, "--force")
    check("合併檔可以直接重做", "KB" in run(skill, "bundle", "select", "table", "--out", out))
