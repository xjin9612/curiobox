# 一張卡走完整個流程

選擇、確認、收據都在同一張卡裡換內容。卡片的大小接著變，不跳頁，也不疊視窗。

## 適用情境

- 三步左右、每一步只決定一件事：訂位、改票、報到、領取。
- 前一步的結果下一步會用到，留在同一個地方看得懂。

不適合超過四步的流程、一步要填很多欄位、或需要對照前面內容的比較，這些用步驟頁。

## 實作重點

- 三個畫面放在同一格，只顯示一個；換畫面時先量新的高度，再讓外框從舊高度走到新高度。
- 往前走，新內容從右邊來；往回走，從左邊來。方向一致才知道自己在哪。
- 選到的東西留在下一步的同一個位置，例如座號一直在左上角。
- 焦點移到新畫面的標題，讀螢幕的人才知道換了。

## 原生範例

```html
<section class="onecard" aria-label="預約導覽">
  <div class="onecard-body">
    <form class="onecard-step">
      <h3 tabindex="-1">想參加哪一場？</h3>
      <label><input type="radio" name="slot" value="10:00" checked> 10:00　還有 6 位</label>
      <label><input type="radio" name="slot" value="14:00"> 14:00　還有 2 位</label>
      <button type="submit">下一步</button>
    </form>
    <form class="onecard-step" hidden>
      <h3 tabindex="-1"><b data-slot></b> 導覽，共 1 位</h3>
      <p>集合點在一樓大廳，提早 10 分鐘到。開始前都可以取消。</p>
      <div class="onecard-row"><button type="button" data-back>上一步</button><button type="submit">確認預約</button></div>
    </form>
    <div class="onecard-step" hidden>
      <h3 tabindex="-1"><b data-slot></b> 見</h3>
      <p>報到號碼 <b class="onecard-code">K 27</b></p>
      <p>到現場把這張卡給服務人員看。</p>
      <button type="button" data-back>改時間</button>
    </div>
  </div>
</section>

<style>
  .onecard { width: min(340px, 100%); overflow: hidden; border-radius: 24px; background: #1b1e29; color: #f3f5f9; font: 16px/1.6 system-ui, sans-serif; }
  .onecard-body { display: grid; }
  .onecard-step { grid-area: 1 / 1; display: grid; gap: 12px; align-content: start; height: max-content; margin: 0; padding: 20px; }
  .onecard-step[hidden] { display: none; }
  .onecard h3 { margin: 0; font-size: 20px; line-height: 1.4; outline: 0; }
  .onecard p { margin: 0; color: #b4bac6; }
  .onecard label { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 16px; border-radius: 12px; background: #282c39; cursor: pointer; }
  .onecard label:has(:checked) { outline: 2px solid #eceff5; }
  .onecard-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .onecard button { min-height: 48px; border: 0; border-radius: 12px; background: #eceff5; color: #0b0d12; font: inherit; font-weight: 650; cursor: pointer; }
  .onecard button[data-back] { background: #343949; color: inherit; }
  .onecard-code { color: #f3f5f9; font-size: 28px; letter-spacing: .04em; }
</style>

<script>
  document.querySelectorAll('.onecard').forEach((card) => {
    const steps = [...card.querySelectorAll('.onecard-step')], calm = matchMedia('(prefers-reduced-motion: reduce)');
    let at = 0, run = [];
    const go = (next) => {
      if (next < 0 || next >= steps.length) return;
      // 動到一半又按時，從現在的高度接著走
      const from = card.offsetHeight, way = Math.sign(next - at), old = steps[at], now = steps[next];
      run.forEach((a) => a.cancel());
      steps.forEach((s) => { s.hidden = s !== now; });
      at = next;
      const slot = card.querySelector('[name=slot]:checked').value;
      card.querySelectorAll('[data-slot]').forEach((b) => { b.textContent = slot; });
      now.querySelector('h3').focus({ preventScroll: true });
      if (calm.matches || old === now) return;
      run = [
        card.animate({ height: [from + 'px', card.offsetHeight + 'px'] }, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }),
        now.animate({ transform: [`translateX(${way * 28}px)`, 'none'], opacity: [0, 1] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' })
      ];
    };
    card.addEventListener('submit', (e) => { e.preventDefault(); go(at + 1); });
    card.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) go(at === 2 ? 0 : at - 1); });
  });
</script>
```

## 參數調整

- 高度 `320ms`、內容 `260ms`：內容先到，外框再收尾。
- 橫移距離 `28px`；整個寬度滑過去會像換頁。

## 無障礙與效能

- 每一步是真的 `<form>`，按 Enter 就能往下走。
- 看不到的步驟用 `hidden`，不會被 Tab 走到。
- 送出要等伺服器時，按鈕先停用並寫「正在預約」，成功才換到下一步。
