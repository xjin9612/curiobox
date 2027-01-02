// 按鈕款式：清水模美術館；一道斜光掃過混凝土面
Curio.look('button', 'concrete', {
  name: '清水模美術館', note: '一道斜光掃過混凝土面',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '冷灰清水模牆面上的按鈕，圓角只有 2px，四角有模板孔，深群青實塊，沒有陰影。滑過時一道斜切的光從左邊滑進來停在鍵面上，按下只下沉 1px，安靜沉穩。',
  css: `
    .k { --hole: rgb(255 255 255 / .5); overflow: hidden; padding: 0 28px; border-radius: 2px; color: #fff; background: #223a70; transition: transform .14s cubic-bezier(.2, .7, .2, 1), background .14s; }
    .k::before { content: ""; position: absolute; z-index: -1; inset: 0 34% 0 -30%; background: rgb(255 255 255 / .15); transform: translateX(-110%) skewX(-24deg); transition: transform .32s cubic-bezier(.2, .7, .2, 1); }
    .k:not(.quiet)::after { content: ""; position: absolute; inset: 6px; pointer-events: none; background: radial-gradient(circle, var(--hole) 1.2px, transparent 1.7px) 0 0 / 4px 4px, radial-gradient(circle, var(--hole) 1.2px, transparent 1.7px) 100% 0 / 4px 4px, radial-gradient(circle, var(--hole) 1.2px, transparent 1.7px) 0 100% / 4px 4px, radial-gradient(circle, var(--hole) 1.2px, transparent 1.7px) 100% 100% / 4px 4px; background-repeat: no-repeat; }
    .second { --hole: rgb(30 32 36 / .5); color: #1e2024; background: #c3c8cf; }
    .second::before { background: rgb(255 255 255 / .42); }
    .quiet { color: #223a70; background: none; }
    .quiet::before { background: rgb(34 58 112 / .1); }
    .danger { background: #9b2226; }
    @media (hover: hover) { .k:hover:enabled::before { transform: skewX(-24deg); } }
    .k:active:enabled { transform: translateY(2px); box-shadow: inset 2px 3px 4px rgb(16 20 30 / .5); transition-duration: .07s; }
    .primary:active:enabled { background: #1a2d57; }
    .second:active:enabled { background: #b0b6bf; }
    .danger:active:enabled { background: #7f1a1e; }
    .k.only { padding: 0; }
    .k:focus-visible { outline: 2px solid #1e2024; outline-offset: 3px; }
    .k:disabled { --hole: rgb(73 78 86 / .4); color: #494e56; background: #c4c8ce; }
  `
});
