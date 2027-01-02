# 游標軌跡落圖

游標在展示區滑過超過距離門檻時，依序浮出圖片並輕微傾斜淡出回收。

## 適用情境

- 創意專案封面、攝影集互動區塊。
- 僅限滑鼠操作區域，手機改呈現靜態圖集。

## 實作重點

- 透過移動距離門檻（`Math.hypot`）控制落圖密度，避免移動一點就塞爆畫面。
- 使用固定數量元素池循環復用，避免頻繁建立與銷毀 DOM。

## 原生範例

```html
<section class="trail-stage" data-images="a.jpg,b.jpg,c.jpg,d.jpg">
  <h2>滑動游標留下影像軌跡</h2>
</section>

<style>
  .trail-stage {
    position: relative;
    min-height: 360px;
    display: grid;
    place-items: center;
    overflow: clip;
    border-radius: 24px;
    background: #0f1117;
  }
  .trail-img {
    position: absolute;
    left: 0;
    top: 0;
    width: 140px;
    aspect-ratio: 4 / 5;
    object-fit: cover;
    border-radius: 12px;
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.7);
  }
</style>

<script>
  const ok = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  document.querySelectorAll('.trail-stage').forEach((stage) => {
    if (!ok.matches) return;
    const urls = (stage.dataset.images || '').split(',').filter(Boolean);
    if (!urls.length) return;
    const pool = Array.from({ length: 8 }, (_, idx) => {
      const img = document.createElement('img');
      img.className = 'trail-img';
      img.alt = '';
      img.src = urls[idx % urls.length];
      stage.append(img);
      return img;
    });
    let lastX = -999, lastY = -999, cursor = 0;
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - lastX, y - lastY) < 90) return;
      lastX = x; lastY = y;
      const img = pool[cursor++ % pool.length];
      const deg = (Math.random() - 0.5) * 14;
      img.style.left = `${x}px`;
      img.style.top = `${y}px`;
      img.style.zIndex = String(cursor);
      img.getAnimations().forEach(a => a.cancel());
      img.animate([
        { opacity: 0, transform: `translate(-50%, -50%) scale(0.72) rotate(${deg}deg)` },
        { opacity: 1, transform: `translate(-50%, -50%) scale(1) rotate(${deg}deg)`, offset: 0.2 },
        { opacity: 0, transform: `translate(-50%, -38%) scale(0.9) rotate(${deg}deg)` }
      ], { duration: 760, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' });
    }, { passive: true });
  });
</script>
```

## 參數調整

- 距離門檻：`75px` 較密、`120px` 較疏。
- 圖片淡出總時長：`650ms` 到 `900ms`。

## 無障礙與效能

- 所有軌跡圖設 `alt=""` 與 `pointer-events: none`，屬於純裝飾層。
- 物件池固定 8 張重複使用，不會造成記憶體堆積。
