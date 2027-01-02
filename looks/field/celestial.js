// 輸入框款式：天文星盤；底線是星軌，字越多星越往右走
Curio.look('field', 'celestial', {
  name: '天文星盤', note: '底線是星軌，字越多星越往右走',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '午夜靛藍底無側框，僅留一道虛線黃銅星軌作為底線，兩端有小星點標記。輸入字數化作星軌上的四角星光點，依比例向右滑動，190ms；聚焦時星軌轉亮金色，錯誤轉暗珊瑚。',
  css: `
    :host { color: #f1e6cd; }
    .k { gap: 4px; padding-bottom: 4px; }
    .lb { color: #f3e4be; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-size: 14.5px; letter-spacing: .07em; }
    .req { color: #ff9c86; }
    .cnt { color: #e8cfa0; font-size: 12.5px; }
    .box { background: rgb(16 23 43 / .35); border-radius: 0; }
    /* 虛線黃銅星軌 */
    .st { top: auto; bottom: 0; height: 1px; border-bottom: 1.5px dashed #b9995a; opacity: .85; transition: border-color .19s, opacity .19s; }
    .st::before, .st::after { content: ""; position: absolute; bottom: -3.5px; width: 6px; height: 6px; border-radius: 50%; background: #d8b774; }
    .st::before { left: 0; }
    .st::after { right: 0; }
    /* 隨字數滑動的四角星光點 */
    .fx { top: auto; bottom: -5px; left: calc(var(--at, 0) * (100% - 11px)); right: auto; width: 11px; height: 11px; background: #f6dc99; clip-path: polygon(50% 0, 64% 36%, 100% 50%, 64% 64%, 50% 100%, 36% 64%, 0 50%, 36% 36%); filter: drop-shadow(0 0 6px rgb(246 220 153 / .8)); transition: left .19s cubic-bezier(.25, .8, .3, 1), transform .19s, background-color .19s; }
    .in { padding: 12px 8px; color: #f8f1df; background: transparent; }
    .in::placeholder { color: #b7c2da; opacity: 1; }
    .ic { color: #e2c583; width: 32px; padding-left: 4px; }
    .un { color: #e6cf9b; padding-right: 8px; }
    .act { color: #edd7a8; }
    .msg { color: #cad4e8; font-size: 13px; }
    .k.on .st { border-bottom-style: solid; border-color: #f3d792; opacity: 1; }
    .k.on .fx { transform: scale(1.25) rotate(45deg); }
    .k.err .st { border-bottom-style: solid; border-color: #ff8e78; }
    .k.err .fx { background: #ff8e78; filter: drop-shadow(0 0 6px rgb(255 142 120 / .85)); }
    .k.err .msg { color: #ffb2a2; font-weight: 600; }
    .k.off .st { border-color: #79849b; opacity: .65; }
    .k.off .fx { background: #9aa5bb; filter: none; }
    .k.off .in, .k.off .ic, .k.off .un { color: #b6c0d4; }
    .k.off .in::placeholder { color: #a1acc4; }
    @media (hover: hover) {
      .k:not(.off):hover .st { border-color: #e6c982; }
      .act:hover { background: rgb(216 183 116 / .16); border-radius: 50%; }
    }
    .k:not(.off) .box:active .fx { transform: scale(1.38) rotate(45deg); transition-duration: .09s; }
    .k:not(.off) .box:active { background: rgb(216 183 116 / .08); }
    .act:active { background: rgb(216 183 116 / .28); border-radius: 50%; }
    .box:has(.in:focus-visible) { outline: 2px solid #f3d792; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #f3d792; outline-offset: -3px; border-radius: 50%; }
  `
});
