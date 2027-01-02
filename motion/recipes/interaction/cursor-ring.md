# 游標跟隨圓環

滑鼠裝置上以平滑彈簧追隨游標，碰到連結或按鈕時自動放大提示可點擊。

## 適用情境

- 作品展示頁、互動型落地頁。
- 資訊密集的後台與表單頁不要覆蓋游標視覺。

## 實作重點

- 嚴格限定 `@media (hover: hover) and (pointer: fine)`，絕不影響手機與平板。
- 保留系統原生游標，圓環只是外加的輕量回饋，並設 `pointer-events: none`。
- 移出視窗或停止移動收斂後暫停 `requestAnimationFrame`。

## 原生範例

```html
<div class="cursor-ring" aria-hidden="true"></div>

<style>
  .cursor-ring {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 9999;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1.5px solid rgb(243 245 249 / 0.72);
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, -50%) scale(1);
    transition: opacity 200ms ease, width 180ms ease, height 180ms ease, background 180ms ease;
    mix-blend-mode: difference;
  }
  .cursor-ring.is-on { opacity: 1; }
  .cursor-ring.is-link {
    width: 48px;
    height: 48px;
    background: rgb(255 255 255 / 0.14);
  }
  @media (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce) {
    .cursor-ring { display: none; }
  }
</style>

<script>
  const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (fine.matches) {
    const ring = document.querySelector('.cursor-ring');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      ring.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      raf = Math.hypot(tx - x, ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      ring.classList.add('is-on');
      ring.classList.toggle('is-link', !!e.target.closest('a, button, [role="button"]'));
      raf ||= requestAnimationFrame(step);
    }, { passive: true });
    document.addEventListener('pointerleave', () => ring.classList.remove('is-on'));
  }
</script>
```

## 參數調整

- 追隨阻尼：`0.15` 較柔緩，`0.3` 較緊湊跟手。

## 無障礙與效能

- `mix-blend-mode: difference` 在深淺背景切換處都能維持可見性。
- 指標靜止後自動停止 `rAF` 迴圈，降低閒置耗電。
