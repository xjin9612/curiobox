# 游標點陣發亮

底層鋪暗點陣，上層疊亮點陣，透過 CSS 徑向遮罩只點亮游標周圍。

## 適用情境

- 首屏互動底紋、產品介紹區塊背景。
- 不需要逐點建立 DOM 或跑 Canvas 迴圈。

## 實作重點

- 兩層 `radial-gradient` 點陣疊加，上層使用 `mask-image: radial-gradient(...)` 跟隨 `--mx` 與 `--my`。
- 透過 `requestAnimationFrame` 節流 `pointermove`，只更新兩個 CSS 變數。
- 觸控或減少動態裝置隱藏亮層，保留安靜的暗點陣。

## 原生範例

```html
<section class="dot-stage">
  <h2>移動游標點亮點陣</h2>
</section>

<style>
  .dot-stage {
    position: relative;
    isolation: isolate;
    min-height: 300px;
    display: grid;
    place-items: center;
    background: #0b0d12;
    color: #f3f5f9;
    overflow: clip;
    --mx: 50%;
    --my: 50%;
  }
  .dot-stage::before,
  .dot-stage::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-size: 24px 24px;
  }
  .dot-stage::before {
    background-image: radial-gradient(rgb(255 255 255 / 0.14) 1px, transparent 1.2px);
  }
  .dot-stage::after {
    background-image: radial-gradient(#8ab8ff 1.35px, transparent 1.6px);
    opacity: 0;
    transition: opacity 260ms ease;
    -webkit-mask-image: radial-gradient(150px circle at var(--mx) var(--my), #000, transparent 78%);
    mask-image: radial-gradient(150px circle at var(--mx) var(--my), #000, transparent 78%);
  }
  .dot-stage.is-hover::after { opacity: 1; }
  @media (hover: none), (prefers-reduced-motion: reduce) {
    .dot-stage::after { display: none; }
  }
</style>

<script>
  document.querySelectorAll('.dot-stage').forEach((stage) => {
    let raf = 0, x = 0, y = 0;
    stage.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') stage.classList.add('is-hover');
    });
    stage.addEventListener('pointerleave', () => stage.classList.remove('is-hover'));
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        stage.style.setProperty('--mx', `${x}px`);
        stage.style.setProperty('--my', `${y}px`);
      });
    }, { passive: true });
  });
</script>
```

## 參數調整

- 光圈大小：調整 `150px` 為 `100px`（聚焦）或 `240px`（柔和）。
- 點距：`background-size: 20px 20px` 較密，`32px` 較疏。

## 無障礙與效能

- 背景層標記 `pointer-events: none`，不攔截內部連結與按鈕。
- 每幀最多更新一次座標，不觸發重排。
