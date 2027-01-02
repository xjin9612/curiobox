# 段落捲動換色

捲動經過不同章節時，平滑切換整頁的背景與文字 CSS 變數配色。

## 適用情境

- 多章節專題頁、年度回顧或長篇敘事頁面。
- 每一組配色的背景與文字對比都必須獨立符合 `4.5:1`。

## 實作重點

- 以 `IntersectionObserver` 偵測跨越視窗中央線（`rootMargin: '-45% 0px -45% 0px'`）的章節。
- 只切換根節點的 `--page-bg` 與 `--page-ink`，讓 `transition` 負責平順轉色。

## 原生範例

```html
<main class="theme-scroll">
  <section data-bg="#0e1118" data-ink="#f2f5fa">第一章：夜色</section>
  <section data-bg="#152822" data-ink="#eef7f2">第二章：松林</section>
  <section data-bg="#f4efe6" data-ink="#1e1a16">第三章：晨紙</section>
</main>

<style>
  .theme-scroll {
    --page-bg: #0e1118;
    --page-ink: #f2f5fa;
    background-color: var(--page-bg);
    color: var(--page-ink);
    transition: background-color 620ms ease, color 620ms ease;
  }
  .theme-scroll > section {
    min-height: 90svh;
    display: grid;
    place-items: center;
    padding: 32px;
    font-size: clamp(1.5rem, 3vw, 2.5rem);
  }
  @media (prefers-reduced-motion: reduce) {
    .theme-scroll { transition: none; }
  }
</style>

<script>
  const root = document.querySelector('.theme-scroll');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      root.style.setProperty('--page-bg', entry.target.dataset.bg);
      root.style.setProperty('--page-ink', entry.target.dataset.ink);
    }
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  root.querySelectorAll('section[data-bg]').forEach(s => io.observe(s));
</script>
```

## 參數調整

- 過場時間建議 `450ms` 到 `700ms`，過短會有突兀跳閃感。
- 若由深色切至淺色，同步更新邊框與次要文字變數（`--page-line`、`--page-muted`）。

## 無障礙與效能

- 若使用 `prefers-reduced-motion`，改為直接換色或停用過渡。
- 避免同時使用大量 `backdrop-filter`，減少大面積重繪時的卡頓。
