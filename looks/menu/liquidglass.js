// 選單款式：液態折射玻璃；水滴從按鈕流下來攤開，再流到指到的列
Curio.look('menu', 'liquidglass', {
  name: '液態折射玻璃', note: '水滴從按鈕流下來攤開，再流到指到的列',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '淺色液態玻璃浮層，圓角 24px、白色亮邊。展開時從上緣一個小圓角範圍往下流開，220ms；指到的列是一顆膠囊形水滴，移動時跟著流過去。按鈕是白色半透明膠囊。',
  glass: '.m', bend: { radius: 26, rim: 16, power: 34, after: 'blur(9px) saturate(185%)' },
  css: `
    :host { color: #111827; }
    .k { padding: 0 20px; border-radius: 99px; background: linear-gradient(180deg, rgb(255 255 255 / .92), rgb(255 255 255 / .56)); box-shadow: inset 0 0 0 1.5px #fff, inset 0 -6px 12px -8px rgb(90 130 200 / .5), 0 2px 6px rgb(24 40 78 / .1), 0 10px 20px -8px rgb(34 52 96 / .3); font-weight: 600; transition: transform .18s cubic-bezier(.2, .85, .25, 1), box-shadow .18s; }
    .m { --from: translateY(calc(-10px * var(--dir, 1))) scale(.9, .82); --in: .22s; --ease: cubic-bezier(.22, 1.18, .36, 1); transform-origin: 40px 0; padding: 8px; border: 0; border-radius: 26px; color: #111827; background: linear-gradient(165deg, rgb(255 255 255 / .95), rgb(240 247 255 / .84)); -webkit-backdrop-filter: blur(26px) saturate(180%); backdrop-filter: blur(26px) saturate(180%); box-shadow: inset 0 0 0 1.5px #fff, inset 0 -10px 20px -12px rgb(126 112 220 / .34), 0 4px 10px rgb(24 40 78 / .1), 0 22px 44px -12px rgb(34 52 96 / .36); }
    .hl { border-radius: 99px; background: linear-gradient(180deg, rgb(255 255 255 / .8), transparent 60%), rgb(88 180 212 / .34); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .9), inset 0 -4px 8px rgb(47 138 163 / .22), 0 3px 8px rgb(34 82 120 / .16); transition: transform .18s cubic-bezier(.2, .85, .25, 1), height .18s, opacity .12s; }
    .hl.bad { background: linear-gradient(180deg, rgb(255 255 255 / .8), transparent 60%), rgb(226 92 80 / .26); }
    .r { padding: 0 16px; }
    .h { color: #45536b; }
    .danger { color: #a01f15; }
    .off { color: #5b6880; }
    .r:active:not(.off) { transform: scale(.97); transition: transform .07s; }
    .sep { height: 1px; margin: 8px 16px; background: rgb(22 27 51 / .12); }
    .g { padding: 8px 16px 4px; color: #37445c; }
    @media (hover: hover) { .k:hover:enabled { box-shadow: inset 0 0 0 1.5px #fff, inset 0 -8px 14px -8px rgb(88 196 212 / .8), 0 3px 8px rgb(24 40 78 / .14), 0 14px 26px -8px rgb(34 52 96 / .42); } }
    .k:active:enabled { transform: scale(1.03, .92); transition-duration: .08s; }
    .k:focus-visible { outline: 2px solid #1f6f86; outline-offset: 3px; }
    .r:focus-visible { outline: 2px solid #1f6f86; outline-offset: -2px; border-radius: 99px; }
    .k:disabled { color: #5b6880; box-shadow: inset 0 0 0 1.5px #fff; }
  `
});
