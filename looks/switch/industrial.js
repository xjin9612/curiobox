// 開關款式：精密工業硬體；船型開關翹向另一邊，燈號亮起
Curio.look('switch', 'industrial', {
  name: '精密工業硬體', note: '船型開關翹向另一邊，燈號亮起',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面鋁機身上的船型開關：黑色塑膠外框裡一片會翹動的鍵面，左邊印圓圈、右邊印直線。切換時鍵面以中線為軸翻轉 26 度，被壓下的一邊變暗，直線亮起訊號橘，80ms 直線到位，沒有彈跳。',
  css: `
    .k { color: #1d1e20; transition: --at .08s linear; }
    .tr { width: 64px; height: 36px; border-radius: 9px; background: #17181a; box-shadow: inset 0 2px 3px rgb(0 0 0 / .8), 0 1px 0 #fff, 0 0 0 1px #a9a69d; perspective: 150px; }
    .th { inset: 4px; border-radius: 5px; background: linear-gradient(90deg, color-mix(in srgb, #505359 calc(var(--at) * 100%), #26282b), #3a3c40 50%, color-mix(in srgb, #26282b calc(var(--at) * 100%), #505359)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), inset 0 -1px 0 rgb(0 0 0 / .5); transform: rotateY(calc((var(--at) - .5) * 26deg)); transition: filter .1s; }
    .th::before, .th::after { content: ""; position: absolute; top: 50%; translate: 0 -50%; }
    .th::before { left: 9px; width: 10px; height: 10px; border: 2px solid #c9c6be; border-radius: 50%; opacity: calc(1 - var(--at) * .55); }
    .th::after { right: 12px; width: 3px; height: 13px; border-radius: 1px; background: color-mix(in srgb, #ff6a33 calc(var(--at) * 100%), #8b8a86); box-shadow: 0 0 calc(var(--at) * 9px) #ff5a22; }
    @media (hover: hover) { .k:hover:enabled .th { filter: brightness(1.2); } }
    .k:active:enabled .th { filter: brightness(.86); }
    .k[aria-busy=true] .th::after { animation: led .8s steps(2, jump-none) infinite; }
    @keyframes led { from { background: #8b8a86; box-shadow: none; } to { background: #ffb02e; box-shadow: 0 0 9px #ffb02e; } }
    .k:focus-visible .tr { outline: 2px solid #1d1e20; outline-offset: 4px; }
    .k:disabled { color: #5a5b5e; }
    .k:disabled .tr { opacity: .45; }
  `
});
