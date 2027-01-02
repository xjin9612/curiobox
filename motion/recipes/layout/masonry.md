# 瀑布流

每一欄各自往下疊，高度不用對齊，中間不留空洞。

## 適合放什麼

- 高度差很多、先看哪個都可以的東西：照片、插畫、便條、短評。
- 使用者隨意逛，不是來找特定一件。

## 不適合

- 有先後順序的內容，例如新聞、步驟、搜尋結果：視線在欄之間跳，很難照順序看完。
- 需要比較的內容，例如商品規格：同一列對不齊，比不出來。
- 高度差不多的卡片：直接用一般格線，看起來更整齊。

## 實作重點

- 不需要順序時，CSS 的 `columns` 就夠了，不用寫程式。它是一欄排完才換下一欄，Tab 也照這個順序走。
- 要由左到右排、會一直載入更多，或要能刪除補位，改用元件：它會放進目前最短的那一欄。
- 圖片先寫 `width` 與 `height`，載入後才不會整頁跳動。

## 原生範例

```html
<div class="falls">
  <figure style="--h: 180px; --c: #8fb4d9"><figcaption>退潮後的礁岩</figcaption></figure>
  <figure style="--h: 260px; --c: #d9b48f"><figcaption>午後的窯場</figcaption></figure>
  <figure style="--h: 150px; --c: #a9cfae"><figcaption>苗圃</figcaption></figure>
  <figure style="--h: 220px; --c: #c5b3dd"><figcaption>薰衣草田</figcaption></figure>
  <figure style="--h: 170px; --c: #e0c27a"><figcaption>曬稻子</figcaption></figure>
  <figure style="--h: 240px; --c: #88b9bd"><figcaption>水圳</figcaption></figure>
</div>

<style>
  /* 一欄的寬度；放得下幾欄就幾欄，手機剛好兩欄 */
  .falls { columns: max(140px, 22vw); column-gap: 12px; font: 15px/1.5 system-ui, sans-serif; }
  .falls figure { break-inside: avoid; display: grid; align-items: end; height: var(--h); margin: 0 0 12px; padding: 12px 16px; border-radius: 16px; box-sizing: border-box; background: var(--c); color: #10131b; font-weight: 650; }
</style>
```

## 現成元件

`<curio-masonry>`：由左到右排、可以增減並補位。`python3 scripts/curiobox.py info masonry`。
