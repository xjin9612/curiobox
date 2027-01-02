# 開窗展開圖片

圖片從居中的圓角視窗隨捲動展開至全幅，全程只動畫 `clip-path`。

## 適用情境

- 產品封面過渡、案例主圖登場。
- 不需要改變圖片真實寬高或觸發版面重排。

## 實作重點

- 使用 `clip-path: inset(Y% X% Y% X% round Rpx)` 隨進度收斂為 `0`。
- 同時對內部圖片做微幅 `scale(1.12 -> 1)`，增加開窗時的深邃感。

## 原生範例

```html
<section class="mask-band">
  <div class="mask-stage">
    <figure class="mask-frame">
      <img src="cover.jpg" alt="產品展示" />
    </figure>
  </div>
</section>

<style>
  .mask-band {
    position: relative;
    height: 190svh;
  }
  .mask-stage {
    position: sticky;
    top: 0;
    height: 100svh;
    display: grid;
    place-items: center;
    overflow: clip;
  }
  .mask-frame {
    margin: 0;
    width: 100%;
    height: 100%;
    --p: 0;
    clip-path: inset(
      calc((1 - var(--p)) * 18%)
      calc((1 - var(--p)) * 22%)
      calc((1 - var(--p)) * 18%)
      calc((1 - var(--p)) * 22%)
      round calc((1 - var(--p)) * 32px)
    );
  }
  .mask-frame > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(calc(1.12 - var(--p) * 0.12));
  }
  @media (prefers-reduced-motion: reduce) {
    .mask-band { height: auto; }
    .mask-stage { position: static; height: 60svh; }
    .mask-frame { --p: 1; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.mask-band').forEach((band) => {
    const stage = band.querySelector('.mask-stage');
    const frame = band.querySelector('.mask-frame');
    let raf = 0;
    const render = () => {
      raf = 0;
      if (reduce.matches) { frame.style.setProperty('--p', '1'); return; }
      const r = band.getBoundingClientRect();
      const span = r.height - stage.offsetHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      frame.style.setProperty('--p', p.toFixed(3));
    };
    render();
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(render); }, { passive: true });
    addEventListener('resize', render, { passive: true });
  });
</script>
```

## 參數調整

- 窄螢幕建議將左右內縮 `22%` 降至 `8%`，避免初期視窗太狹長。
- 圓角從 `32px` 收斂至 `0px`，也可維持 `16px` 營造畫框質感。

## 無障礙與效能

- `clip-path` 與 `transform` 皆屬合成友好屬性，捲動時不重排頁面。
- 減少動態時直接以完整圖片呈現。
