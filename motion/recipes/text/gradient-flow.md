# 流動漸層標題

多色漸層在文字內部緩慢移動，營造柔和的光感變化。

## 適用情境

- 首屏主標題的單一關鍵詞、產品名稱標誌。
- 整頁只保留一處，避免視覺過度花俏。

## 實作重點

- 使用 `background-size: 200% auto` 並動畫 `background-position`。
- 週期拉長到 `6s` 以上，讓色彩變化保持沉穩不搶焦點。

## 原生範例

```html
<h1 class="flow-title">靜謐而流暢的數位工藝</h1>

<style>
  .flow-title {
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 800;
    line-height: 1.15;
    background: linear-gradient(
      110deg,
      #f3f5f9 0%,
      #8ab8ff 30%,
      #c4a1ff 55%,
      #f3f5f9 80%,
      #8ab8ff 100%
    );
    background-size: 220% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: flow-grad 8s linear infinite;
  }
  @keyframes flow-grad {
    from { background-position: 0% center; }
    to { background-position: 220% center; }
  }
  @media (prefers-reduced-motion: reduce) {
    .flow-title { animation: none; background-position: 30% center; }
  }
</style>
```

## 參數調整

- 沉穩感：`10s` 到 `14s`，並縮小色相跨度。
- 淺色底請改用深藍、深紫等深色階漸層，確保文字對比 ≥ `4.5:1`。

## 無障礙與效能

- 減少動態時停止動畫並固定在漸層最清晰的色段。
- 避免同時對大段內文套用 `background-clip: text`。
