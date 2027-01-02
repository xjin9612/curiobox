// 核取與單選款式：夜幕毛玻璃；一圈光沿著邊框跑完，勾才亮起來
Curio.look('choice', 'nightglass', {
  name: '夜幕毛玻璃', note: '一圈光沿著邊框跑完，勾才亮起來',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃小格 26px、圓角 9px（單選為圓形）。選取時一圈藍白光從頂端沿著邊框跑一圈，同時勾從左下畫到右上，中間保持透明不填滿；180ms。部分選取時光只跑半圈，中間是一道光線。按下時整格縮小 8%。',
  css: `
    .k { --g: #a8d4ff; color: #f3f5f9; }
    .hd { color: #cdd3de; }
    .it { --at: 0; padding: 8px 8px; border-radius: 12px; transition: --at .18s cubic-bezier(.3, .7, .2, 1), background-color .18s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .5; }
    .it.all { border-bottom: 1px solid rgb(255 255 255 / .16); }
    .bx { width: 26px; height: 26px; border-radius: 9px; background: rgb(255 255 255 / .07); box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / .42), inset 0 2px 5px rgb(0 0 0 / .4); transition: transform .16s cubic-bezier(.2, .8, .2, 1); }
    .bx::before { content: ""; position: absolute; inset: 0; padding: 2.5px; border-radius: inherit; background: conic-gradient(#fff, var(--g) calc(var(--at) * 360deg), transparent 0); -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); filter: drop-shadow(0 0 4px rgb(120 180 255 / .9)); opacity: min(1, var(--at) * 9); }
    .mk::after { content: ""; position: absolute; left: 6px; top: 7px; width: 14px; height: 11px; background: #fff; clip-path: polygon(0 52%, 14% 38%, 37% 64%, 86% 0, 100% 14%, 38% 100%); filter: drop-shadow(0 0 3px var(--g)); -webkit-mask: linear-gradient(90deg, #000 calc(var(--at) * 130% - 30%), transparent calc(var(--at) * 130%)); mask: linear-gradient(90deg, #000 calc(var(--at) * 130% - 30%), transparent calc(var(--at) * 130%)); }
    .it[data-mix=true] .mk::after { left: 7px; top: 12px; width: 12px; height: 2.5px; border-radius: 2px; clip-path: none; -webkit-mask: none; mask: none; }
    .k[data-type=radio] .bx { border-radius: 50%; }
    .k[data-type=radio] .mk::after { left: 8px; top: 8px; width: 10px; height: 10px; border-radius: 50%; clip-path: none; -webkit-mask: none; mask: none; transform: scale(var(--at)); }
    .d { color: #b4bac6; }
    @media (hover: hover) { .it:hover { background-color: rgb(255 255 255 / .08); } }
    .it:active:not([data-off=true]) .bx { transform: scale(.92); transition-duration: .07s; }
    .it[data-busy=true] .bx::before { opacity: 1; background: conic-gradient(transparent 40%, var(--g)); animation: run .9s linear infinite; }
    @keyframes run { to { rotate: 1turn; } }
    .in:focus-visible + .bx { outline: 2px solid #a8d4ff; outline-offset: 3px; }
    .it[data-off=true] { color: #a9b0bd; background: none; }
    .it[data-off=true] .bx { opacity: .45; }
  `
});
