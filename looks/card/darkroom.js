// 卡片款式：暗房底片；有白邊的相紙，載入時像在顯影
Curio.look('card', 'darkroom', {
  name: '暗房底片', note: '有白邊的相紙，載入時像在顯影',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '深暗背景上放著一張寬白邊手工相紙（下邊略寬如暗房印樣），附底片編號戳記。載入時影像罩著暖琥珀顯影層由暗轉明慢慢顯影，170ms。選中邊緣浮現安全燈光暈。',
  css: `
    :host { color: #1b1815; }
    /* 寬白邊相紙（下緣更寬） */
    .k { padding: 12px 12px 24px; border-radius: 1px; background: linear-gradient(180deg, #faf7f0, #f0eadc); box-shadow: 0 0 0 1px #52483c, 0 14px 28px rgb(0 0 0 / .55); transition: transform .17s ease, box-shadow .17s ease; }
    .k::after { content: "FRAME"; position: absolute; right: 12px; bottom: 5px; font: 700 10px/1 ui-monospace, "SF Mono", Consolas, monospace; letter-spacing: .16em; color: #544a3e; pointer-events: none; }
    .hd { padding-bottom: 4px; }
    .num { font: 700 12px/1.2 ui-monospace, "SF Mono", Consolas, monospace; color: #473c30; }
    .bd { border-radius: 1px; background: #26201a; color: #f6e8cb; font: 700 11px/1.3 ui-monospace, "SF Mono", Consolas, monospace; }
    .sel { width: 18px; height: 18px; border: 1.5px solid #5c4d3b; border-radius: 50%; color: transparent; }
    .k.on { box-shadow: 0 0 0 3px #e8a958, 0 0 24px rgb(232 169 88 / .4), 0 14px 28px rgb(0 0 0 / .55); }
    .k.on .sel { background: #a85c10; border-color: #6e3a06; color: #fff6e6; }
    .med { border: 1px solid #352e27; border-radius: 0; background: #221d18; }
    .med img { filter: grayscale(1) sepia(.3) contrast(1.08); }
    .tt { font-size: 17.5px; font-weight: 750; color: #1a1612; }
    .nt { color: #4a3f33; font: 600 12.5px/1.4 ui-monospace, "SF Mono", Consolas, monospace; }
    .tx { color: #2d2620; }
    .acts { color: #f7e8ca; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 2px; border: 0; background: #231d17; color: #f7e8ca; font-family: ui-monospace, "SF Mono", Consolas, monospace; font-weight: 700; }
    /* 載入時像相紙在顯影盤慢慢顯影 */
    .k.busy .deco2 { z-index: 3; background: linear-gradient(110deg, rgb(232 169 88 / .12) 20%, rgb(232 169 88 / .34) 50%, rgb(232 169 88 / .12) 80%); background-size: 200% 100%; animation: curio-dr-dev 2.2s ease-in-out infinite; }
    .sk { inset: 12px 12px 24px; }
    .sk i { background: linear-gradient(90deg, #3b3126, #5e4b36, #3b3126); background-size: 200% 100%; animation: curio-cd-sk 2s ease-in-out infinite; }
    .k.off { background: #d6cfc2; box-shadow: 0 0 0 1px #52483c; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #4a4239; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-3px) rotate(-.6deg); box-shadow: 0 0 0 1px #d49a4e, 0 18px 32px rgb(0 0 0 / .62); }
      .k.on:hover { box-shadow: 0 0 0 3px #f2ba66, 0 0 28px rgb(232 169 88 / .5), 0 18px 32px rgb(0 0 0 / .62); }
    }
    .k:not(.off):active { transform: translateY(1px) rotate(0deg); transition-duration: .08s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #f2b45a; outline-offset: 4px; }
    @keyframes curio-dr-dev { 0%, 100% { background-position: 100% 0; } 50% { background-position: -100% 0; } }
  `
});
