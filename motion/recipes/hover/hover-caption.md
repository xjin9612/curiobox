# 圖說滑升與觸控常駐

桌機滑過圖片時從下緣滑升圖說，觸控裝置改為常駐顯示以確保資訊不遺漏。

## 適用情境

- 攝影藝廊、專案縮圖卡片、簡短標題與分類標籤疊加。
- 若圖說是關鍵操作說明，不要藏在 hover 裡。

## 實作重點

- 底部加上半透明漸層遮罩，確保白字在任何亮色照片上仍維持 `4.5:1` 對比。
- 用 `@media (hover: hover) and (pointer: fine)` 隔離隱藏狀態，觸控螢幕預設完全可見。

## 原生範例

```html
<figure class="cap-card">
  <img src="cover.jpg" alt="海港黃昏" loading="lazy" />
  <figcaption>
    <strong>海港黃昏</strong>
    <span>攝影集・2026</span>
  </figcaption>
</figure>

<style>
  .cap-card {
    position: relative;
    margin: 0;
    aspect-ratio: 4 / 3;
    border-radius: 18px;
    overflow: hidden;
    background: #141720;
  }
  .cap-card > img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .cap-card > figcaption {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    padding: 36px 16px 14px;
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 2px;
    background: linear-gradient(transparent, rgb(8 10 16 / 0.82));
  }
  .cap-card > figcaption span { font-size: 0.875rem; color: #dbe2ee; }
  @media (hover: hover) and (pointer: fine) {
    .cap-card > figcaption {
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 240ms ease, transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .cap-card:hover > figcaption,
    .cap-card:focus-within > figcaption {
      opacity: 1;
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cap-card > figcaption { opacity: 1; transform: none; transition: none; }
  }
</style>
```

## 參數調整

- 漸層起點 padding 加大到 `48px`，讓亮底照片下的文字依然清晰。

## 無障礙與效能

- 支援鍵盤 `:focus-within`，聚焦內部連結時圖說同步顯示。
- 觸控裝置無須額外 JS 偵測即可看到完整圖說。
