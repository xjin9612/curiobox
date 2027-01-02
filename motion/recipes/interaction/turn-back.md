# 打斷後從原位折返

動到一半又按一次，東西從現在的位置往回走，不跳到終點，也不從頭播。

## 適用情境

- 抽屜、摺疊內容、選單、卡片展開，任何使用者會連按的開合。
- 手指甩出去又抓回來的面板。

## 實作重點

- 只有兩個狀態、只改 `transform` 與 `opacity` 時，用 `transition` 就會折返；`@keyframes` 中途反向會從頭播，不能用。
- 一次要動好幾個元素時，用一條 `element.animate()`，折返就是改播放方向：`playbackRate` 給負值再 `play()`。
- 關比開快：往回的速度給 `-1.4`。
- 狀態寫在 `aria-expanded`，不從動畫有沒有播完去猜。

## 原生範例

```html
<div class="turn">
  <button class="turn-key" type="button" aria-expanded="false" aria-controls="turn-more">今天的行程</button>
  <div class="turn-clip" id="turn-more" inert>
    <ul class="turn-list">
      <li>09:30 看場地</li>
      <li>12:00 跟木工吃飯</li>
      <li>16:20 取相框</li>
    </ul>
  </div>
</div>

<style>
  .turn { width: min(320px, 100%); color: #f3f5f9; font: 16px/1.6 system-ui, sans-serif; }
  .turn-key {
    width: 100%; min-height: 48px; padding: 0 16px; border: 0; border-radius: 12px;
    background: #262a36; color: inherit; font: inherit; font-weight: 650; text-align: start; cursor: pointer;
  }
  .turn-clip { overflow: hidden; border-radius: 12px; }
  .turn-list { margin: 8px 0 0; padding: 12px 16px; border-radius: 12px; background: #1a1d27; list-style: none; }
</style>

<script>
  document.querySelectorAll('.turn').forEach((box) => {
    const key = box.querySelector('.turn-key'), clip = box.querySelector('.turn-clip'), list = box.querySelector('.turn-list');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let run = [], open = false;
    clip.style.height = '0px';
    const build = () => {
      const time = { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
      run = [
        clip.animate({ height: ['0px', clip.scrollHeight + 'px'] }, time),
        list.animate({ transform: ['translateY(-24px)', 'none'], opacity: [0, 1] }, time)
      ];
      run.forEach((a) => a.pause());
    };
    key.addEventListener('click', () => {
      open = !open;
      key.setAttribute('aria-expanded', open);
      clip.inert = !open;
      if (calm.matches) { run.forEach((a) => a.cancel()); run = []; clip.style.height = open ? 'auto' : '0px'; return; }
      clip.style.height = '0px';
      if (!run.length) build();
      run.forEach((a) => { a.playbackRate = open ? 1 : -1.4; a.play(); });
    });
    // 寬度變了，高度也會變；重新量，停在目前的狀態
    addEventListener('resize', () => {
      if (!run.length) return;
      run.forEach((a) => a.cancel());
      build();
      if (open) run.forEach((a) => a.finish());
    });
  });
</script>
```

## 參數調整

- 手感：`duration` 200（俐落）到 400（柔和）。超過 400 會覺得在等它。
- 回程速度：`-1.2` 到 `-1.6`。

## 無障礙與效能

- 收起來的內容加 `inert`，Tab 不會走進看不到的地方。
- 高度會重新排版，只適合一小塊內容；整頁的面板改動 `transform`。
