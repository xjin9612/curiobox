// 選單款式：白瓷浮雕；指到的列像淺碟往下凹，釉光聚在邊緣
Curio.look('menu', 'porcelain', {
  name: '白瓷浮雕', note: '指到的列像淺碟往下凹，釉光聚在邊緣',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白瓷盤，圓角 20px、釉面高光、柔和雙層陰影。指到的列凹成一個淺碟，底部積著淡藍釉，移動 180ms；選中的列左邊有一點窯藍。浮層由上往下淡入並放大。',
  css: `
    :host { color: #233042; }
    .k { border-radius: 14px; background: linear-gradient(180deg, #fff, #f1ece3); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px rgb(150 134 110 / .4), 0 2px 4px rgb(68 58 46 / .1), 0 8px 16px -6px rgb(68 58 46 / .28); font-weight: 650; transition: transform .18s cubic-bezier(.22, .85, .28, 1), box-shadow .18s; }
    .m { --from: translateY(calc(-8px * var(--dir, 1))) scale(.97); --in: .18s; --ease: cubic-bezier(.22, .85, .28, 1); padding: 8px; border: 0; border-radius: 20px; color: #233042; background: radial-gradient(120% 60px at 30% 0, #fff, transparent), linear-gradient(175deg, #fdfcfa, #f2ede4); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 4px rgb(120 104 82 / .14), 0 0 0 1px rgb(150 134 110 / .3), 0 4px 8px rgb(68 58 46 / .1), 0 20px 36px -10px rgb(68 58 46 / .34); }
    .hl { border-radius: 14px; background: radial-gradient(70% 120% at 50% 100%, rgb(30 75 143 / .16), transparent), #ebe5da; box-shadow: inset 0 3px 5px rgb(68 58 46 / .26), inset 0 -1.5px 0 #fff; transition: transform .18s cubic-bezier(.22, .85, .28, 1), height .18s, opacity .14s; }
    .hl.bad { background: radial-gradient(70% 120% at 50% 100%, rgb(168 50 45 / .2), transparent), #f0e2da; }
    .r { padding: 0 16px; }
    .r[aria-selected=true] .w::before { content: ""; display: inline-block; width: 8px; height: 8px; margin-inline-end: 8px; border-radius: 50%; background: radial-gradient(circle at 36% 30%, #7fa5dc, #1e4b8f 60%); }
    .h { color: #4d5665; }
    .danger { color: #9a2a25; }
    .off { color: #636b78; }
    .r:active:not(.off) { transform: translateY(1px); }
    .sep { height: 2px; margin: 8px 16px; border-radius: 2px; background: #ddd5c7; box-shadow: 0 1px 0 #fff; }
    .g { padding: 8px 16px 4px; color: #1e4b8f; }
    @media (hover: hover) { .k:hover:enabled { transform: translateY(-1px); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px rgb(150 134 110 / .5), 0 3px 6px rgb(68 58 46 / .12), 0 14px 22px -8px rgb(68 58 46 / .38); } }
    .k:active:enabled { transform: translateY(1px) scale(.98); box-shadow: inset 0 2px 4px rgb(68 58 46 / .24), 0 0 0 1px rgb(150 134 110 / .4); transition-duration: .085s; }
    .k:focus-visible { outline: 2px solid #1e4b8f; outline-offset: 3px; }
    .r:focus-visible { outline: 2px solid #1e4b8f; outline-offset: -2px; border-radius: 14px; }
    .k:disabled { color: #5d6675; background: #e6e0d6; box-shadow: none; }
  `
});
