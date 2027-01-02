// 進度款式：天文星盤；光點沿著弧線升起又落下，走過的路連成線
Curio.look('progress', 'celestial', {
  name: '天文星盤', note: '光點沿著弧線升起又落下，走過的路連成線',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '深夜藍天幕 54px 高，一條黃銅弧線從左下升到右下，光點沿著弧線走，走過的弧段由虛線變實線。不知道還要多久時，一顆流星反覆劃過；卡住時光點變成紅色並隱隱閃動；完成時光點落定，弧線下亮起一整片星。',
  css: `
    .k { color: #f3efe4; transition: --at .6s cubic-bezier(.3, .6, .3, 1); }
    .v { color: #ecd49a; font-family: Georgia, "Noto Serif TC", "Songti TC", serif; letter-spacing: .04em; }
    .ft { color: #bcc5d9; }
    .tr { --orb: #ffe9b8; height: 54px; margin: 0 0 8px; border-bottom: 1px solid rgb(216 183 116 / .55); }
    .tr::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 18% 78%, #fff 0 1px, transparent 1.6px), radial-gradient(circle at 34% 56%, #cdd6ea 0 1.2px, transparent 1.8px), radial-gradient(circle at 47% 80%, #fff 0 .9px, transparent 1.5px), radial-gradient(circle at 60% 50%, #f3e2b6 0 1.3px, transparent 1.9px), radial-gradient(circle at 74% 72%, #fff 0 1px, transparent 1.6px), radial-gradient(circle at 88% 86%, #cdd6ea 0 1px, transparent 1.6px); opacity: .35; transition: opacity .6s; }
    .fl, .tr::after { inset: 14px 0 -40px; width: auto; border: 1.5px solid #ecd49a; border-radius: 50%; }
    .tr::after { content: ""; position: absolute; border: 1px dashed rgb(216 183 116 / .5); }
    .fl { clip-path: inset(-8px calc((1 - var(--at)) * 100%) 0 -8px); }
    .k:not(.un) .tr { --y: calc(1 - sqrt(max(0, 1 - pow(var(--at) * 2 - 1, 2))) * .74); background: radial-gradient(circle, var(--orb) 0 5px, color-mix(in srgb, var(--orb) 42%, transparent) 6px, transparent 19px) calc(var(--at) * 100% + var(--at) * 40px - 20px) calc(var(--y) * 100% + var(--y) * 40px - 20px) / 40px 40px no-repeat; }
    .un .fl { inset: 12px auto auto 0; width: 90px; height: 6px; border: 0; clip-path: none; border-radius: 99px; background: radial-gradient(circle at calc(100% - 3px) 50%, #fff 0 2.6px, transparent 3px), linear-gradient(90deg, transparent, #fff1cc) 0 50% / 100% 1.5px no-repeat; rotate: 7deg; animation: meteor 1.7s cubic-bezier(.4, 0, .6, 1) infinite; }
    @keyframes meteor { 0% { left: -14%; opacity: .5; } 20%, 80% { opacity: 1; } 100% { left: 84%; top: 36px; opacity: .5; } }
    .slow .tr { --orb: #ff9b90; animation: dim 1.9s ease-in-out infinite; }
    @keyframes dim { 50% { opacity: .6; } }
    .slow .r { color: #ffb3aa; }
    .done .tr::before { opacity: 1; }
  `
});
