# 整頁節奏停靠

捲動停止於章節邊緣附近時溫和對齊，不鎖死自由捲動與長內容閱讀。

## 適用情境

- 結構清晰的簡報型落地頁、分幕產品故事。
- 若段落高度高於一個視窗，避免使用 `mandatory`。

## 實作重點

- 優先使用 `scroll-snap-type: y proximity` 而非 `mandatory`，讓使用者可以停在任何長段落中間。
- 配合 `scroll-padding-top` 避開固定頁首。

## 原生範例

```html
<div class="snap-scroller">
  <section class="snap-panel">第一幕</section>
  <section class="snap-panel">第二幕</section>
  <section class="snap-panel">第三幕</section>
</div>

<style>
  .snap-scroller {
    height: 100svh;
    overflow-y: auto;
    scroll-snap-type: y proximity;
    scroll-padding-top: 64px;
    overscroll-behavior-y: contain;
  }
  .snap-panel {
    min-height: 100svh;
    scroll-snap-align: start;
    display: grid;
    place-items: center;
    padding: 32px;
    border-bottom: 1px solid rgb(255 255 255 / 0.1);
  }
  @media (prefers-reduced-motion: reduce) {
    .snap-scroller { scroll-snap-type: none; }
  }
</style>
```

## 參數調整

- 短卡片式投影片可改用 `mandatory`。
- 含固定頂欄時，將 `scroll-padding-top` 設為頂欄實際高度。

## 無障礙與效能

- 使用 `proximity` 可確保使用者在任何螢幕高度都能自由閱讀長內容。
- 純 CSS 運作，無須任何 JS 滾輪監聽。
