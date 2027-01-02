# 固定舞台隨捲動推進

舞台停在視窗中央，頁面往下捲時將進度換算為 `0` 到 `1`，往回捲自動倒帶。

## 適用情境

- 展示拆解步驟、流程演變或空間變化，最多每頁兩段，中間保留一般段落。
- 不適合放價格、選單或表單等需要快速掃讀的內容。

## 實作重點

- 外層高度設大於視窗（例如 `220svh`），內層用 `position: sticky; top: 0`。
- 所有祖先層不可設 `overflow: hidden`，需要裁切時改用 `overflow-x: clip`。
- 前後預留停頓比例（`rest`），讓起點與終點狀態有時間閱讀。

## 原生範例

```html
<section class="scrub-band" data-rest="0.12">
  <div class="scrub-stage">
    <h2 class="scrub-title">捲動觀察變化</h2>
    <div class="scrub-bar"><i></i></div>
    <output class="scrub-read">0%</output>
  </div>
</section>

<style>
  .scrub-band {
    position: relative;
    height: 220svh;
  }
  .scrub-stage {
    position: sticky;
    top: 0;
    min-height: 100svh;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 16px;
    padding: 24px;
    overflow-x: clip;
  }
  .scrub-bar {
    width: min(420px, 90vw);
    height: 10px;
    border-radius: 99px;
    background: rgb(255 255 255 / 0.14);
    overflow: hidden;
  }
  .scrub-bar > i {
    display: block;
    height: 100%;
    background: #8ab8ff;
    transform-origin: left;
    transform: scaleX(var(--p, 0));
  }
  @media (prefers-reduced-motion: reduce) {
    .scrub-band { height: auto; }
    .scrub-stage { position: static; min-height: 0; --p: 1; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.scrub-band').forEach((band) => {
    const stage = band.querySelector('.scrub-stage');
    const out = band.querySelector('.scrub-read');
    const rest = Number(band.dataset.rest || 0.12);
    let raf = 0;

    const update = () => {
      raf = 0;
      if (reduce.matches) {
        stage.style.setProperty('--p', '1');
        if (out) out.textContent = '100%';
        return;
      }
      const box = band.getBoundingClientRect();
      const span = box.height - stage.offsetHeight;
      const raw = span > 0 ? -box.top / span : 0;
      const p = Math.min(1, Math.max(0, (raw - rest) / (1 - 2 * rest)));
      stage.style.setProperty('--p', p.toFixed(3));
      if (out) out.textContent = `${Math.round(p * 100)}%`;
    };
    const schedule = () => { raf ||= requestAnimationFrame(update); };
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    reduce.addEventListener('change', schedule);
  });
</script>
```

## 參數調整

- 每個階段建議配置 `60svh` 到 `80svh` 的捲動距離，整段不超過 `300svh`。
- 頁首若有固定導覽列，將 `top` 與 `min-height` 扣除導覽列高度。

## 無障礙與效能

- 減少動態時解除 `sticky`，直接以靜態終態呈現完整內容。
- 全程只透過 CSS 變數更新 `transform` 或 `opacity`，不改動捲動速度。
