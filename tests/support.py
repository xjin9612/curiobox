"""測試共用的斷言。"""

import pathlib
import re
import time

ZONES = re.findall(
    r"id: '(\w+)'.*?looks: \[([^\]]*)\]",
    (pathlib.Path(__file__).resolve().parent.parent / "looks/index.js").read_text(encoding="utf-8"),
    re.S,
)
# 每一區有哪些款式：{"button": ["nightglass", …], …}
LOOKS = {zone: re.findall(r"'(\w+)'", names) for zone, names in ZONES}


def check(name, cond, got="", timeout=3.0):
    """cond 是函式時重試到成立或逾時；got 是失敗時顯示的實際值。"""
    end = time.monotonic() + timeout
    while not (cond() if callable(cond) else cond):
        if not callable(cond) or time.monotonic() > end:
            raise AssertionError(f"{name}：{got() if callable(got) else got!r}")
        time.sleep(0.05)
