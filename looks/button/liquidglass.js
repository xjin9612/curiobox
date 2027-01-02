// 按鈕款式：液態折射玻璃；按下像水滴壓扁再彈回
Curio.look('button', 'liquidglass', {
  name: '液態折射玻璃', note: '按下像水滴壓扁再彈回',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '明亮冰青背景上的膠囊按鈕，主要按鈕是墨晶色、次要是透明玻璃，左右邊緣有青紫色散。一團折射光追著游標。按下時橫向變寬、縱向壓扁，放開帶一點過衝彈回，240ms。',
  css: `
    .k { --glow: .4; overflow: hidden; padding: 0 24px; border: 1px solid #2b3c60; border-radius: 99px; color: #f5f9ff; background: linear-gradient(180deg, #2b3b60, #161b33); box-shadow: inset 0 1.5px 1px rgb(255 255 255 / .5), inset 0 -9px 12px -8px rgb(120 210 235 / .6), 0 6px 16px -6px rgb(22 27 51 / .5); transition: transform .18s cubic-bezier(.22, 1.7, .36, 1), box-shadow .18s; }
    .k::before { content: ""; position: absolute; z-index: -1; left: -44px; top: -44px; width: 88px; height: 88px; border-radius: 50%; background: radial-gradient(circle, rgb(110 205 235 / var(--glow)), rgb(170 130 255 / calc(var(--glow) * .6)) 45%, transparent 70%); transform: translate(var(--mx, 34px), var(--my, 0)); opacity: 0; transition: opacity .18s, transform .16s ease-out; }
    .second { --glow: .8; border-color: #fff; color: #111827; background: linear-gradient(180deg, rgb(255 255 255 / .9), rgb(255 255 255 / .42)); box-shadow: inset 5px 0 8px -5px rgb(60 200 225 / .75), inset -5px 0 8px -5px rgb(170 110 255 / .75), inset 0 -6px 10px -7px rgb(90 120 180 / .5), 0 6px 16px -8px rgb(34 52 96 / .42); }
    .quiet { border-color: transparent; color: #1f2c4c; background: none; box-shadow: none; }
    .danger { --glow: .28; border-color: #8d1c10; background: linear-gradient(180deg, #cf3b27, #a01f12); box-shadow: inset 0 1.5px 1px rgb(255 255 255 / .5), inset 0 -9px 12px -8px rgb(255 180 150 / .6), 0 6px 16px -6px rgb(120 20 10 / .5); }
    @media (hover: hover) { .k:hover:enabled::before { opacity: 1; } .quiet:hover:enabled { background: rgb(255 255 255 / .5); } }
    .k:active:enabled { transform: scale(1.04, .88); transition: transform .09s ease-out; }
    .k:focus-visible { outline: 2px solid #2b7288; outline-offset: 3px; }
    .k:disabled { border-color: rgb(255 255 255 / .8); color: #465269; background: rgb(255 255 255 / .45); box-shadow: none; }
  `
});
