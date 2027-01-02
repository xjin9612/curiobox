// 開關款式：液態折射玻璃；水珠拉長流過去，再縮回圓形
Curio.look('switch', 'liquidglass', {
  name: '液態折射玻璃', note: '水珠拉長流過去，再縮回圓形',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '淺色液態玻璃開關，滑塊是一顆有高光的透明水珠。移動到一半時拉到最長、變得最扁，到位再縮回圓形；軌道同時由淡灰藍轉成墨晶色。200ms 完成，不晃動。',
  css: `
    .k { color: #111827; transition: --at .18s cubic-bezier(.2, .85, .25, 1); }
    .tr { width: 58px; height: 34px; border-radius: 99px; background: color-mix(in srgb, #1b2342 calc(var(--at) * 100%), #a9bcd6); box-shadow: inset 0 2px 6px rgb(22 27 51 / .3), inset 0 -1px 0 rgb(255 255 255 / .6), 0 1px 0 #fff; }
    .th { left: 4px; top: 4px; width: 26px; height: 26px; border-radius: 99px; background: radial-gradient(9px 6px at 36% 25%, #fff, transparent), radial-gradient(circle at 60% 80%, #bff1f5, transparent 62%), rgb(255 255 255 / .86); box-shadow: inset 0 0 0 1.5px #fff, inset 0 -4px 7px rgb(88 196 212 / .5), 0 3px 8px rgb(22 27 51 / .34); transform: translateX(calc(var(--at) * 24px)) scale(calc(1 + var(--at) * (1 - var(--at)) * 1.5 + var(--sq, 0) * .14), calc(1 - var(--at) * (1 - var(--at)) * .6 - var(--sq, 0) * .1)); transition: box-shadow .18s; }
    @media (hover: hover) { .k:hover:enabled .th { box-shadow: inset 0 0 0 1.5px #fff, inset 0 -5px 8px rgb(88 196 212 / .72), 0 5px 13px rgb(22 27 51 / .42); } }
    .k:active:enabled .th { --sq: 1; }
    .k[aria-busy=true] .th { animation: breathe 1.1s ease-in-out infinite; }
    @keyframes breathe { 50% { --sq: 1; box-shadow: inset 0 0 0 1.5px #fff, inset 0 -7px 9px rgb(88 196 212 / .9), 0 0 0 5px rgb(88 196 212 / .3); } }
    .k:focus-visible .tr { outline: 2px solid #1f6f86; outline-offset: 3px; }
    .k:disabled { color: #4b5870; }
    .k:disabled .tr { opacity: .5; }
  `
});
