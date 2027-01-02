"""發布用的 zip：解壓到別的地方、用最低版本的 Python，照樣能用。"""

import json
import os
import re
import shutil
import subprocess
import zipfile

import pytest
from conftest import ROOT
from support import check

TAG = "v9.8.7"
PAGE = "<!doctype html><html lang=zh-Hant><meta name=viewport content='width=device-width'><title>菜單</title><h1>今日菜單</h1><p>{}</p></html>"


@pytest.fixture(scope="session")
def old_python(tmp_path_factory):
    """skill 說明寫的最低版本；沒有裝的話 uv 會下載。"""
    ask = ["uv", "run", "--no-project", "--python", "3.10", "python", "-c", "import sys; print(sys.executable, *sys.version_info[:2])"]  # fmt: skip
    r = subprocess.run(ask, cwd=tmp_path_factory.mktemp("py"), capture_output=True, text=True, check=True)  # fmt: skip
    path, *version = r.stdout.split()
    check("真的是 3.10", version == ["3", "10"], r.stdout)
    return path


@pytest.fixture(scope="session")
def archive(tmp_path_factory):
    out = tmp_path_factory.mktemp("release")
    subprocess.run([ROOT / "tools/pack-skill.sh", TAG, out], check=True, capture_output=True)
    return out / f"curiobox-skill-{TAG}.zip"


@pytest.fixture
def installed(archive, tmp_path, old_python, browser):
    """像安裝程式一樣解壓到空資料夾；回傳 skill 資料夾與執行指令的函式。"""
    with zipfile.ZipFile(archive) as z:
        z.extractall(tmp_path / "skills")
    home, work = tmp_path / "home", tmp_path / "work"
    home.mkdir()
    work.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": str(home),
        "USERPROFILE": str(home),
        "PYTHONUTF8": "1",
    }
    # 有的 Linux 不讓 Playwright 下載的 Chromium 啟用沙箱，所以系統有裝就用系統的
    if not shutil.which("google-chrome"):
        env["CURIOBOX_CHROME"] = browser.browser_type.executable_path
    skill = tmp_path / "skills/curiobox"

    def run(*words, ok=(0,)):
        r = subprocess.run([old_python, skill / "scripts/curiobox.py", *words], cwd=work, env=env, capture_output=True, text=True, encoding="utf-8")  # fmt: skip
        check(
            f"{words[0]} 跑得完", r.returncode in ok and r.stdout, r.stdout[-300:] + r.stderr[-600:]
        )
        return r.stdout

    return skill, work, home, run


def files(folder):
    return {p.relative_to(folder).as_posix(): p.read_bytes() for p in folder.rglob("*") if p.is_file()}  # fmt: skip


def test_zip_is_one_clean_folder(archive):
    with zipfile.ZipFile(archive) as z:
        names = [n for n in z.namelist() if not n.endswith("/")]
        doc = z.read("curiobox/SKILL.md").decode()
        index = json.loads(z.read("curiobox/index.json"))
        mine = [n for n in names if str(ROOT).encode() in z.read(n)]
    check("最上層只有 curiobox/", {n.split("/")[0] for n in names} == {"curiobox"})
    check("沒有夾帶暫存檔", not [n for n in names if "__pycache__" in n or n.endswith(".pyc")])
    check("沒有留下空格", not re.findall(r"\{\{.*?\}\}", doc), re.findall(r"\{\{.*?\}\}", doc))
    check("看得到版本", f"版本是 {TAG}" in doc and index["version"] == TAG)
    check("沒有寫進這台電腦的路徑", not mine, mine)


def test_every_command_works_on_its_own(installed):
    skill, work, home, run = installed
    before = files(skill)
    check("說得出版本", run("--version").strip() == TAG)
    check("search", "calendar" in run("search", "日期"))
    check("info", "daylist" in run("info", "daylist"))
    check("copy", "components/select.js" in run("copy", "select", "button:industrial", "--to", "app"))  # fmt: skip
    check("檔案真的有", (work / "app/components/select.js").stat().st_size > 1000)
    run("bundle", "select", "--out", "curio.js")
    check("bundle 語法正確", subprocess.run(["node", "--check", work / "curio.js"]).returncode == 0)
    for words in (["look", "button"], ["style", "swiss"], ["palette", "cobalt"], ["motion", "layout"], ["pick", "日期"], ["rule", "圓角"], ["fit", "donut"], ["purpose"], ["tell", "--mine"]):  # fmt: skip
        check(words[0], run(*words).strip())
    (work / "old.html").write_text(PAGE.format("咖啡 120 元"), encoding="utf-8")
    (work / "new.html").write_text(PAGE.format("咖啡 150 元"), encoding="utf-8")
    wide = PAGE.format("<span style='display:block;width:900px'>太寬</span>")
    (work / "wide.html").write_text(wide, encoding="utf-8")
    check("check 找得到問題", "橫向捲動" in run("check", "wide.html", ok=(1,)))
    check("keep", "150" in run("keep", "old.html", "new.html", ok=(1,)))
    run("remember", "--style", "swiss", "--palette", "cobalt", "--hero", "置中大標")
    check("紀錄在家目錄", "swiss" in (home / ".curiobox/recent.json").read_text(encoding="utf-8"))
    check("recent", "swiss" in run("recent", "--for", "操作"))
    check("用過以後 skill 資料夾一個檔案都沒變", files(skill) == before, set(files(skill)) ^ set(before))  # fmt: skip


@pytest.mark.parametrize("tag", ["1.2.3", "v1.2", "v1.2.3-beta", "../v1.2.3"])
def test_only_release_tags(tag, tmp_path):
    r = subprocess.run([ROOT / "tools/pack-skill.sh", tag, tmp_path], capture_output=True, text=True)  # fmt: skip
    check("擋下來", r.returncode != 0 and "v1.2.3" in r.stderr, r.stderr)
    check("沒有產生檔案", not list(tmp_path.iterdir()))
