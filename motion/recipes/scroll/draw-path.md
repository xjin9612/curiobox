# 隨捲動描繪路徑

利用 SVG `pathLength="1"` 與 `stroke-dashoffset` 隨捲動進度逐步畫出線條。

## 適用情境

- 時間軸主幹、產品流程路線、章節裝飾線條。
- 往回捲動時線條會自然收回。

## 實作重點

- 在 `<path>` 加上 `pathLength="1"`，CSS 不必再用 JS 量測 `getTotalLength()`。
- 設定 `stroke-dasharray: 1` 與 `stroke-dashoffset: calc(1 - var(--p))`。

## 原生範例

```html
<section class="path-band">
  <svg class="path-svg" viewBox="0 0 200 400" aria-hidden="true">
    <path class="path-base" pathLength="1"
          d="M100 16 C40 90, 160 140, 100 210 C40 280, 160 320, 100 384" />
    <path class="path-draw" pathLength="1"
          d="M100 16 C40 90, 160 140, 100 210 C40 280, 160 320, 100 384" />
  </svg>
</section>

<style>
  .path-band {
    min-height: 150svh;
    display: grid;
    place-items: center;
  }
  .path-svg {
    width: min(260px, 70vw);
    height: auto;
    fill: none;
    stroke-width: 4;
    stroke-linecap: round;
  }
  .path-base { stroke: rgb(255 255 255 / 0.14); }
  .path-draw {
    --p: 0;
    stroke: #8ab8ff;
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - var(--p));
  }
  @media (prefers-reduced-motion: reduce) {
    .path-draw { --p: 1; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.path-band').forEach((band) => {
    const draw = band.querySelector('.path-draw');
    let raf = 0;
    const render = () => {
      raf = 0;
      if (reduce.matches) { draw.style.setProperty('--p', '1'); return; }
      const r = band.getBoundingClientRect();
      const span = r.height + innerHeight * 0.4;
      const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / span));
      draw.style.setProperty('--p', p.toFixed(3));
    };
    render();
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(render); }, { passive: true });
    addEventListener('resize', render, { passive: true });
  });
</script>
```

## 參數調整

- 希望線條提早畫完，將 `span` 係數縮小至 `r.height * 0.85`。
- 若需同步標記起訖點，在線條底層補上靜態底線 `path-base`。

## 無障礙與效能

- 裝飾路徑標記 `aria-hidden="true"`。
- 減少動態時直接顯示完整路徑（`--p: 1`）。
