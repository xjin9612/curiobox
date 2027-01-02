// 開關款式：夜幕毛玻璃；珠子滑過去，光跟著灌滿軌道
Curio.look('switch', 'nightglass', {
  name: '夜幕毛玻璃', note: '珠子滑過去，光跟著灌滿軌道',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃軌道 56×32px、全圓角。白珠滑動時，淡藍到白的光從左邊跟著灌滿軌道，外圍泛起柔光；按住時珠子往前進的方向拉長 5px，180ms 到位。',
  css: `
    .k { color: #f3f5f9; transition: --at .18s cubic-bezier(.2, .8, .2, 1); }
    .tr { width: 56px; height: 32px; border-radius: 99px; background: rgb(255 255 255 / .13); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .24), inset 0 2px 5px rgb(0 0 0 / .4), 0 0 calc(var(--at) * 20px) rgb(168 212 255 / .55); transition: background .18s; }
    .tr::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: linear-gradient(90deg, #6ea3ff, #dcecff); clip-path: inset(0 calc((1 - var(--at)) * 100%) 0 0); }
    .th { left: 4px; top: 4px; width: 24px; height: 24px; border-radius: 99px; background: linear-gradient(180deg, #fff, #d9e0ec); box-shadow: 0 1px 2px rgb(0 0 0 / .4), 0 4px 8px rgb(0 0 0 / .28); transform: translateX(calc(var(--at) * 24px)); transition: width .16s cubic-bezier(.2, .8, .2, 1), margin .16s cubic-bezier(.2, .8, .2, 1), box-shadow .2s; }
    @media (hover: hover) { .k:hover:enabled .tr { background: rgb(255 255 255 / .2); } .k:hover:enabled .th { box-shadow: 0 1px 2px rgb(0 0 0 / .4), 0 0 0 5px rgb(168 212 255 / .26); } }
    .k:active:enabled .th { width: 29px; margin-left: calc(var(--at) * -5px); }
    .k[aria-busy=true] .th { animation: wait 1s ease-in-out infinite; }
    @keyframes wait { 50% { box-shadow: 0 0 0 7px rgb(168 212 255 / .34), 0 0 18px #a8d4ff; } }
    .k:focus-visible .tr { outline: 2px solid #a8d4ff; outline-offset: 3px; }
    .k:disabled { color: #a9b0bd; }
    .k:disabled .tr { opacity: .45; }
  `
});
