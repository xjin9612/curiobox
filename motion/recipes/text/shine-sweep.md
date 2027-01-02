# 標題掃光

一道柔和高光斜向低頻掃過文字表面，暗示重點但不干擾閱讀。

## 適用情境

- 發表會標語、正在載入的狀態短詞、精選方案標題。
- 不要套在長段落或需要長時間閱讀的內文上。

## 實作重點

- 利用兩層漸層或三段色帶（暗基色 → 亮高光 → 暗基色）透過 `background-clip: text` 掃過。
- 在關鍵影格中預留停頓區間，避免高光不停來回閃爍。

## 原生範例

```html
<span class="shine-word">全新原創動效庫</span>

<style>
  .shine-word {
    font-size: clamp(1.5rem, 3.5vw, 2.5rem);
    font-weight: 750;
    background: linear-gradient(
      105deg,
      rgb(243 245 249 / 0.68) 38%,
      #ffffff 50%,
      rgb(243 245 249 / 0.68) 62%
    );
    background-size: 240% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: text-shine 4.2s ease-in-out infinite;
  }
  @keyframes text-shine {
    0% { background-position: 140% 0; }
    55%, 100% { background-position: -60% 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .shine-word { animation: none; color: #f3f5f9; background: none; }
  }
</style>
```

## 參數調整

- 掃光頻率：`4s` 到 `6s` 一次最耐看。
- 基色透明度建議不低於 `0.65`，確保未掃到時依然清晰可讀。

## 無障礙與效能

- 減少動態時移除動畫與背景裁切，直接顯示實色文字。
- 純 CSS 關鍵影格運作，不需要 JS 計時器。
