# 原生頁面與狀態轉場

使用瀏覽器內建 `document.startViewTransition()` 實作方向滑動與元素共享轉場。

## 適用情境

- 分頁切換、清單點入詳情頁、篩選檢視切換（格狀 ↔ 列表）。
- 不支援 View Transitions API 的瀏覽器會直接更新 DOM，不影響功能。

## 實作重點

- 先判斷 `'startViewTransition' in document` 與減少動態設定，再決定是否包裹狀態更新。
- 透過 `dataset.dir` 區分前進或返回，讓動畫方向與操作意圖一致。

## 原生範例

```html
<div class="vt-tabs" role="tablist">
  <button type="button" data-i="0" aria-selected="true">總覽</button>
  <button type="button" data-i="1" aria-selected="false">紀錄</button>
  <button type="button" data-i="2" aria-selected="false">設定</button>
</div>
<section class="vt-panel">總覽內容</section>

<style>
  .vt-panel {
    view-transition-name: vt-card;
    padding: 24px;
    border-radius: 16px;
    background: rgb(255 255 255 / 0.08);
    margin-top: 12px;
  }
  ::view-transition-old(vt-card) {
    animation: vt-out 220ms ease both;
  }
  ::view-transition-new(vt-card) {
    animation: vt-in 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }
  :root[data-dir="back"]::view-transition-old(vt-card) { animation-name: vt-out-back; }
  :root[data-dir="back"]::view-transition-new(vt-card) { animation-name: vt-in-back; }
  @keyframes vt-out { to { opacity: 0; transform: translateX(-18px); } }
  @keyframes vt-in { from { opacity: 0; transform: translateX(18px); } }
  @keyframes vt-out-back { to { opacity: 0; transform: translateX(18px); } }
  @keyframes vt-in-back { from { opacity: 0; transform: translateX(-18px); } }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
  }
</style>

<script>
  const texts = ['總覽內容', '紀錄內容', '設定內容'];
  const tabs = [...document.querySelectorAll('.vt-tabs button')];
  const panel = document.querySelector('.vt-panel');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.i);
      if (next === current) return;
      document.documentElement.dataset.dir = next > current ? 'next' : 'back';
      const apply = () => {
        current = next;
        tabs.forEach((b, i) => b.setAttribute('aria-selected', String(i === next)));
        panel.textContent = texts[next];
      };
      if (document.startViewTransition && !reduce.matches) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
    });
  });
</script>
```

## 參數調整

- 切換時長維持在 `200ms` 到 `280ms`，避免使用者等待感過重。
- 每個畫面中的 `view-transition-name` 必須唯一，否則轉場會取消。

## 無障礙與效能

- 減少動態時繞過 `startViewTransition` 直接更新 DOM。
- 瀏覽器不支援時完全零錯誤降級。
