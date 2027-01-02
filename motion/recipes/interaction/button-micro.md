# 按鈕微互動合集

收錄五種純原生按鈕回饋：箭頭換位、斜向掃光、左右掃色填滿、點擊漣漪與厚按鍵。

## 適用情境

- 主要行動呼籲按鈕、卡片跳轉連結與強調操作。
- 同一畫面挑一種風格使用即可，避免整排按鈕都在發光或跳動。
- 若需要獨立 Web Component，厚按鍵與漣漪可直接使用 `<curio-pushbtn>`。

## 實作重點

- 所有變體高度至少 `44px`，文字切換或動畫過程中寬度保持固定。
- 漣漪用完即 `remove()` 釋放節點，並支援鍵盤從中央擴散。

## 原生範例

```html
<div class="btn-lab">
  <button class="bm bm-arrow" type="button">
    開始使用
    <span class="arrow-slot" aria-hidden="true"><i>→</i><i>→</i></span>
  </button>
  <button class="bm bm-shimmer" type="button">立即升級</button>
  <button class="bm bm-sweep" type="button"><span>瀏覽全部</span></button>
  <button class="bm bm-ripple" type="button">點我擴散</button>
  <button class="bm bm-push" type="button">厚按鍵</button>
</div>

<style>
  .btn-lab { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
  .bm {
    position: relative;
    min-height: 44px;
    padding: 0 20px;
    border: 1px solid rgb(255 255 255 / 0.25);
    border-radius: 12px;
    background: #1c2230;
    color: #f3f5f9;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    overflow: hidden;
  }
  /* 1. 箭頭換位 */
  .bm-arrow { display: inline-flex; align-items: center; gap: 8px; }
  .arrow-slot { position: relative; display: inline-grid; width: 1.1em; overflow: clip; }
  .arrow-slot i { grid-area: 1 / 1; font-style: normal; transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .arrow-slot i + i { transform: translateX(-140%); }
  @media (hover: hover) {
    .bm-arrow:hover .arrow-slot i:first-child { transform: translateX(140%); }
    .bm-arrow:hover .arrow-slot i + i { transform: none; }
  }
  /* 2. 斜向掃光 */
  .bm-shimmer::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 35%, rgb(255 255 255 / 0.28) 50%, transparent 65%);
    transform: translateX(-120%);
    animation: btn-shine 4s ease-in-out infinite;
    pointer-events: none;
  }
  @keyframes btn-shine { 40%, 100% { transform: translateX(120%); } }
  /* 3. 左右掃色填滿 */
  .bm-sweep { isolation: isolate; }
  .bm-sweep::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: #f3f5f9;
    transform: scaleX(0);
    transform-origin: right;
    transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @media (hover: hover) {
    .bm-sweep:hover { color: #0c0d10; }
    .bm-sweep:hover::before { transform: scaleX(1); transform-origin: left; }
  }
  /* 4. 點擊漣漪 */
  .ripple-dot {
    position: absolute;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.35);
    pointer-events: none;
    transform: translate(-50%, -50%) scale(0);
    animation: ripple-out 520ms ease-out forwards;
  }
  @keyframes ripple-out { to { transform: translate(-50%, -50%) scale(2.8); opacity: 0; } }
  /* 5. 厚按鍵 */
  .bm-push {
    background: #4f7cff;
    border-color: rgb(255 255 255 / 0.35);
    box-shadow: 0 5px 0 #2648b3, 0 8px 18px rgb(0 0 0 / 0.35);
    transition: transform 90ms ease, box-shadow 90ms ease;
  }
  .bm-push:active {
    transform: translateY(4px);
    box-shadow: 0 1px 0 #2648b3, 0 2px 6px rgb(0 0 0 / 0.35);
  }
  @media (prefers-reduced-motion: reduce) {
    .bm-shimmer::after, .ripple-dot { display: none; animation: none; }
    .bm, .arrow-slot i, .bm-sweep::before { transition: none; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.bm-ripple').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (reduce) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement('span');
      dot.className = 'ripple-dot';
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.detail ? e.clientX - r.left : r.width / 2}px`;
      dot.style.top = `${e.detail ? e.clientY - r.top : r.height / 2}px`;
      btn.append(dot);
      dot.addEventListener('animationend', () => dot.remove(), { once: true });
    });
  });
</script>
```

## 參數調整

- 掃色填滿將 `transform-origin` 在一般與 `:hover` 設為相反側，即可做出「左進右退」。
- 厚按鍵的 `translateY` 需略小於陰影厚度（如陰影 `5px` 配下壓 `4px`）。

## 無障礙與效能

- 所有變體皆維持原生 `<button>` 語意與 `:focus-visible` 外框。
- 漣漪透過 `e.detail === 0` 辨識鍵盤觸發並改從中心擴散。
