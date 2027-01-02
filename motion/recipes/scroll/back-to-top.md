# 捲動進度回頂端

頁面捲動超過一個視窗高度後浮現，外圈 SVG 圓環即時顯示閱讀進度。

## 適用情境

- 長篇文章、技術文件、型錄頁面。
- 元件庫已有 `<curio-jumpback>` 可直接用於「回到剛才」情境。

## 實作重點

- 透過 `pathLength="1"` 的 SVG `<circle>` 更新 `stroke-dashoffset`。
- 未出現時加上 `pointer-events: none` 與 `visibility: hidden`，以免誤觸或進入 Tab 順序。

## 原生範例

```html
<button class="back-top" type="button" aria-label="回到頁面頂端">
  <svg viewBox="0 0 44 44" aria-hidden="true">
    <circle class="bt-track" cx="22" cy="22" r="19" pathLength="1" />
    <circle class="bt-ring" cx="22" cy="22" r="19" pathLength="1" />
  </svg>
  <span aria-hidden="true">↑</span>
</button>

<style>
  .back-top {
    position: fixed;
    right: 20px;
    bottom: 20px;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: rgb(20 22 30 / 0.88);
    color: #f3f5f9;
    display: grid;
    place-items: center;
    cursor: pointer;
    opacity: 0;
    visibility: hidden;
    transform: translateY(10px);
    transition: opacity 220ms ease, transform 220ms ease, visibility 220ms;
    --p: 0;
  }
  .back-top.is-visible {
    opacity: 1;
    visibility: visible;
    transform: none;
  }
  .back-top > svg {
    position: absolute;
    inset: 0;
    fill: none;
    stroke-width: 2.5;
    transform: rotate(-90deg);
  }
  .bt-track { stroke: rgb(255 255 255 / 0.16); }
  .bt-ring {
    stroke: #8ab8ff;
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - var(--p));
  }
  @media (prefers-reduced-motion: reduce) {
    .back-top { transition: none; transform: none; }
  }
</style>

<script>
  const btn = document.querySelector('.back-top');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / max));
    btn.style.setProperty('--p', p.toFixed(3));
    btn.classList.toggle('is-visible', scrollY > innerHeight * 0.8);
  };
  btn.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  update();
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(update); }, { passive: true });
</script>
```

## 參數調整

- 出現門檻建議設在 `innerHeight * 0.8`，避免短頁面也冒出按鈕。
- 按鈕尺寸固定 `48px × 48px`，滿足手機觸控目標要求。

## 無障礙與效能

- `aria-label` 清楚說明功能，箭頭符號標 `aria-hidden="true"`。
- 減少動態時 `scrollTo` 使用 `behavior: 'auto'` 直接跳回頂端。
