# 描邊字橫向填滿

空心描邊標題在懸停或聚焦時，實心色彩由左側平滑填滿整個字面。

## 適用情境

- 大尺寸展示標題、章節連結、海報式選單項目（字級建議 ≥ 32px）。
- 不適合小字級正文，描邊會破壞筆畫可讀性。

## 實作重點

- 使用 `-webkit-text-stroke` 繪製外框，搭配 `background-clip: text` 與 `background-size` 橫向掃滿。
- 預設 `color: transparent` 但在不支援 `background-clip: text` 的環境仍透過 `@supports` 保留實色。

## 原生範例

```html
<a class="outline-link" href="#showcase">原生設計</a>

<style>
  .outline-link {
    display: inline-block;
    font-size: clamp(2rem, 6vw, 4rem);
    font-weight: 800;
    line-height: 1.1;
    text-decoration: none;
    color: #f3f5f9;
  }
  @supports (-webkit-background-clip: text) and (-webkit-text-stroke: 1px #fff) {
    .outline-link {
      color: transparent;
      -webkit-text-stroke: 1.5px rgb(243 245 249 / 0.85);
      background-image: linear-gradient(#f3f5f9, #f3f5f9);
      background-repeat: no-repeat;
      background-position: 0 0;
      background-size: 0% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      transition: background-size 380ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @media (hover: hover) {
      .outline-link:hover { background-size: 100% 100%; }
    }
    .outline-link:focus-visible { background-size: 100% 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .outline-link { transition: none; }
  }
</style>
```

## 參數調整

- 描邊粗細：`1px` 到 `2px` 最適合粗體字；細體字容易顯得模糊。
- 填色方向改為由下往上只需將 `background-size` 改為 `100% 0%` 到 `100% 100%`。

## 無障礙與效能

- 以 `@supports` 漸進增強，確保舊環境文字不會變成看不見的透明字。
- 選色時確認描邊與背景具備足夠對比。
