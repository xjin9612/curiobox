// 提示通知款式：精密工業硬體；印字紙帶一格一格推出來
Curio.look('notice', 'industrial', {
  name: '精密工業硬體', note: '印字紙帶一格一格推出來',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '從左側深灰金屬機槽推出的印字紙帶，右端帶鋸齒撕紙輪廓（clip-path），左側機口嵌一顆依語意變色的圓形狀態燈。等寬字體，倒數條像走紙進度，70ms 線性無彈性。',
  css: `
    :host { color: #1d1e20; }
    .k { padding: 12px 24px; background: repeating-linear-gradient(0deg, rgb(0 0 0 / .025) 0 1px, transparent 1px 4px), linear-gradient(180deg, #fbf9f2, #f1ede2); border-left: 14px solid #1f2124; box-shadow: inset 0 1px 0 #fff, 0 2px 0 #bab5a8, 0 10px 18px rgb(55 46 32 / .2); clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 10%, 100% 20%, calc(100% - 10px) 30%, 100% 40%, calc(100% - 10px) 50%, 100% 60%, calc(100% - 10px) 70%, 100% 80%, calc(100% - 10px) 90%, 100% 100%, 0 100%); transition: transform .07s linear, filter .07s linear; }
    /* 左側出紙槽與狀態燈 */
    .deco { right: auto; width: 10px; background: #222427; }
    .ic { width: 20px; height: 20px; border-radius: 50%; background: #26282c; color: #f6f4ef; }
    .ic svg.i { width: 13px; height: 13px; }
    .k-info .ic { background: #1e4b8f; }
    .k-ok .ic { background: #1d6338; }
    .k-warn .ic { background: #8f4f00; }
    .k-danger .ic { background: #b52408; }
    .tt { font: 750 14.5px/1.3 ui-monospace, "SF Mono", Consolas, monospace; color: #1b1c1e; }
    .tx { color: #36383c; font: 500 13px/1.4 ui-monospace, "SF Mono", Consolas, monospace; }
    .tm { padding: 4px 8px; border: 1px solid #9f9a8e; background: #ebe6d9; color: #2b2d30; font: 700 12px/1.3 ui-monospace, "SF Mono", Consolas, monospace; }
    .act { border: 1px solid #2b2d30; border-radius: 4px; background: #2b2d30; color: #faf8f2; font: 700 13px/1 ui-monospace, "SF Mono", Consolas, monospace; padding: 0 12px; }
    .cls { color: #2b2d30; border-radius: 4px; }
    .bar { height: 4px; background: #d6d0c2; }
    .bf { background: #2b2d30; }
    .k-ok .bf { background: #1d6338; }
    .k-warn .bf { background: #a15a00; }
    .k-danger .bf { background: #b52408; }
    @media (hover: hover) {
      .k:hover { filter: brightness(1.015); }
      .act:hover { background: #ff5a22; border-color: #a33008; color: #161719; }
      .cls:hover { background: #e3ddd0; }
    }
    .k:active { transform: translateX(1px) translateY(1px); }
    .act:active { background: #d9430f; border-color: #7d2305; color: #fff; }
    .cls:active { background: #cfc8b8; }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #1d1e20; outline-offset: 2px; }
    .k { animation: come .3s steps(12); }
    @keyframes come { from { clip-path: inset(-20px 100% -20px 0); transform: translateX(6px); } to { clip-path: inset(-20px 0 -20px 0); } }
  `
});
