# 靜態底片顆粒疊層

載入時用 canvas 產生一小塊顆粒，存成圖後平鋪；之後不再運算。

## 適用情境

- 漸層背景與深色區塊：打散平滑漸層的色帶。
- 不適合放在小字後面，會降低可讀性。

## 實作重點

- 顆粒由兩個亂數平均而來，中間值多、極端值少，比純亂數接近底片。
- 約一成的點較亮，位置隨機；固定間隔會排出看得見的斜紋。
- 產生一次就存成 Blob 網址，多個區塊共用同一張圖。
- 疊層加上 `pointer-events: none`，不擋點擊。

## 原生範例

```html
<section class="exposed">
  <h2>溫潤且帶質感的表面</h2>
</section>

<style>
  .exposed {
    position: relative;
    isolation: isolate;
    display: grid;
    place-items: center;
    min-height: 260px;
    overflow: clip;
    border-radius: 24px;
    color: #f1eadf;
    background: radial-gradient(90% 120% at 20% 0, #4a3420, #141210 70%);
  }
  .exposed::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: var(--silver, none) 0 0 / 128px;
    mix-blend-mode: overlay;
    opacity: 0.35;
  }
</style>

<script>
  const SIDE = 128;
  const film = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  const pen = film.getContext('2d');
  const frame = pen.createImageData(SIDE, SIDE);
  for (let i = 0; i < SIDE * SIDE; i++) {
    const soft = (Math.random() + Math.random()) / 2;
    const spark = Math.random() < 0.1 ? 0.25 : 0;
    const tone = Math.min(255, (soft + spark) * 255);
    frame.data.set([tone, tone, tone, 255], i * 4);
  }
  pen.putImageData(frame, 0, 0);
  film.toBlob(blob => {
    document.documentElement.style.setProperty('--silver', `url(${URL.createObjectURL(blob)})`);
  });
</script>
```

## 參數調整

- 粗細：改 `background-size`，`128px` 是原尺寸，`192px` 較粗。
- 強度：`opacity` 建議 `0.15` 到 `0.45`。

## 無障礙與效能

- 完全靜態，不需要額外處理 `prefers-reduced-motion`。
- 圖還沒產生時沒有顆粒，不影響內容。
