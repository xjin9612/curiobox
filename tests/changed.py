"""只跑受影響的測試：每個測試通過或略過時，記下它依賴的東西當時的內容；加 --changed 時只挑內容變了的。

記的有三種：
- 測試跑的時候讀過的檔案、列過的目錄，以及查過在不在的路徑。頁面的檔案由測試程序裡的 HTTP server 送出，所以瀏覽器載入的也記得到。
- 測試檔、它引入的測試檔，以及這些檔案開頭算好的資料。
- 測試的參數。

另開的程序讀了什麼看不到，那種測試改記整個專案的內容。
"""

import functools
import hashlib
import os
import pathlib
import re
import sys
import threading

import pytest

HOME = pathlib.Path(__file__).resolve().parent.parent
KEY = "curiobox/passed"
SKIP = {
    ".git",
    ".venv",
    ".pytest_cache",
    ".ruff_cache",
    "__pycache__",
    "node_modules",
    "dist",
}
# 測試環境本身，每個測試都依賴
BASE = ["pyproject.toml", "uv.lock", "package.json", "package-lock.json", ".python-version", ".node-version", "tests/changed.py"]  # fmt: skip
ALL = "*"
now = None
shared = {}
seen = {}
isfile, isdir = os.path.isfile, os.path.isdir
busy = threading.local()


def sha(data):
    return hashlib.blake2b(data, digest_size=6).hexdigest()


def state(name):
    """現在的內容：「名稱=指紋」。名稱以 / 結尾的是目錄，只看裡面有哪些名字；以 ? 結尾的只看是檔案、目錄還是不存在；* 是整個專案。"""
    if name == ALL:
        return whole()
    if name.endswith("?"):
        at = str(HOME / name[:-1])
        return f"{name}={'檔' if isfile(at) else '夾' if isdir(at) else '-'}"
    path = HOME / name
    try:
        if name.endswith("/"):
            return f"{name}={sha('/'.join(sorted({*os.listdir(path)} - SKIP)).encode())}"
        st = path.stat()
        if seen.get(name, (0,))[0] != (mark := (st.st_mtime_ns, st.st_size)):
            seen[name] = mark, f"{name}={sha(path.read_bytes())}"
        return seen[name][1]
    except OSError:
        return f"{name}=-"


@functools.cache
def whole():
    every = []
    for at, dirs, files in os.walk(HOME):
        dirs[:] = sorted({*dirs} - SKIP)
        every += [state(os.path.relpath(os.path.join(at, f), HOME)) for f in sorted(files)]
    return f"{ALL}={sha('/'.join(every).encode())}"


def ask(check):
    """查檔案在不在沒有 audit 事件，換掉原本的函式來記。"""

    @functools.wraps(check)
    def asked(path):
        watch("exists", (path,))
        return check(path)

    return asked


def watch(event, args):
    mine = now
    if mine is None or event not in ("open", "exists", "os.scandir", "os.listdir", "subprocess.Popen"):  # fmt: skip
        return
    # 算指紋時自己也會讀檔
    if getattr(busy, "on", False):
        return
    busy.on = True
    try:
        if event == "subprocess.Popen":
            mine.add(whole())
            return
        if isinstance(args[0], int) or (event == "open" and str(args[1] or "r")[0] in "wax"):
            return
        name = os.path.relpath(os.fsdecode(args[0] or "."), HOME).replace(os.sep, "/")
        if name.split("/")[0] != ".." and SKIP.isdisjoint(name.split("/")):
            mine.add(state(name + {"open": "", "exists": "?"}.get(event, "/")))
    finally:
        busy.on = False


def pytest_addoption(parser):
    parser.addoption(
        "--changed", action="store_true", help="只跑上次通過之後，依賴的內容有變的測試"
    )


def pytest_configure(config):
    config.passed, config.failed, config.picked = {}, set(), None
    if config.getoption("--changed") and config.getoption("--times", 1) > 1:
        raise pytest.UsageError("--changed 與 --times 不能一起用")
    if config.getoption("--changed") and not config.pluginmanager.hasplugin("cacheprovider"):
        raise pytest.UsageError("--changed 的紀錄存在 pytest 的快取，不能關掉 cacheprovider")
    config.pluginmanager.register(Results(config))
    sys.addaudithook(watch)
    for name in ("exists", "isfile", "isdir"):
        setattr(os.path, name, ask(getattr(os.path, name)))


@pytest.hookimpl(wrapper=True)
def pytest_fixture_setup(fixturedef):
    """整輪共用的東西只準備一次，讀過的檔案要算給每個用到它的測試。"""
    global now
    if fixturedef.scope == "function":
        return (yield)
    outer, now = now, set()
    try:
        return (yield)
    finally:
        # 瀏覽器本身也是另開的程序，但它讀的檔案都經過 HTTP server
        if fixturedef.argname != "browser":
            shared[fixturedef.argname] = shared.get(fixturedef.argname, set()) | now
        now = outer


def plain(v):
    """資料的寫法；函式、模組這類不是資料的只留型別。"""
    if isinstance(v, dict):
        return [[plain(k), plain(x)] for k, x in v.items()]
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    if isinstance(v, (set, frozenset)):
        return sorted(repr(plain(x)) for x in v)
    if isinstance(v, re.Pattern):
        return v.pattern, v.flags
    return repr(v) if isinstance(v, (str, bytes, int, float, pathlib.PurePath, type(None))) else type(v).__name__  # fmt: skip


@functools.cache
def module(name):
    """測試檔的原始碼，加上開頭算好的資料。"""
    m = sys.modules.get(name)
    data = {k: v for k, v in vars(m).items() if not k.startswith("__")} if m else {}
    return f":{state(f'tests/{name}.py')}+{sha(repr(plain(data)).encode())}"


@functools.cache
def imports(name):
    """這個測試檔用到哪些測試檔，包含隔著別的檔案用到的。conftest.py 每個都用到。"""
    found, todo = set(), ["conftest", name]
    while todo:
        if (stem := todo.pop()) in found or not (HOME / f"tests/{stem}.py").exists():
            continue
        found.add(stem)
        text = (HOME / f"tests/{stem}.py").read_text(encoding="utf-8")
        todo += re.findall(r"^\s*(?:from|import) (\w+)", text, re.M)
    return found


def own(item):
    params = item.callspec.params if hasattr(item, "callspec") else {}
    return {*map(module, imports(item.path.stem)), f":()={sha(repr(plain(params)).encode())}"}


class Results:
    """平行執行時主程序也收得到每個結果，中途按 Ctrl-C 之前的失敗不會漏掉。"""

    def __init__(self, config):
        self.config = config

    def pytest_runtest_logreport(self, report):
        if report.failed:
            self.config.failed.add(report.nodeid)


@pytest.hookimpl(wrapper=True)
def pytest_runtest_protocol(item):
    global now
    now, done = set(), False
    try:
        result = yield
        done = True
        return result
    finally:
        mine, now = now, None
        # 中途按 Ctrl-C 的沒有結果，沿用之前的紀錄
        if done:
            for name in item.fixturenames:
                mine |= shared.get(name, set())
            item.config.passed[item.nodeid] = sorted(mine | item.config.own[item.nodeid])


def stale(was, mine):
    """was 是上次通過時記的，mine 是測試自己現在的樣子。"""
    return was is None or {w for w in was if w[0] == ":"} != mine or any(w != state(w.rpartition("=")[0]) for w in was if w[0] != ":")  # fmt: skip


@pytest.hookimpl(wrapper=True, tryfirst=True)
def pytest_collection_modifyitems(config, items):
    # 排在 -k、--part 都挑完之後
    result = yield
    base = {state(name) for name in BASE}
    config.own = {i.nodeid: own(i) for i in items}
    if config.getoption("--changed"):
        # 平行執行時由主程序保管，子程序讀同一份快取
        was = unpack(config.cache.get(KEY, None))
        keep = {i.nodeid for i in items if stale(was.get(i.nodeid), config.own[i.nodeid])}
        config.picked = len(keep), len(items)
        config.hook.pytest_deselected(items=[i for i in items if i.nodeid not in keep])
        items[:] = [i for i in items if i.nodeid in keep]
    for mine in config.own.values():
        mine |= base
    return result


def pack(tests):
    files = sorted({f for r in tests.values() for f in r})
    at = {f: i for i, f in enumerate(files)}
    return {"files": files, "tests": {t: [at[f] for f in r] for t, r in tests.items()}}


def unpack(saved):
    return {t: [saved["files"][i] for i in r] for t, r in saved["tests"].items()} if saved else {}


@pytest.hookimpl(optionalhook=True)
def pytest_testnodedown(node):
    out = getattr(node, "workeroutput", {})
    node.config.passed |= unpack(out.get("passed"))
    node.config.picked = out.get("picked") or node.config.picked


@pytest.hookimpl(trylast=True)
def pytest_sessionfinish(session):
    config = session.config
    # 內容都沒變也算成功，才接得上 && 後面的指令
    if config.picked and config.picked[1] and not config.picked[0] and session.exitstatus == pytest.ExitCode.NO_TESTS_COLLECTED:  # fmt: skip
        session.exitstatus = pytest.ExitCode.OK
    if hasattr(config, "workeroutput"):
        config.workeroutput |= {"passed": pack(config.passed), "picked": config.picked}  # fmt: skip


@pytest.hookimpl(trylast=True)
def pytest_unconfigure(config):
    if (
        not hasattr(config, "cache")
        or hasattr(config, "workeroutput")
        or not (config.passed or config.failed)
        or config.getoption("--times", 1) > 1
    ):
        return
    every = unpack(config.cache.get(KEY, None)) | config.passed
    # 沒通過的不留紀錄，下次一定再跑
    config.cache.set(KEY, pack({t: r for t, r in every.items() if t not in config.failed and (HOME / t.split("::")[0]).exists()}))  # fmt: skip


def pytest_terminal_summary(terminalreporter, config):
    if config.picked:
        n, total = config.picked
        terminalreporter.line(f"依賴的內容有變的測試：{n}／{total}")
