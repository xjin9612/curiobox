# 蜂窩

六角形互相嵌在一起，每一格一樣大，沒有主從。

## 適合放什麼

- 7 到 19 件地位相同的東西，每件只有一個圖示加兩到四個字：興趣、技能、類別、合作單位。
- 要傳達「彼此相連」的時候。

## 不適合

- 說明文字、價格、按鈕：六角形上下是尖的，能放字的寬度只有中間一條。
- 有重點的內容：每格一樣大，看不出先看哪個。
- 要快速找到某一項：斜著排很難掃視，改用清單或搜尋。

## 實作重點

- 格線的欄數是六角形數量的兩倍，每一格佔兩欄；偶數列從第二欄開始，剛好錯開半格。
- 一列四個、下一列三個，每七個一輪，所以第 5、12、19 個要往右移。
- 高度是寬度的 1.1547 倍，上下兩列重疊四分之一。
- 裁切會切掉外框線，聚焦時改變底色，不靠 `outline`。

## 原生範例

```html
<ul class="comb">
  <li><button type="button">陶藝</button></li><li><button type="button">溪釣</button></li><li><button type="button">烘焙</button></li><li><button type="button">觀星</button></li>
  <li><button type="button">木工</button></li><li><button type="button">縱走</button></li><li><button type="button">水彩</button></li>
  <li><button type="button">編織</button></li><li><button type="button">桌遊</button></li><li><button type="button">種菜</button></li><li><button type="button">口琴</button></li>
</ul>

<style>
  .comb { --gap: 6px; display: grid; grid-template-columns: repeat(8, 1fr); width: min(560px, 100%); margin: 0; padding: 0 0 7%; list-style: none; font: 650 16px/1.3 system-ui, sans-serif; }
  .comb li { grid-column: span 2; aspect-ratio: 1 / 1.1547; margin-bottom: -28.87%; padding: calc(var(--gap) / 2); box-sizing: border-box; pointer-events: none; }
  .comb li:nth-child(7n + 5) { grid-column: 2 / span 2; }
  .comb button {
    display: grid; place-items: center; width: 100%; height: 100%; padding: 0; border: 0; font: inherit; cursor: pointer; pointer-events: auto;
    background: #27314f; color: #f3f5f9; clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%); transition: background-color .16s;
  }
  .comb button:hover { background: #35436c; }
  .comb button:focus-visible { background: #eceff5; color: #0b0d12; outline: 0; }
  /* 手機上一列三個、下一列兩個 */
  @media (max-width: 460px) {
    .comb { grid-template-columns: repeat(6, 1fr); }
    .comb li:nth-child(7n + 5) { grid-column: span 2; }
    .comb li:nth-child(5n + 4) { grid-column: 2 / span 2; }
  }
</style>
```

## 參數調整

- 縫的寬度改 `--gap`，4 到 8px。
- 改每列的數量時，兩個數字一起改：一列 n 個，欄數是 `2n`，要右移的是第 `(2n − 1)k + (n + 1)` 個。
