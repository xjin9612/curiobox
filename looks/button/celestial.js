// 按鈕款式：天文星盤；星點沿著黃銅軌道滑過去
Curio.look('button', 'celestial', {
  name: '天文星盤', note: '星點沿著黃銅軌道滑過去',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '午夜藍背景上的黃銅膠囊按鈕，外面套一圈細軌道，軌道上停著一顆星。滑過時星星沿著軌道滑到另一邊，按下軌道跟著收緊，200ms 優雅回復。',
  css: `
    .k { --brass: 216 183 116; padding: 0 24px; margin: 8px; border: 1px solid #e6cc94; border-radius: 99px; color: #141a2b; background: linear-gradient(180deg, #ecd6a4, #cba65b); box-shadow: inset 0 1px 0 rgb(255 255 255 / .55), 0 8px 18px -8px rgb(0 0 0 / .7); transition: transform .18s cubic-bezier(.22, .85, .3, 1), box-shadow .18s, background .18s; }
    .k:not(.quiet)::before { content: ""; position: absolute; inset: -6px; border: 1px solid rgb(var(--brass) / .5); border-radius: 99px; pointer-events: none; transition: transform .18s cubic-bezier(.22, .85, .3, 1), border-color .18s; }
    .k:not(.quiet)::after { content: ""; position: absolute; inset: -12px 0 auto; height: 13px; pointer-events: none; background: radial-gradient(circle, #fffaf0 1.6px, rgb(var(--brass) / .85) 2.6px, transparent 5px) 50% 50% / 13px 13px no-repeat; transform: translateX(-30%); transition: transform .5s cubic-bezier(.3, .7, .2, 1); }
    .second { border-color: rgb(var(--brass) / .6); color: #f3efe4; background: rgb(23 33 58 / .85); }
    .quiet { border-color: transparent; color: #e6d6ae; background: none; box-shadow: none; }
    .danger { --brass: 255 155 144; border-color: #ffc2ba; color: #2a0d10; background: linear-gradient(180deg, #ffbcb4, #f58779); }
    @media (hover: hover) { .k:hover:enabled::before { border-color: rgb(var(--brass) / .95); } .k:hover:enabled::after { transform: translateX(30%); } .primary:hover:enabled { box-shadow: inset 0 1px 0 rgb(255 255 255 / .55), 0 0 18px rgb(var(--brass) / .4); } .second:hover:enabled { background: rgb(36 50 88 / .9); } .quiet:hover:enabled { background: rgb(var(--brass) / .13); } }
    .k:active:enabled { transform: scale(.97); transition-duration: .085s; }
    .k:active:enabled::before { transform: scale(.965, .9); transition-duration: .085s; }
    .k:focus-visible { outline: 2px solid #f3efe4; outline-offset: 7px; }
    .k:disabled { border-color: #3d465e; color: #9aa5be; background: #2b3349; box-shadow: none; }
    .k:disabled::after { display: none; }
  `
});
