// 核取與單選款式：精密工業硬體；指撥開關往上撥，單選是會鎖住的圓鈕
Curio.look('choice', 'industrial', {
  name: '精密工業硬體', note: '指撥開關往上撥，單選是會鎖住的圓鈕',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '核取用的是電路板上的指撥開關：20×34px 黑色凹槽裡一塊白色撥片，往上撥代表選取，槽底露出訊號橘；60ms 直線到位。部分選取時停在中間，亮一顆琥珀燈。單選是帶金屬圈的圓鈕，按下去沉住並亮燈。',
  css: `
    .k { color: #1d1e20; }
    .it { --at: 0; min-height: 48px; padding: 4px 12px; border-radius: 6px; transition: --at .06s linear, background-color .1s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .5; }
    .it[data-mix=true] .bx { background: radial-gradient(circle at 50% calc(100% - 8px), #fff 0 1.5px, #ffb02e 3px, #8a5200 5.5px, transparent 6px), #18191b; }
    .it.all { border-bottom: 1px solid #a9a69d; border-radius: 6px 6px 0 0; }
    .hd { color: #36373a; }
    .bx { width: 22px; height: 36px; border-radius: 4px; background: linear-gradient(0deg, #ff6a33, #d8481a) 50% 100% / 14px calc(var(--at) * 15px + 3px) no-repeat, #18191b; box-shadow: inset 0 2px 3px #000, 0 0 0 1px #8b8880, 0 1px 0 1px #fff; }
    .mk::after { content: ""; position: absolute; left: 3px; bottom: 3px; width: 16px; height: 15px; border-radius: 2px; background: repeating-linear-gradient(180deg, transparent 0 3px, rgb(0 0 0 / .22) 3px 4px) 50% 50% / 10px 8px no-repeat, linear-gradient(180deg, #fff, #cfcbc1); box-shadow: 0 1px 2px rgb(0 0 0 / .8), inset 0 1px 0 #fff; transform: translateY(calc(var(--at) * -15px)); }
    .k[data-type=radio] .bx { width: 32px; height: 32px; border-radius: 50%; background: radial-gradient(circle, #1a1b1d 61%, transparent 63%), conic-gradient(#f4f2ed, #aaa79e, #fff, #a19e95, #f4f2ed); box-shadow: 0 1px 3px rgb(60 50 35 / .4); }
    .k[data-type=radio] .mk::after { left: 7px; bottom: auto; top: 6px; width: 18px; height: 18px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, #ff5a22 calc(var(--at) * 100%), #8f8c84) 0 3px, transparent 3.6px), linear-gradient(180deg, #fff, #d3cfc6); box-shadow: 0 calc(3px - var(--at) * 3px) 0 #8c897f, 0 0 calc(var(--at) * 9px) #ff5a22; transform: translateY(calc(var(--at) * 2px)); }
    .d { color: #4d4e51; }
    @media (hover: hover) { .it:hover { background-color: rgb(0 0 0 / .06); } .it:hover .mk::after { filter: brightness(1.08); } }
    .it:active:not([data-off=true]) .mk::after { filter: brightness(.82); }
    .it[data-busy=true] .bx { animation: led .8s steps(2, jump-none) infinite; }
    @keyframes led { to { background-color: #ffb02e; } }
    .in:focus-visible + .bx { outline: 2px solid #1d1e20; outline-offset: 4px; }
    .it[data-off=true] { color: #5a5b5e; background: none; }
    .it[data-off=true] .bx { opacity: .42; }
  `
});
