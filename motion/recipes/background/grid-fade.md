# 邊緣淡出方格底

純 CSS 繪製細緻方格背景，並用徑向遮罩向四周自然隱沒。

## 適用情境

- 開發者工具首屏、儀表板區塊底紋、技術文件封面。
- 不需要任何 JS 或圖片請求。

## 實作重點

- 透過兩條垂直與水平的 `linear-gradient` 重複鋪出格線。
- 用 `mask-image: radial-gradient(...)` 讓格線只集中在視覺焦點區域。
- 加上 `pointer-events: none` 與 `aria-hidden="true"`，確保不擋住點擊事件。

## 原生範例

```html
<section class="grid-hero">
  <div class="grid-bg" aria-hidden="true"></div>
  <h1>清楚克制的方格底紋</h1>
</section>

<style>
  .grid-hero {
    position: relative;
    isolation: isolate;
    min-height: 320px;
    display: grid;
    place-items: center;
    background: #0c0d10;
    color: #f3f5f9;
    overflow: clip;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    --grid-size: 40px;
    --grid-color: rgb(255 255 255 / 0.08);
    background-image:
      linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
      linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px);
    background-size: var(--grid-size) var(--grid-size);
    -webkit-mask-image: radial-gradient(ellipse 70% 65% at 50% 45%, #000 20%, transparent 100%);
    mask-image: radial-gradient(ellipse 70% 65% at 50% 45%, #000 20%, transparent 100%);
  }
</style>
```

## 參數調整

- 細密製圖感：`--grid-size: 24px`，透明度 `0.06`。
- 寬敞展示感：`--grid-size: 56px`，透明度 `0.1`。
- 淺色背景改用 `rgb(15 23 42 / 0.07)` 維持低干擾對比。

## 無障礙與效能

- 純靜態合成層，無重繪與 CPU 負擔。
- 控制格線透明度不超過 `0.12`，避免影響內文可讀性。
