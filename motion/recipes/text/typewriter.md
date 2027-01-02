# 原生打字機

逐字輸出短句並搭配閃爍游標，同時讓螢幕閱讀器直接取得完整文字。

## 適用情境

- 指令列示範、開場短句、互動引導範例。
- 若是 AI 串流回答，優先使用元件庫的 `<curio-stream>`。

## 實作重點

- 使用 `Array.from(text)` 依 Unicode 字元切割，避免中文或 emoji 斷裂。
- `text-wrap-style: stable` 讓已經出現的字留在原來那一行。
- 螢幕閱讀器文字放在 `.sr-only`，動畫容器設 `aria-hidden="true"`。

## 原生範例

```html
<p class="typer" data-text="零依賴的原生網頁元件。">
  <span class="sr-only">零依賴的原生網頁元件。</span>
  <span class="typer-out" aria-hidden="true"></span>
  <span class="typer-caret" aria-hidden="true"></span>
</p>

<style>
  .typer { text-wrap-style: stable; font-size: 1.25rem; min-height: 1.6em; display: inline-flex; align-items: center; }
  .typer-caret {
    width: 2px;
    height: 1.15em;
    margin-left: 3px;
    background: currentColor;
    animation: caret-blink 900ms steps(2, end) infinite;
  }
  .typer.is-done .typer-caret { opacity: 0; animation: none; }
  @keyframes caret-blink { 50% { opacity: 0; } }
  .sr-only {
    position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip-path: inset(50%);
  }
  @media (prefers-reduced-motion: reduce) {
    .typer-caret { display: none; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.typer').forEach((el) => {
    const chars = Array.from(el.dataset.text || '');
    const out = el.querySelector('.typer-out');
    if (reduce) { out.textContent = chars.join(''); el.classList.add('is-done'); return; }
    let i = 0;
    const timer = setInterval(() => {
      out.textContent += chars[i++];
      if (i >= chars.length) {
        clearInterval(timer);
        setTimeout(() => el.classList.add('is-done'), 1000);
      }
    }, 65);
  });
</script>
```

## 參數調整

- 速度：英文約 `40ms/字`，中文約 `60ms` 到 `85ms/字`。
- 設 `min-height: 1.6em` 防止第一字尚未輸出時高度塌陷。

## 無障礙與效能

- 完成後自動淡出游標並清除 `setInterval`，不浪費資源。
- 減少動態時一次顯示完整文字。
