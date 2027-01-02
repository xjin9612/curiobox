# 搜尋框範例輪播

輸入框的提示文字定時輪換不同範例，聚焦或開始輸入時立即暫停。

## 適用情境

- 搜尋欄、提問框、篩選關鍵字輸入欄。
- 不要把欄位名稱或必填說明只放進會消失的 `placeholder`。

## 實作重點

- 透過 `data-hints` 傳入逗號分隔範例，僅更新原生 `placeholder` 或獨立覆蓋層。
- 監聽 `focus`、`input` 與 `blur`，只要有輸入值就完全停用輪播。

## 原生範例

```html
<label class="cycle-field">
  <span class="sr-only">搜尋元件</span>
  <input
    class="cycle-input"
    type="search"
    placeholder="搜尋「下拉選單」"
    data-hints="搜尋「下拉選單」,搜尋「日期範圍」,搜尋「差異比對」,搜尋「環形圖」"
  />
</label>

<style>
  .cycle-input {
    width: min(360px, 100%);
    min-height: 44px;
    padding: 0 14px;
    border-radius: 12px;
    border: 1px solid rgb(255 255 255 / 0.25);
    background: rgb(255 255 255 / 0.06);
    color: inherit;
    font: inherit;
  }
  .sr-only {
    position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%);
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.cycle-input').forEach((input) => {
    const hints = (input.dataset.hints || '').split(',').map(s => s.trim()).filter(Boolean);
    if (reduce || hints.length < 2) return;
    let i = 0, timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    const start = () => {
      if (timer || input.value || document.activeElement === input) return;
      timer = setInterval(() => {
        i = (i + 1) % hints.length;
        input.placeholder = hints[i];
      }, 3000);
    };
    input.addEventListener('focus', stop);
    input.addEventListener('input', stop);
    input.addEventListener('blur', start);
    start();
  });
</script>
```

## 參數調整

- 間隔建議 `2800ms` 到 `4000ms`，讓使用者來得及讀完整句範例。

## 無障礙與效能

- 保留隱藏 `<label>` 明確標註欄位用途，不依賴輪播提示字。
- 減少動態時停在第一個範例，不自動切換。
