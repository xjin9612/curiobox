# 雙側滑入擺正

左右成對的圖片或卡片從外側微斜滑入，到達定位時回正。

## 適用情境

- 左右圖文交錯的功能介紹、產品雙圖對比。
- 外層務必設定 `overflow-x: clip`，避免位移時冒出橫向捲軸。

## 實作重點

- 以 `data-from="left"` 與 `data-from="right"` 決定位移與旋轉方向。
- 手機窄螢幕縮小位移距離與旋轉角度，降低視覺晃動感。

## 原生範例

```html
<div class="side-pair">
  <figure class="side-card" data-from="left">左側展示</figure>
  <figure class="side-card" data-from="right">右側展示</figure>
</div>

<style>
  .side-pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 20px;
    overflow-x: clip;
  }
  .side-card {
    margin: 0;
    padding: 40px 24px;
    border-radius: 18px;
    background: rgb(255 255 255 / 0.08);
    opacity: 0;
    transition: transform 680ms cubic-bezier(0.2, 0.8, 0.2, 1),
                opacity 480ms ease;
  }
  .side-card[data-from="left"] {
    transform: translateX(-36px) rotate(-2.5deg);
  }
  .side-card[data-from="right"] {
    transform: translateX(36px) rotate(2.5deg);
  }
  .side-card.is-shown {
    opacity: 1;
    transform: none;
  }
  @media (max-width: 640px) {
    .side-card[data-from="left"] { transform: translateX(-18px) rotate(-1deg); }
    .side-card[data-from="right"] { transform: translateX(18px) rotate(1deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .side-card {
      opacity: 1;
      transform: none !important;
      transition: none;
    }
  }
</style>

<script>
  const cards = document.querySelectorAll('.side-card');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-shown');
      io.unobserve(entry.target);
    }
  }, { threshold: 0.2 });
  cards.forEach(card => io.observe(card));
</script>
```

## 參數調整

- 位移距離：`24px` 到 `48px`。超過 `60px` 在平板寬度容易覺得飛太遠。
- 旋轉角度：控制在 `1deg` 到 `3deg`，到位後文字才穩定好讀。

## 無障礙與效能

- 父層加 `overflow-x: clip` 不會破壞內層 `position: sticky`。
- 減少動態時停用位移與旋轉，直接顯示正向內容。
