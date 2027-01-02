# 雙層視差捲動

背景與前景隨捲動以不同速度位移，優先使用 CSS 捲動時間軸並保留 JS 備援。

## 適用情境

- 主視覺插畫層、大背景裝飾與標題文字之間的景深層次。
- 不適合套在需要點擊對齊的密集表單或表格。

## 實作重點

- 支援 `animation-timeline: view()` 的瀏覽器完全交給合成執行緒運作。
- 不支援時透過 `requestAnimationFrame` + `{ passive: true }` 計算位移。
- 位移幅度維持克制，避免文字跑出區塊或遮擋其他元素。

## 原生範例

```html
<section class="parallax-box">
  <div class="parallax-layer" data-speed="-0.18" aria-hidden="true"></div>
  <div class="parallax-layer parallax-fg" data-speed="0.08">
    <h2>視差景深層</h2>
  </div>
</section>

<style>
  .parallax-box {
    position: relative;
    min-height: 380px;
    display: grid;
    place-items: center;
    overflow: clip;
    border-radius: 24px;
    background: #10131c;
  }
  .parallax-layer {
    will-change: transform;
  }
  .parallax-box > .parallax-layer:first-child {
    position: absolute;
    inset: -16%;
    background: radial-gradient(circle at 35% 40%, #3b5ccc, transparent 55%),
                radial-gradient(circle at 70% 65%, #b84a86, transparent 50%);
    opacity: 0.7;
  }
  .parallax-fg { position: relative; z-index: 1; }
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .parallax-box > .parallax-layer:first-child {
        animation: drift-bg linear both;
        animation-timeline: view();
      }
      @keyframes drift-bg {
        from { transform: translateY(-10%); }
        to { transform: translateY(10%); }
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .parallax-layer { transform: none !important; animation: none !important; }
  }
</style>

<script>
  const nativeScroll = CSS.supports('animation-timeline', 'view()');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!nativeScroll && !reduce) {
    const layers = [...document.querySelectorAll('.parallax-layer[data-speed]')];
    let raf = 0;
    const render = () => {
      raf = 0;
      const mid = innerHeight / 2;
      for (const el of layers) {
        const r = el.parentElement.getBoundingClientRect();
        const delta = r.top + r.height / 2 - mid;
        el.style.transform = `translate3d(0, ${(delta * Number(el.dataset.speed)).toFixed(1)}px, 0)`;
      }
    };
    const ask = () => { raf ||= requestAnimationFrame(render); };
    render();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask, { passive: true });
  }
</script>
```

## 參數調整

- 背景層速率建議 `-0.12` 到 `-0.22`；前景層不超過 `0.1`。
- 背景層需放大至 `inset: -16%`，位移時才不會露出底色空邊。

## 無障礙與效能

- 使用 `prefers-reduced-motion` 完全關閉視差位移。
- 不需要對整頁使用 `scroll-behavior` 模擬或劫持滾輪事件。
