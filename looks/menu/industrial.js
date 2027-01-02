// 選單款式：精密工業硬體；排鍵式控制盒，指到哪顆，旁邊的燈就亮
Curio.look('menu', 'industrial', {
  name: '精密工業硬體', note: '排鍵式控制盒，指到哪顆，旁邊的燈就亮',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面鋁控制盒，每一列是一顆寬鍵帽，鍵與鍵之間有深色縫隙。指到時左側小燈亮起訊號橘，按下鍵帽往下沉 2px，沒有彈性。盒子 100ms 直接出現。按鈕是同款鍵帽。',
  css: `
    :host { color: #1d1e20; }
    .k { border-radius: 9px; background: linear-gradient(180deg, #fbf9f5, #e6e3db); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px #a9a69d, 0 3px 0 #a5a197, 0 6px 9px rgb(60 50 35 / .2); font-weight: 650; transition: transform .1s, box-shadow .1s, background .1s; }
    .m { --from: translateY(calc(-3px * var(--dir, 1))); --in: .1s; --out: .06s; padding: 4px; border: 0; border-radius: 12px; color: #1d1e20; background: #2a2b2e; box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), 0 0 0 1px #111214, 0 12px 24px rgb(40 34 22 / .34); }
    .in { overflow: hidden auto; border-radius: 8px; }
    .hl { display: none; }
    .r { padding: 0 12px; background: linear-gradient(180deg, #f8f6f1, #e4e0d8); box-shadow: inset 0 1px 0 #fff, inset 0 -3px 0 #bab6ac; transition: transform .06s linear, box-shadow .06s linear, background .1s; }
    .r:first-child { border-radius: 7px 7px 2px 2px; }
    .r:last-child { border-radius: 2px 2px 7px 7px; }
    .r + .r { margin-top: 4px; }
    .r::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: #a39f95; box-shadow: inset 0 1px 1px rgb(0 0 0 / .45), 0 1px 0 #fff; transition: background .06s, box-shadow .06s; }
    .r.on { background: linear-gradient(180deg, #fff, #efece5); }
    .r.on::before { background: #ff5a22; box-shadow: 0 0 8px #ff5a22; }
    .r:active:not(.off) { transform: translateY(2px); box-shadow: inset 0 2px 3px rgb(0 0 0 / .2); }
    .h { padding: 4px 7px; border: 1px solid #b7b3a8; border-radius: 4px; color: #4d4e51; font: 650 12.5px/1.5 ui-monospace, "SF Mono", Consolas, monospace; }
    .danger { color: #a32c08; }
    .off { color: #545456; background: #d2cec5; box-shadow: none; }
    .off::before { background: none; box-shadow: inset 0 0 0 1px #8b8880; }
    .sep { height: 5px; }
    .g { padding: 4px 12px; color: #d3d0c8; }
    @media (hover: hover) { .k:hover:enabled { background: linear-gradient(180deg, #fff, #f1eee7); } }
    .k:active:enabled, .k[aria-expanded=true] { transform: translateY(3px); box-shadow: inset 0 2px 3px rgb(0 0 0 / .18), 0 0 0 1px #a9a69d; transition-duration: .06s; }
    .k:focus-visible { outline: 2px solid #1d1e20; outline-offset: 5px; }
    .r:focus-visible { outline: 2px solid #1d1e20; outline-offset: -3px; }
    .k:disabled { color: #5a5b5e; background: #d3d0c8; box-shadow: 0 0 0 1px #c0bdb4; }
  `
});
