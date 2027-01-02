"""接續變形：東西從來源長出來、縮回去；中途反悔從當下的樣子折返。"""

import itertools

import pytest
from support import check

FRAMES = """(n) => new Promise(done => { const out = [], tick = () => { out.push(window.shape()); out.length < n ? requestAnimationFrame(tick) : done(out); }; requestAnimationFrame(tick); })"""
# 看得到的範圍：原本的框扣掉 clip-path 裁掉的部分
SHAPE = """(host, part) => { window.shape = () => { const n = host.shadowRoot.querySelector(part), r = n.getBoundingClientRect(), m = (n.style.clipPath.match(/inset\\(([^r)]*)/)?.[1] || '0').trim().split(/\\s+/).map(parseFloat), s = r.width / n.offsetWidth || 1;
  const [t, x = t, b = t, l = x] = m.map(v => Math.max(0, v) * s); return { left: r.left + l, top: r.top + t, width: r.width - l - x, height: r.height - t - b, seen: +getComputedStyle(n).opacity > 0 }; }; }"""
CASES = [
    ("dialog", ".o .b", "dialog", "dialog"),
    ("expand", ".k >> nth=0", "dialog", "dialog"),
    ("lightbox", ".g button >> nth=0", ".v", "dialog"),
    ("menu", ".k", ".m", ".m"),
]


@pytest.fixture
def stage(open_page, site):
    def open_(name, reduced=None):
        page = open_page(viewport={"width": 900, "height": 700}, reduced_motion=reduced)
        body = (
            "<!doctype html><meta charset=utf-8><style>body{margin:24px;background:#10131c}</style>"
            + "".join(
                f"<script src={s}></script>"
                for s in ("effects/core.js", "components/ui.js", f"components/{name}.js")
            )
            + f"<curio-{name}></curio-{name}>"
        )
        page.route("**/_m.html", lambda r: r.fulfill(body=body, content_type="text/html"))
        page.goto(f"{site}/_m.html")
        page.wait_for_timeout(300)
        return page, page.locator(f"curio-{name}")

    return open_


def is_open(host, part):
    return host.locator(part).evaluate("e => e.matches(':popover-open') || !!e.open")


@pytest.mark.parametrize(("name", "source", "part", "layer"), CASES)
def test_grows_from_its_source(stage, name, source, part, layer):
    page, host = stage(name)
    src = host.locator(source)
    a = src.bounding_box()
    host.evaluate(SHAPE, part)
    src.evaluate(
        f"(e) => {{ window.log = ({FRAMES})(50); e.dispatchEvent(new PointerEvent('pointerdown', {{ bubbles: true, composed: true, pointerType: 'touch' }})); e.click(); }}"
    )
    log = page.evaluate("window.log")
    first, last = log[0], log[-1]
    check("一開始在來源的位置", abs(first["left"] - a["x"]) < 40, (first, a))
    check(
        "一開始和來源差不多大",
        first["width"] < a["width"] * 1.5 and first["height"] < a["height"] * 1.7,
        (first, a),
    )
    check("最後長大", last["height"] > a["height"] * 1.4, (last, a))
    jump = max(abs(q["width"] - p["width"]) / last["width"] for p, q in itertools.pairwise(log))
    check("中間沒有一格跳過大半", jump < 0.62, jump)
    left = host.locator(part)
    check("走完不留下過程的樣式", lambda: "clip-path" not in (left.get_attribute("style") or ""))
    page.keyboard.press("Escape")
    check("關得起來", lambda: not is_open(host, layer))
    check("來源放回來", lambda: src.is_visible())
    check("焦點回到來源", lambda: src.evaluate("e => e.getRootNode().activeElement === e"))


@pytest.mark.parametrize(("name", "source", "part", "layer"), CASES[:1] + CASES[3:])
def test_turns_back_midway(stage, name, source, part, layer):
    """還在長大時點外面，要從當下的大小縮回去，不能先跳到全開。"""
    page, host = stage(name)
    host.evaluate(SHAPE, part)
    host.locator(source).evaluate("e => e.click()")
    page.wait_for_timeout(70)
    page.evaluate(
        f"""() => {{ window.log = null; addEventListener('pointerdown', async () => {{ window.full = document.querySelector('curio-{name}').shadowRoot.querySelector('{part}').offsetHeight; const was = window.shape(), next = await ({FRAMES})(6); window.log = [was, ...next]; }}, {{ once: true }}); }}"""
    )
    page.mouse.click(880, 680)
    page.wait_for_function("window.log")
    full = page.evaluate("window.full")
    # 電腦忙的時候，六格之內可能已經關上；收尾那一格尺寸回到全開，但已經透明
    log = [f for f in page.evaluate("window.log") if f["height"] and f["seen"]]
    check(
        "沒有跳到全開",
        all(abs(q["height"] - p["height"]) < full * 0.5 for p, q in itertools.pairwise(log)),
        log,
    )
    check("最後關上", lambda: not is_open(host, layer))
    check(
        "樣式清乾淨", lambda: "clip-path" not in (host.locator(part).get_attribute("style") or "")
    )


def test_reopen_while_closing(stage):
    page, host = stage("dialog")
    b = host.locator(".o .b")
    r = b.bounding_box()
    b.click()
    page.wait_for_timeout(700)
    host.locator("dialog").evaluate(
        "e => e.dispatchEvent(new Event('cancel', { cancelable: true }))"
    )
    page.mouse.click(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
    page.wait_for_timeout(800)
    check("縮回去的途中再按一次就又打開", is_open(host, "dialog"))
    check(
        "內容看得到",
        lambda: host.locator("form").evaluate("e => +getComputedStyle(e).opacity") == 1,
        lambda: host.locator("dialog").get_attribute("style"),
    )


@pytest.mark.parametrize(("name", "source", "part", "layer"), CASES)
def test_reduced_motion_is_instant(stage, name, source, part, layer):
    page, host = stage(name, "reduce")
    host.locator(source).click()
    page.wait_for_timeout(60)
    check("直接打開", is_open(host, layer))
    check("沒有過程的樣式", "clip-path" not in (host.locator(part).get_attribute("style") or ""))
    page.keyboard.press("Escape")
    check("直接關上", lambda: not is_open(host, layer))
    check("來源還在", lambda: host.locator(source).is_visible())


def test_source_removed_while_open(stage):
    page, host = stage("expand")
    host.locator(".k >> nth=1").click()
    page.wait_for_timeout(500)
    host.evaluate("e => e.shadowRoot.querySelectorAll('.k')[1].remove()")
    page.keyboard.press("Escape")
    check("來源不見了也關得起來", lambda: not is_open(host, "dialog"))


def test_lightbox_returns_to_the_picture_on_show(stage):
    page, host = stage("lightbox")
    host.locator(".g button >> nth=0").click()
    page.wait_for_timeout(600)
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Escape")
    second = host.locator(".g button >> nth=1")
    check("焦點在換到的那張", lambda: second.evaluate("e => e.getRootNode().activeElement === e"))
    check("縮圖都在", lambda: host.locator(".g button:visible").count() == 3)


def test_keyboard_skips_the_motion(stage):
    page, host = stage("dialog")
    b = host.locator(".o .b")
    b.focus()
    page.keyboard.press("Enter")
    style = host.locator("dialog").evaluate("e => [e.open, e.getAttribute('style') || '']")
    check("鍵盤打開直接到位", style[0] and "clip-path" not in style[1], style)
    page.keyboard.press("Escape")
    check("鍵盤關上也是", not is_open(host, "dialog"))
    check("焦點回到按鈕", lambda: b.evaluate("e => e.getRootNode().activeElement === e"))


def test_grab_the_picture_while_it_is_still_growing(stage):
    page, host = stage("lightbox")
    host.locator(".g button >> nth=0").click()
    page.wait_for_timeout(120)
    r = host.locator(".v").bounding_box()
    x, y = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    a = host.locator(".v").bounding_box()
    page.mouse.move(x, y + 30)
    b = host.locator(".v").bounding_box()
    check("從當下的位置接手，不跳開", abs(b["y"] - a["y"] - 30) < 25, (a, b))
    page.mouse.move(x, y + 170, steps=4)
    page.mouse.up()
    check("往下拖就關上", lambda: not is_open(host, "dialog"))
