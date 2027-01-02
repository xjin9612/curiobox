# 連結底線展繪

純 CSS 連結懸停效果，提供左進右出、中央展開與螢光底色三種變體。

## 適用情境

- 導覽列文字連結、文章內文參考連結、頁尾清單。
- 避免對多行正文連結使用 `scaleX` 偽元素，多行時請改用 `background-size`。

## 實作重點

- 使用 `background-image: linear-gradient(...)` 搭配 `background-size` 過渡，可自然支援跨行折行。
- 懸停效果統一包在 `@media (hover: hover)` 中，避免手機點擊後殘留懸停狀態。

## 原生範例

```html
<nav class="link-demo">
  <a class="ul-slide" href="#a">左進右出底線</a>
  <a class="ul-center" href="#b">中央展開底線</a>
  <a class="ul-mark" href="#c">螢光底色填滿</a>
</nav>

<style>
  .link-demo { display: flex; flex-wrap: wrap; gap: 24px; }
  .link-demo a {
    color: inherit;
    text-decoration: none;
    padding-bottom: 3px;
    background-repeat: no-repeat;
    transition: background-size 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .ul-slide {
    background-image: linear-gradient(currentColor, currentColor);
    background-position: 0 100%;
    background-size: 0% 2px;
  }
  .ul-center {
    background-image: linear-gradient(currentColor, currentColor);
    background-position: 50% 100%;
    background-size: 0% 2px;
  }
  .ul-mark {
    padding: 2px 4px;
    background-image: linear-gradient(rgb(138 184 255 / 0.35), rgb(138 184 255 / 0.35));
    background-position: 0 100%;
    background-size: 100% 3px;
  }
  @media (hover: hover) {
    .ul-slide:hover, .ul-center:hover { background-size: 100% 2px; }
    .ul-mark:hover { background-size: 100% 100%; }
  }
  .ul-slide:focus-visible, .ul-center:focus-visible { background-size: 100% 2px; }
  .ul-mark:focus-visible { background-size: 100% 100%; }
  @media (prefers-reduced-motion: reduce) {
    .link-demo a { transition: none; }
  }
</style>
```

## 參數調整

- 底線粗細建議 `1.5px` 到 `2px`；時長 `220ms` 到 `300ms`。
- 若需要「左進右出」切換方向，可搭配 `::after` 與 `transform-origin` 切換。

## 無障礙與效能

- 正文內連結在未懸停時仍需有底線或足夠視覺區別，不可只靠顏色。
- `:focus-visible` 同步套用展開樣式。
