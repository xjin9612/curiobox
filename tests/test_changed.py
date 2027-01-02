"""--changed：只跑上次通過之後，依賴的內容有變的測試；看不出影響誰的時候寧可多跑。"""

import os
import shutil
import subprocess
import sys

import pytest
from conftest import ROOT
from support import check

FILES = {
    "a.js": "a",
    "b.js": "b",
    "names.txt": "x y",
    ".github/site.yml": "cp",
    "README.md": "說明",
    "pyproject.toml": "",
    "looks/one.js": "1",
    "tests/conftest.py": """import functools, http.server, pathlib, threading, pytest
pytest_plugins = ["changed"]
HOME = pathlib.Path(__file__).resolve().parent.parent
def pytest_addoption(parser):
    parser.addoption("--part")
    parser.addoption("--times", type=int, default=1)
@pytest.hookimpl(trylast=True)
def pytest_collection_modifyitems(config, items):
    if part := config.getoption("--part"):
        items[:] = items[int(part) - 1 :: 2]
@pytest.fixture(scope="session")
def both(): return [(HOME / f).read_text() for f in ("a.js", "b.js")]
@pytest.fixture(scope="session")
def site():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(HOME))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        yield f"http://127.0.0.1:{server.server_port}"
        server.shutdown()
""",
    "tests/helper.py": "from conftest import HOME\nWORDS = (HOME / 'names.txt').read_text().split()",
    "tests/test_one.py": """import os, subprocess, sys, urllib.request
from conftest import HOME
def test_a(): assert (HOME / "a.js").read_text() != "bad"
def test_b(): assert (HOME / "b.js").read_text() != "bad"
def test_a_then_b():
    for f in ("a.js", "b.js"): assert (HOME / f).read_text() != "bad"
def test_served(site): urllib.request.urlopen(site + "/b.js").read()
def test_relative(): open("a.js").close()
def test_listing(): assert len(list((HOME / "looks").glob("*.js"))) < 9
def test_hidden(): (HOME / ".github/site.yml").read_text()
def test_missing(): assert not (HOME / "later.js").is_file() or open(HOME / "later.js")
def test_none(): pass
def test_other_program(): subprocess.run([sys.executable, "-c", ""], check=True)
""",
    "tests/test_two.py": """import pytest
from helper import WORDS
def test_shared_1(both): pass
def test_shared_2(both): pass
def test_words(): assert len(WORDS) == len(set(WORDS))
@pytest.mark.parametrize("n", [[len(WORDS)]])
def test_param(n): pass
""",
}
OTHER = "test_other_program"


@pytest.fixture
def repo(tmp_path):
    for name, text in FILES.items():
        (tmp_path / name).parent.mkdir(exist_ok=True)
        (tmp_path / name).write_text(text, encoding="utf-8")
    shutil.copy(ROOT / "tests/changed.py", tmp_path / "tests")

    def run(*args, workers="0", **edits):
        for name, text in edits.pop("edit", {}).items():
            if text is None:
                (tmp_path / name).unlink()
            else:
                (tmp_path / name).write_text(text, encoding="utf-8")
        cmd = [sys.executable, "-m", "pytest", "tests", "-v", "-n", workers, *args]
        env = {k: v for k, v in os.environ.items() if not k.startswith("PYTEST_")}
        out = subprocess.run(
            cmd, cwd=tmp_path, capture_output=True, text=True, env=env, start_new_session=True
        )
        ran = {
            w.split("::")[1].split("[")[0]
            for line in out.stdout.splitlines()
            if "PASSED" in line or "FAILED" in line
            for w in line.split()
            if "::" in w
        }
        return ran, f"{out.stdout}{out.stderr}結束碼 {out.returncode}"

    return run


@pytest.mark.parametrize("workers", ["0", "2"])
def test_runs_what_changed_since_it_passed(repo, workers):
    _, out = repo("--changed", workers=workers)
    check("沒有紀錄就全跑", "14／14" in out, out)
    got, out = repo("--changed", workers=workers)
    check("沒有改就不跑，也算成功", got == set() and out.endswith("結束碼 0"), out)
    want = {"test_a", "test_a_then_b", "test_relative", "test_shared_1", "test_shared_2", OTHER}
    got, out = repo("--changed", workers=workers, edit={"a.js": "a2"})
    check("只跑讀過的，另開程序的也跑", got == want, out)
    got, out = repo("--changed", workers=workers)
    check("通過之後不再跑", got == set(), out)


WHICH = [
    ({"README.md": "改"}, set()),
    ({"later.js": ""}, {"test_missing"}),
    ({"b.js": "b2"}, {"test_b", "test_a_then_b", "test_served", "test_shared_1", "test_shared_2"}),
    ({"looks/two.js": ""}, {"test_listing"}),
    ({"looks/one.js": None}, {"test_listing"}),
    ({"looks/one.js": "2"}, set()),
    ({".github/site.yml": "mv"}, {"test_hidden"}),
    ({"names.txt": "x  y"}, set()),
    (
        {"names.txt": "x x"},
        {"test_shared_1", "test_shared_2", "test_words", "test_param"},
    ),
    (
        {"tests/helper.py": FILES["tests/helper.py"] + "\n"},
        {"test_shared_1", "test_shared_2", "test_words", "test_param"},
    ),
    ({"tests/test_new.py": "def test_fresh(): pass"}, {"test_fresh"}),
]


@pytest.mark.parametrize(("edit", "want"), WHICH, ids=[" ".join(e) for e, _ in WHICH])
def test_what_each_kind_of_file_runs(repo, edit, want):
    repo()
    got, out = repo("--changed", edit=edit)
    check("挑到的", got == want | {OTHER}, (sorted(got), out))


@pytest.mark.parametrize("name", ["pyproject.toml", "tests/conftest.py", "tests/changed.py"])
def test_environment_changes_run_everything(repo, tmp_path, name):
    repo()
    _, out = repo("--changed", edit={name: (tmp_path / name).read_text("utf-8") + "\n"})
    check("全跑", "14／14" in out, out)


@pytest.mark.parametrize("workers", ["0", "2"])
def test_failures_run_again(repo, workers):
    """提早失敗的那一次沒讀到後面的檔案，不能當成紀錄。"""
    repo()
    got, out = repo("--changed", "-k", "a_then_b", workers=workers, edit={"a.js": "bad"})
    check("失敗了", got == {"test_a_then_b"} and "1 failed" in out, out)
    got, out = repo(
        "--changed", "-k", "a_then_b", workers=workers, edit={"a.js": "a", "b.js": "bad"}
    )
    check("修好前面、弄壞後面，還是會跑", "1 failed" in out, out)


def test_parts_cover_everything_between_them(repo):
    repo()
    edit = {"a.js": "a2", "b.js": "b2"}
    one, out1 = repo("--changed", "--part", "1", edit=edit)
    two, out2 = repo("--changed", "--part", "2")
    want = {"test_a", "test_b", "test_a_then_b", "test_served", "test_relative", "test_shared_1", "test_shared_2", OTHER}  # fmt: skip
    check("兩份合起來不多不少", one | two == want and not one & two, (out1, out2))
    check("摘要是這一份的數量", f"{len(one)}／7" in out1 and f"{len(two)}／7" in out2, (out1, out2))


def test_failure_before_an_interrupt_is_kept(repo):
    """平行跑到一半中斷，已經失敗的下次還是要跑。"""
    slow = """import os, pathlib, signal, time
def test_bad(): assert not os.path.exists("bad")
def wait(n):
    if not os.path.exists("bad"): return
    pathlib.Path(f"at{n}").touch()
    while n == 2 and not (os.path.exists("at1") and os.path.exists("told")): time.sleep(.01)
    if n == 2: time.sleep(.2); os.killpg(0, signal.SIGINT)
    time.sleep(20)
def test_stop_1(): wait(1)
def test_stop_2(): wait(2)
"""
    # 主程序收到失敗之後才中斷
    told = """
def pytest_runtest_logreport(report):
    import os
    if report.failed and "PYTEST_XDIST_WORKER" not in os.environ: (HOME / "told").touch()
"""
    first = {"tests/test_slow.py": slow, "tests/conftest.py": FILES["tests/conftest.py"] + told}
    repo("-k", "test_bad or test_stop", workers="2", edit=first)
    _, out = repo("-k", "test_bad or test_stop", workers="2", edit={"bad": ""})
    check("先失敗，再被中斷", "1 failed" in out and "KeyboardInterrupt" in out, out)
    got, out = repo("--changed", "-k", "test_bad", edit={"bad": None})
    check("檔案恢復原狀也要再跑", got == {"test_bad"}, out)


def test_no_match_is_not_success(repo):
    _, out = repo("--changed", "-k", "firts")
    check("保留 pytest 的結束碼", out.endswith("結束碼 5"), out)


def test_cannot_repeat(repo):
    _, out = repo("--changed", "--times", "2")
    check("說清楚不能一起用", "不能一起用" in out, out)


def test_works_without_the_cache(repo):
    _, out = repo("-p", "no:cacheprovider")
    check("照常跑完", out.endswith("結束碼 0"), out)
    _, out = repo("--changed", "-p", "no:cacheprovider")
    check("說清楚要有快取", "不能關掉 cacheprovider" in out, out)
