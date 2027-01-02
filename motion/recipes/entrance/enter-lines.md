# 標題逐行遮罩升起

每行文字像從裁切線後方滑出，乾淨俐落且保留原生選取與閱讀順序。

## 適用情境

- 首屏大標題、章節封面與短句引言（2 到 4 行內）。
- 不適合長段落內文。

## 實作重點

- 每行包一層 `overflow: clip` 的遮罩容器，內層 `span` 從 `translateY(105%)` 升至 `0`。
- 若行內有降部字母（如 g、p、y），在遮罩容器補上 `padding-bottom: 0.12em` 並以負邊距抵銷，避免底緣被切掉。
- 用 CSS 自訂屬性 `--line` 控制每行錯開延遲。

## 原生範例

```html
<h1 class="line-reveal" aria-label="打造安靜好用的原生介面">
  <span class="line-mask"><span style="--line:0">打造安靜好用的</span></span>
  <span class="line-mask"><span style="--line:1">原生介面</span></span>
</h1>

<style>
  .line-reveal {
    margin: 0;
    font-size: clamp(2rem, 5vw, 3.5rem);
    line-height: 1.15;
  }
  .line-mask {
    display: block;
    overflow: clip;
    padding-bottom: 0.12em;
    margin-bottom: -0.12em;
  }
  .line-mask > span {
    display: block;
    transform: translateY(108%);
    opacity: 0;
    transition: transform 640ms cubic-bezier(0.2, 0.8, 0.2, 1),
                opacity 360ms ease;
    transition-delay: calc(var(--line, 0) * 90ms);
  }
  .line-reveal.is-shown .line-mask > span {
    transform: none;
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .line-mask > span {
      transform: none;
      opacity: 1;
      transition: none;
    }
  }
</style>

<script>
  const heading = document.querySelector('.line-reveal');
  requestAnimationFrame(() => heading?.classList.add('is-shown'));
</script>
```

## 參數調整

- 行距緊湊的標題：`translateY(108%)`，每行延遲 `70ms`。
- 緩慢儀式感：時長 `760ms`，延遲 `120ms`。

## 無障礙與效能

- 使用 `overflow: clip` 而非 `overflow: hidden`，減少額外捲動上下文成本。
- 若由 JS 拆行，需在容器保留完整文字或 `aria-label`，以免螢幕閱讀器停頓。
