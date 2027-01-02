# 光點沿邊框走一圈後熄滅

完成一件事的當下，一點光沿著邊框走一圈，走完就消失。靜止時邊框沒有光。

## 適用情境

- 付款成功、檔案存好、卡片被選中，這類值得看一眼的時刻。
- 一頁只給一個元素用。清單裡每一列都亮，就分不出重點。

## 實作重點

- 用 SVG 的 `<rect pathLength="100">`，虛線長度就是百分比，寬扁的框也是等速前進。
- 畫兩條線：長而淡的是尾巴，短而亮的是光點。
- 動畫只播一次，尾端把 `opacity` 降到 0；不要用 `infinite`。
- 再觸發一次時先取消上一次，不會同時有兩點光。

## 原生範例

```html
<div class="glint">
  <svg class="glint-edge" aria-hidden="true">
    <rect pathLength="100" stroke-dasharray="16 84" />
    <rect pathLength="100" stroke-dasharray="4 96" />
  </svg>
  <p class="glint-say" role="status">草稿還沒存</p>
  <button class="glint-go" type="button">儲存草稿</button>
</div>

<style>
  .glint {
    position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    box-sizing: border-box; width: min(360px, 100%); padding: 16px; border: 1px solid rgb(255 255 255 / .14); border-radius: 20px;
    background: #171a24; color: #f3f5f9; font: 16px/1.6 system-ui, sans-serif;
  }
  .glint-edge { position: absolute; inset: -1px; width: calc(100% + 2px); height: calc(100% + 2px); overflow: visible; pointer-events: none; }
  .glint-edge rect {
    x: .75px; y: .75px; width: calc(100% - 1.5px); height: calc(100% - 1.5px); rx: 19.25px;
    fill: none; stroke: #9cc4ff; stroke-width: 1.5; stroke-linecap: round; opacity: 0;
  }
  .glint-edge rect:last-child { stroke: #fff; stroke-width: 2; }
  .glint-say { margin: 0; }
  .glint-go { flex: none; min-height: 44px; padding: 0 16px; border: 0; border-radius: 12px; background: #eceff5; color: #0b0d12; font: inherit; font-weight: 650; cursor: pointer; }
</style>

<script>
  document.querySelectorAll('.glint').forEach((box) => {
    const [tail, head] = box.querySelectorAll('rect'), say = box.querySelector('.glint-say');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let run = [];
    const glint = () => {
      run.forEach((a) => a.cancel());
      if (calm.matches) return;
      const time = { duration: 1100, easing: 'cubic-bezier(.45,.05,.3,1)' };
      // 光點在尾巴的最前面，所以少走 12
      run = [[tail, 0, .55], [head, -12, 1]].map(([line, from, most]) => line.animate(
        { strokeDashoffset: [from, from - 100], opacity: [0, most, most, 0], offset: [0, .08, .82, 1] }, time));
    };
    box.querySelector('.glint-go').addEventListener('click', () => { say.textContent = '草稿存好了'; glint(); });
  });
</script>
```

## 參數調整

- 一圈的時間：小卡片 900，大面板 1400。
- 尾巴長度：`16 84` 改 `28 72` 會拖得更長；光點的起點跟著改成負的「尾巴減光點」。

## 無障礙與效能

- 光只是陪襯，結果要用文字說，放在 `role="status"` 裡會被唸出來。
- 減少動態時不播，文字照樣更新。
- 圓角要等於外框圓角減掉線寬的一半，光才會貼著邊走。
