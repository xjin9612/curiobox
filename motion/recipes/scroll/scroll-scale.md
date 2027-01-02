# 產品畫面立起放大

預覽畫面隨捲動從微傾縮小狀態平滑擺正並放大至全尺寸。

## 適用情境

- 應用介面截圖、儀表板展示區、軟體首頁的第二段主視覺。
- 圖片進場前內容需已可大致辨識，不要縮得太小。

## 實作重點

- 透過父層 `perspective: 1200px` 搭配子層 `rotateX`、`scale` 與 `opacity`。
- 當區塊頂部抵達視窗 20% 高度前就完成擺正，讓使用者停下來看時畫面已經是正的。

## 原生範例

```html
<section class="tilt-rise-wrap">
  <div class="tilt-rise-card">
    <h3>產品介面預覽</h3>
    <p>捲動至此時畫面會自然立起並放大。</p>
  </div>
</section>

<style>
  .tilt-rise-wrap {
    perspective: 1200px;
    padding: 48px 24px;
    display: grid;
    place-items: center;
  }
  .tilt-rise-card {
    box-sizing: border-box;
    width: min(860px, 100%);
    min-height: 320px;
    padding: 36px;
    border-radius: 24px;
    background: linear-gradient(145deg, #1d2438, #11141f);
    border: 1px solid rgb(255 255 255 / 0.16);
    transform-origin: 50% 100%;
    --p: 0;
    transform:
      rotateX(calc((1 - var(--p)) * 18deg))
      scale(calc(0.86 + var(--p) * 0.14));
    opacity: calc(0.65 + var(--p) * 0.35);
    will-change: transform, opacity;
  }
  @media (prefers-reduced-motion: reduce) {
    .tilt-rise-card { --p: 1; transform: none; opacity: 1; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.tilt-rise-card').forEach((card) => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (reduce.matches) { card.style.setProperty('--p', '1'); return; }
      const r = card.parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.8)));
      card.style.setProperty('--p', p.toFixed(3));
    };
    update();
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update, { passive: true });
  });
</script>
```

## 參數調整

- 傾角建議 `12deg` 到 `22deg`，起始縮放 `0.85` 到 `0.92`。
- 使用 `transform-origin: 50% 100%` 讓底邊穩定，視覺上像緩緩翻起。

## 無障礙與效能

- `will-change` 只加在這個主角展示框上，避免大量元素濫用。
- 減少動態時直接保持平面全尺寸。
