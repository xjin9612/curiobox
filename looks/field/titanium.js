// 輸入框款式：深海鈦儀表；四角準星在聚焦時往內收攏
Curio.look('field', 'titanium', {
  name: '深海鈦儀表', note: '四角準星在聚焦時往內收攏',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '拉絲深鈦面板，輸入框四周由四枚獨立準星直角夾住，平時微向外張；聚焦時四角向內收攏 4px 鎖定框邊，底部帶細密尺規刻度線，110ms 零回彈。等寬冷青數值與狀態。',
  css: `
    :host { color: #e2ecf7; }
    .k { gap: 8px; padding: 4px; }
    .lb { color: #d8e5f4; font: 600 13px/1.3 ui-monospace, "SF Mono", Consolas, monospace; letter-spacing: .08em; text-transform: uppercase; }
    .req { color: #ff8e80; }
    .cnt { color: #78ccff; font: 650 12px/1.2 ui-monospace, "SF Mono", Consolas, monospace; }
    .box { background: linear-gradient(180deg, #1a2029, #13171e); border-radius: 2px; box-shadow: inset 0 0 0 1px #364150; }
    .st { top: auto; bottom: 0; height: 5px; background: repeating-linear-gradient(90deg, #4b5c72 0 1px, transparent 1px 9px); }
    /* 四角準星框 */
    .fx { inset: -4px; background: linear-gradient(#63c5ff, #63c5ff) 0 0 / 11px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 0 0 / 2px 11px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 0 / 11px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 0 / 2px 11px no-repeat, linear-gradient(#63c5ff, #63c5ff) 0 100% / 11px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 0 100% / 2px 11px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 100% / 11px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 100% / 2px 11px no-repeat; transition: transform .11s cubic-bezier(.2, .8, .2, 1), opacity .11s, filter .11s; opacity: .7; transform: scale(1.02, 1.08); }
    .in { padding: 12px 12px; color: #eef5fc; font-family: ui-monospace, "SF Mono", Consolas, monospace; font-size: 15px; }
    .in::placeholder { color: #95a7bd; opacity: 1; }
    .ic { color: #8ecfff; }
    .un { color: #a7c9e6; font: 600 12.5px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .act { color: #b7d7f2; }
    .msg { color: #a6b7cb; font-size: 13px; }
    .k.on .box { box-shadow: inset 0 0 0 1px #63c5ff; }
    .k.on .fx { opacity: 1; transform: scale(1, 1); inset: -1px; }
    .k.on .st { background: repeating-linear-gradient(90deg, #63c5ff 0 1px, transparent 1px 9px); }
    .k.err .box { box-shadow: inset 0 0 0 1px #ff7b6b; }
    .k.err .fx { opacity: 1; transform: scale(1, 1); inset: -1px; filter: hue-rotate(155deg) saturate(1.4); }
    .k.err .msg { color: #ff9c90; font-weight: 600; }
    .k.off .box { background: #14181e; box-shadow: inset 0 0 0 1px #2f3844; }
    .k.off .fx { opacity: .28; }
    .k.off .in, .k.off .ic, .k.off .un { color: #8b99ab; }
    .k.off .in::placeholder { color: #7e8d9f; }
    @media (hover: hover) {
      .k:not(.off):hover .fx { opacity: .95; transform: scale(1.01, 1.03); }
      .act:hover { background: rgb(99 197 255 / .14); color: #fff; }
    }
    .k:not(.off) .box:active .fx { transform: scale(.99, .96); transition-duration: .06s; }
    .act:active { background: rgb(99 197 255 / .28); }
    .box:has(.in:focus-visible) { outline: 2px solid #63c5ff; outline-offset: 5px; }
    .act:focus-visible { outline: 2px solid #63c5ff; outline-offset: -3px; }
  `
});
