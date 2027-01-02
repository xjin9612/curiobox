// 按鈕款式：夜幕毛玻璃；光跟著游標在鍵面上走
Curio.look('button', 'nightglass', {
  name: '夜幕毛玻璃', note: '光跟著游標在鍵面上走',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '近黑背景上的亮玻璃按鈕，圓角 13px，頂邊一條高光，鍵面有一團光跟著游標；次要按鈕是透明毛玻璃。滑過上移 1px，按下縮到 0.96，80ms 下去、180ms 回來。',
  css: `
    .k { border: 1px solid #fff; border-radius: 13px; color: #0b0d12; background: radial-gradient(64px circle at var(--mx, 50%) var(--my, 0), rgb(255 255 255 / var(--hot, 0)), transparent), linear-gradient(180deg, #fff, #ccd4e4); box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgb(0 0 0 / .34), 0 4px 10px rgb(0 0 0 / .24); transition: transform .18s cubic-bezier(.2, .8, .2, 1), box-shadow .18s; }
    .second { border-color: rgb(255 255 255 / .3); color: #f3f5f9; background: radial-gradient(72px circle at var(--mx, 50%) var(--my, 0), rgb(255 255 255 / calc(var(--hot, 0) * .2)), transparent), linear-gradient(180deg, rgb(255 255 255 / .2), rgb(255 255 255 / .06)), rgb(32 34 42 / .7); -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%); }
    .quiet { border-color: transparent; color: #e4e9f3; background: rgb(255 255 255 / calc(var(--hot, 0) * .13)); box-shadow: none; }
    .danger { border-color: #ffe1dd; color: #2a0704; background: radial-gradient(64px circle at var(--mx, 50%) var(--my, 0), rgb(255 255 255 / calc(var(--hot, 0) * .8)), transparent), linear-gradient(180deg, #ffc9c3, #ff9d94); }
    @media (hover: hover) { .k:hover:enabled { --hot: 1; transform: translateY(-1px); } .k:not(.quiet):hover:enabled { box-shadow: inset 0 1px 0 #fff, 0 2px 4px rgb(0 0 0 / .3), 0 8px 22px -6px rgb(168 212 255 / .65); } }
    .k:active:enabled { transform: translateY(1px) scale(.96); transition-duration: .08s; }
    .k:focus-visible { outline: 2px solid #a8d4ff; outline-offset: 3px; }
    .k:disabled { border-color: rgb(255 255 255 / .16); color: #a9b0bd; background: rgb(60 64 76 / .7); box-shadow: none; }
  `
});
