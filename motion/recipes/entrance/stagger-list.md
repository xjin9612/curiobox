# 清單依序進場

卡片或清單項目依索引錯開進場，並設總延遲上限避免長清單讓使用者等太久。

## 適用情境

- 搜尋結果前幾筆、功能卡片網格、時間軸步驟。
- 超過 12 筆的長清單不要全數交錯，直接讓後面項目同時進場。

## 實作重點

- 透過 `style="--i: N"` 指定索引，並用 `min(var(--i), 8)` 把最大延遲鎖在合理範圍。
- 父容器進入視窗時一次切換 `.is-shown`，減少多個 `IntersectionObserver` 實例。

## 原生範例

```html
<ul class="stagger-grid">
  <li style="--i:0">項目一</li>
  <li style="--i:1">項目二</li>
  <li style="--i:2">項目三</li>
  <li style="--i:3">項目四</li>
</ul>

<style>
  .stagger-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 16px;
    padding: 0;
    list-style: none;
  }
  .stagger-grid > li {
    padding: 20px;
    border-radius: 16px;
    background: rgb(255 255 255 / 0.08);
    opacity: 0;
    transform: translateY(16px);
    transition: opacity 420ms ease,
                transform 480ms cubic-bezier(0.2, 0.8, 0.2, 1);
    transition-delay: calc(min(var(--i, 0), 8) * 55ms);
  }
  .stagger-grid.is-shown > li {
    opacity: 1;
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .stagger-grid > li {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
</style>

<script>
  document.querySelectorAll('.stagger-grid').forEach((list) => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      list.classList.add('is-shown');
      io.disconnect();
    }, { threshold: 0.12 });
    io.observe(list);
  });
</script>
```

## 參數調整

- 間隔建議 `40ms` 到 `70ms`，總進場時間維持在 `800ms` 內。
- 搭配 `opacity` 與輕微 `scale(0.97)` 可營造更輕盈的卡片節奏。

## 無障礙與效能

- 使用 `min()` 截斷延遲上限，避免第 20 筆元素卡住超過 1 秒。
- 觸發一次後即呼叫 `disconnect()` 釋放觀察器。
