# 縱向捲動橫向走軌

桌機往下捲動時橫向推進多張展示卡，窄螢幕自動改為自然橫向滑動。

## 適用情境

- 作品集展示、時間軸里程碑、3 到 5 張橫向章節卡。
- 卡片數量超過 6 張時改用分頁或網格，避免垂直捲動過長。

## 實作重點

- 外層高度依內容可橫移距離動態計算，加上 `stage.offsetHeight`。
- 軌道寬度超出視窗才啟動 `sticky` 橫移；手機直接用原生 `overflow-x: auto` + `scroll-snap-type`。

## 原生範例

```html
<section class="hscroll-wrap">
  <div class="hscroll-stage">
    <div class="hscroll-track">
      <article class="hscroll-card">章節 1</article>
      <article class="hscroll-card">章節 2</article>
      <article class="hscroll-card">章節 3</article>
      <article class="hscroll-card">章節 4</article>
    </div>
  </div>
</section>

<style>
  .hscroll-wrap { position: relative; }
  .hscroll-stage {
    position: sticky;
    top: 0;
    height: 100svh;
    display: flex;
    align-items: center;
    overflow: clip;
  }
  .hscroll-track {
    display: flex;
    gap: 24px;
    padding-inline: max(24px, 6vw);
    will-change: transform;
  }
  .hscroll-card {
    flex: 0 0 min(420px, 78vw);
    aspect-ratio: 4 / 3;
    display: grid;
    place-items: center;
    border-radius: 24px;
    background: rgb(255 255 255 / 0.08);
    font-size: 1.5rem;
  }
  @media (max-width: 760px), (prefers-reduced-motion: reduce) {
    .hscroll-wrap { height: auto !important; }
    .hscroll-stage { position: static; height: auto; overflow-x: auto; scroll-snap-type: x mandatory; }
    .hscroll-track { transform: none !important; padding-block: 24px; }
    .hscroll-card { scroll-snap-align: start; }
  }
</style>

<script>
  const mq = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
  document.querySelectorAll('.hscroll-wrap').forEach((wrap) => {
    const stage = wrap.querySelector('.hscroll-stage');
    const track = wrap.querySelector('.hscroll-track');
    let maxShift = 0, raf = 0;

    const measure = () => {
      if (!mq.matches) { wrap.style.height = ''; track.style.transform = ''; return; }
      maxShift = Math.max(0, track.scrollWidth - stage.clientWidth);
      wrap.style.height = `${stage.offsetHeight + maxShift}px`;
      update();
    };
    const update = () => {
      raf = 0;
      if (!mq.matches || maxShift <= 0) return;
      const top = wrap.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / maxShift));
      track.style.transform = `translate3d(${(-p * maxShift).toFixed(1)}px, 0, 0)`;
    };
    measure();
    addEventListener('resize', measure, { passive: true });
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(update); }, { passive: true });
    mq.addEventListener('change', measure);
  });
</script>
```

## 參數調整

- 卡片寬度 `min(420px, 78vw)` 能確保視窗右側露出下一張卡片邊緣，暗示後方還有內容。

## 無障礙與效能

- 所有卡片在 DOM 中維持線性順序，鍵盤 Tab 可直接移動。
- 窄螢幕與減少動態環境不使用 `sticky` 鎖定，改用原生捲動與吸附。
