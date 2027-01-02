// 提示通知款式：深海鈦儀表；左側刻度一格一格熄掉
Curio.look('notice', 'titanium', {
  name: '深海鈦儀表', note: '左側刻度一格一格熄掉',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深海拉絲鈦儀表通知條，左側直排 6 格實體倒數刻度燈，隨剩餘比例一格一格熄滅。等寬冷青字樣，110ms 零回彈。',
  css: `
    :host { color: #e8f1fb; }
    .k { padding: 12px 12px 12px 28px; border-radius: 2px; background: repeating-linear-gradient(90deg, rgb(255 255 255 / .02) 0 1px, transparent 1px 4px), linear-gradient(180deg, #1e2630, #131820); box-shadow: inset 0 0 0 1px #445366, 0 12px 24px rgb(0 0 0 / .45); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); transition: box-shadow .11s, transform .11s; }
    /* 左側 6 格倒數刻度，隨 --at 一格格熄掉 */
    .deco { right: auto; left: 7px; top: 8px; bottom: 8px; width: 9px; background: repeating-linear-gradient(0deg, #63c5ff 0 5px, transparent 5px 8px); mask: linear-gradient(to top, #000 calc(var(--at, 1) * 100%), rgb(255 255 255 / .18) calc(var(--at, 1) * 100%)); -webkit-mask: linear-gradient(to top, #000 calc(var(--at, 1) * 100%), rgb(255 255 255 / .18) calc(var(--at, 1) * 100%)); }
    .k-ok .deco { background: repeating-linear-gradient(0deg, #6de0a3 0 5px, transparent 5px 8px); }
    .k-warn .deco { background: repeating-linear-gradient(0deg, #f5c35b 0 5px, transparent 5px 8px); }
    .k-danger .deco { background: repeating-linear-gradient(0deg, #ff7b6b 0 5px, transparent 5px 8px); }
    .ic { color: #7ed0ff; }
    .k-ok .ic { color: #7be3ad; }
    .k-warn .ic { color: #ffd070; }
    .k-danger .ic { color: #ff9487; }
    .tt { font: 700 14.5px/1.3 ui-monospace, "SF Mono", Consolas, monospace; color: #f2f8ff; }
    .tx { color: #c4d3e3; font-size: 13px; }
    .tm { color: #8ed4ff; font: 700 12px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .act { border: 1px solid #63c5ff; border-radius: 2px; background: rgb(99 197 255 / .14); color: #edf7ff; font: 700 13px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .cls { color: #cfe2f5; border-radius: 2px; }
    .bar { display: none; }
    @media (hover: hover) {
      .k:hover { box-shadow: inset 0 0 0 1px #63c5ff, 0 12px 24px rgb(0 0 0 / .48); }
      .act:hover { background: #63c5ff; color: #0e141c; }
      .cls:hover { background: rgb(99 197 255 / .18); }
    }
    .k:active { transform: scale(.992); transition-duration: .06s; }
    .act:active { background: #9bd9ff; color: #0e141c; }
    .cls:active { background: rgb(99 197 255 / .3); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #63c5ff; outline-offset: 2px; }
    .k { animation: come .13s cubic-bezier(.2, .9, .3, 1); }
    @keyframes come { from { clip-path: inset(50% 0 50% 0); } to { clip-path: inset(0); } }
  `
});
