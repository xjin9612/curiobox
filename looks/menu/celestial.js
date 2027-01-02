// 選單款式：天文星盤；選項是星座上的星，指到哪顆，光就走到哪顆
Curio.look('menu', 'celestial', {
  name: '天文星盤', note: '選項是星座上的星，指到哪顆，光就走到哪顆',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '深夜藍星圖，左側一條黃銅細線串起每一列的小圓點。指到時一顆亮星沿著線滑到那一列，線的兩側泛起金光，180ms。邊框是雙細線。按鈕是黃銅細框膠囊。',
  css: `
    :host { color: #f3efe4; }
    .k { padding: 0 20px; border: 1px solid rgb(216 183 116 / .75); border-radius: 99px; background: linear-gradient(180deg, #1f2a4b, #141c34); font-weight: 600; transition: border-color .18s, box-shadow .18s, transform .18s cubic-bezier(.22, .85, .3, 1); }
    .m { --from: translateY(calc(-6px * var(--dir, 1))); --in: .18s; --ease: cubic-bezier(.22, .85, .3, 1); padding: 8px 12px 8px 12px; border: 1px solid rgb(216 183 116 / .65); border-radius: 16px; color: #f3efe4; background: radial-gradient(1px 1px at 82% 20%, #fff, transparent), radial-gradient(1.2px 1.2px at 66% 74%, #f3e2b6, transparent), radial-gradient(1px 1px at 92% 58%, #cdd6ea, transparent), linear-gradient(170deg, #1d2848, #111930); box-shadow: inset 0 0 0 3px #131b33, inset 0 0 0 4px rgb(216 183 116 / .24), 0 16px 34px -8px rgb(0 0 0 / .6); }
    .l { background: linear-gradient(rgb(216 183 116 / .55), rgb(216 183 116 / .55)) 13px 50% / 1px calc(100% - 44px) no-repeat; }
    .hl { border-radius: 10px; background: linear-gradient(90deg, rgb(216 183 116 / .3), rgb(216 183 116 / .04)); transition: transform .18s cubic-bezier(.22, .85, .3, 1), height .18s, opacity .14s; z-index: 0; }
    .hl::after { content: ""; position: absolute; left: 4px; top: 50%; width: 19px; height: 19px; translate: 0 -50%; background: #fff3d3; clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); }
    .hl.bad { background: linear-gradient(90deg, rgb(255 155 144 / .3), rgb(255 155 144 / .04)); }
    .r { padding-left: 32px; }
    .r::before { content: ""; position: absolute; left: 10px; top: 50%; width: 7px; height: 7px; translate: 0 -50%; border-radius: 50%; background: #d8b774; box-shadow: 0 0 0 3px #182241; }
    .r.on::before { opacity: 0; }
    .h { color: #bcc5d9; }
    .danger { color: #ffb0a7; }
    .danger::before { background: #ff9b90; }
    .off { color: #97a2bb; }
    .off::before { background: #182241; box-shadow: inset 0 0 0 1.5px #97a2bb, 0 0 0 3px #182241; }
    .r:active:not(.off) { opacity: .8; }
    .sep { height: 9px; }
    .g { padding: 8px 12px 4px 32px; color: #ecd49a; font-family: Georgia, "Noto Serif TC", "Songti TC", serif; letter-spacing: .08em; }
    @media (hover: hover) { .k:hover:enabled { border-color: #f3e2b6; box-shadow: 0 0 14px rgb(216 183 116 / .34); } }
    .k:active:enabled { transform: scale(.97); transition-duration: .085s; }
    .k:focus-visible { outline: 2px solid #f3efe4; outline-offset: 3px; }
    .r:focus-visible { outline: 2px solid #f3efe4; outline-offset: -2px; border-radius: 10px; }
    .k:disabled { color: #97a2bb; border-color: #46506b; }
  `
});
