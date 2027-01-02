# 便當盒

大小不同的格子拼成一塊，最重要的佔最大。

## 適合放什麼

- 4 到 8 件不同類的東西：一個主數字、一張圖表、幾個捷徑、一則近況。
- 首頁總覽、產品特色、個人頁。

## 不適合

- 同一種東西一長串：格子大小會讓人以為有輕重，改用清單或一般格線。
- 想不出哪一格最重要：先排順序再排版，不然會變成每格一樣大的卡片牆。

## 實作重點

- 只用兩到三種尺寸，全部是同一個格子的倍數。
- 用 `grid-template-areas` 寫出來，看程式就看得出版面。
- HTML 的順序就是重要性，手機上直接由上往下排。
- 最大的那一格只放一件事；放不滿就縮小，不要塞東西進去。

## 原生範例

```html
<div class="bento">
  <section class="a"><h3>這週賣出</h3><p class="big">1,284<small>杯</small></p></section>
  <section class="b"><h3>明天要補的豆子</h3><p>耶加雪菲、曼特寧</p></section>
  <section class="c"><h3>今天當班</h3><p>書安、阿明</p></section>
  <section class="d"><h3>客人留言</h3><p>「週三的手沖課還有位子嗎？」</p></section>
</div>

<style>
  .bento {
    display: grid; gap: 12px; color: #f3f5f9; font: 16px/1.6 system-ui, sans-serif;
    grid-template: "a a b" 132px "a a c" 132px "d d d" auto / 1fr 1fr 1fr;
  }
  .bento > section { min-width: 0; padding: 20px; border-radius: 20px; background: #1b1e29; }
  .bento .a { grid-area: a; display: flex; flex-direction: column; justify-content: space-between; background: #27314f; }
  .bento .b { grid-area: b; }
  .bento .c { grid-area: c; }
  .bento .d { grid-area: d; }
  .bento h3 { margin: 0; font-size: 15px; font-weight: 500; color: #b9c0ce; }
  .bento p { margin: 4px 0 0; }
  .bento .big { margin: 0; font-size: clamp(40px, 9vw, 72px); font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .bento small { margin-inline-start: 8px; font-size: 20px; font-weight: 500; }
  @media (max-width: 620px) {
    .bento { grid-template: "a a" 168px "b c" auto "d d" auto / 1fr 1fr; }
  }
</style>
```

## 現成元件

`<curio-dash>` 就是便當盒，還能拖動換位置：`python3 scripts/curiobox.py info dash`。
