// 開關款式：清水模美術館；石塊沉沉滑進另一端的凹槽
Curio.look('switch', 'concrete', {
  name: '清水模美術館', note: '石塊沉沉滑進另一端的凹槽',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '清水模牆面上的開關：直角凹槽裡一塊有模板孔的混凝土方塊，光從左上斜斜照下來，影子落在槽底。切換時起步慢、到位穩，150ms；開啟時槽底露出深群青色。',
  css: `
    .k { color: #1e2024; transition: --at .15s cubic-bezier(.5, .05, .2, 1); }
    .tr { width: 60px; height: 32px; border-radius: 2px; background: color-mix(in srgb, #223a70 calc(var(--at) * 100%), #a7adb6); box-shadow: inset 3px 4px 5px rgb(20 24 32 / .42), inset -1px -1px 0 rgb(255 255 255 / .7), 0 0 0 1px #8c929c; transition: box-shadow .15s; }
    .th { left: 3px; top: 3px; width: 27px; height: 26px; border-radius: 1px; background: radial-gradient(circle at 50% 50%, #7d838d 0 2.5px, transparent 3px), linear-gradient(135deg, #f7f8fa, #ccd0d6); box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #a9afb8, 4px 5px 5px rgb(10 14 24 / .45); transform: translateX(calc(var(--at) * 27px)); transition: box-shadow .15s, scale .15s; }
    @media (hover: hover) { .k:hover:enabled .tr { box-shadow: inset 3px 4px 5px rgb(20 24 32 / .42), inset -1px -1px 0 rgb(255 255 255 / .7), 0 0 0 2px #494e56; } }
    .k:active:enabled .th { scale: .96; box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #a9afb8, 1px 1px 2px rgb(10 14 24 / .5); transition-duration: .07s; }
    .k[aria-busy=true] .th { animation: sun 1.3s ease-in-out infinite alternate; }
    @keyframes sun { to { box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #a9afb8, -4px 5px 5px rgb(10 14 24 / .45); } }
    .k:focus-visible .tr { outline: 2px solid #1e2024; outline-offset: 4px; }
    .k:disabled { color: #565b64; }
    .k:disabled .tr { opacity: .5; }
  `
});
