# 框內緩推放大

滑過圖片卡片時，圖片在固定圓角框內柔和推進，可選配灰階轉彩色。

## 適用情境

- 作品縮圖、文章封面、商品卡片列表。
- 避免放大整張卡片，維持格線對齊整潔。

## 實作重點

- 外框設定 `overflow: hidden` 與固定 `aspect-ratio`，防止版面抖動。
- 放大倍率維持在 `1.04` 到 `1.08`，過大會裁掉主體。

## 原生範例

```html
<a class="zoom-card" href="#article">
  <img src="photo.jpg" alt="山霧中的木橋" loading="lazy" />
</a>

<style>
  .zoom-card {
    display: block;
    aspect-ratio: 16 / 10;
    border-radius: 18px;
    overflow: hidden;
    background: #141720;
  }
  .zoom-card > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1),
                filter 420ms ease;
  }
  .zoom-card.is-mono > img { filter: grayscale(1) contrast(1.05); }
  @media (hover: hover) {
    .zoom-card:hover > img { transform: scale(1.06); filter: none; }
  }
  .zoom-card:focus-visible > img { transform: scale(1.06); filter: none; }
  @media (prefers-reduced-motion: reduce) {
    .zoom-card > img { transition: none; transform: none !important; }
  }
</style>
```

## 參數調整

- 一般卡片：`scale(1.05)`、`360ms`。
- 影像展示：加上 `.is-mono` 類別即可呈現黑白轉彩色效果。

## 無障礙與效能

- `img` 搭配 `loading="lazy"` 與外框 `aspect-ratio`，載入前後不跳版。
- 觸控裝置不強制灰階，直接顯示原圖色彩。
