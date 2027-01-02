// 滑桿款式：液態折射玻璃；透明水滴像放大鏡，拖快就被拉長
Curio.look('slider', 'liquidglass', {
  name: '液態折射玻璃', note: '透明水滴像放大鏡，拖快就被拉長',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '淺色液態玻璃滑桿：細軌道 6px，滑塊是 42×28px 的透明水滴，底下的軌道透過它看起來變粗。拖動越快水滴越長越扁，停下縮回來；拉過兩端會被扯出 10px。',
  css: `
    .k { --tw: 42px; --sp: max(var(--vx), -1 * var(--vx)); color: #111827; transition: --at .2s cubic-bezier(.2, .85, .25, 1), --vx .24s cubic-bezier(.2, .85, .25, 1); }
    .v { font-weight: 650; }
    .rail { height: 6px; border-radius: 99px; background: rgb(22 27 51 / .2); box-shadow: inset 0 1px 2px rgb(22 27 51 / .28), 0 1px 0 rgb(255 255 255 / .9); }
    .fill { border-radius: 99px; background: linear-gradient(90deg, #1b2342, #2f8aa3); }
    .th { height: 28px; border-radius: 99px; background: linear-gradient(90deg, #2f8aa3 50%, #8fa6c0 50%) 50% 50% / 100% 11px no-repeat, linear-gradient(180deg, rgb(255 255 255 / .95), rgb(226 243 250 / .82)); box-shadow: inset 0 0 0 1.5px #fff, inset 0 -5px 8px rgb(88 196 212 / .34), 0 3px 8px rgb(22 27 51 / .24), 0 10px 20px -6px rgb(34 52 96 / .34); transform: translateX(calc(var(--ov) * 10px)) scale(calc(1 + var(--sp) * .34), calc(1 - var(--sp) * .2)); transition: scale .19s cubic-bezier(.2, .85, .25, 1), box-shadow .19s; }
    .th::after { content: ""; position: absolute; inset: 2px 7px auto; height: 9px; border-radius: 99px; background: linear-gradient(180deg, #fff, rgb(255 255 255 / .1)); }
    .tk i { width: 5px; height: 5px; margin: -2.5px; border-radius: 50%; background: #5f7391; }
    .tk .on { background: #d9f4fa; }
    @media (hover: hover) { .ar:hover .th { box-shadow: inset 0 0 0 1.5px #fff, inset 0 -6px 10px rgb(88 196 212 / .55), 0 4px 10px rgb(22 27 51 / .3), 0 14px 26px -6px rgb(34 52 96 / .44); } }
    .down .ar .th { scale: 1.13; transition-duration: .08s; }
    .th:focus-visible { outline: 2px solid #1f6f86; }
    .k[aria-disabled=true] { color: #4b5870; }
    .k[aria-disabled=true] .ar { opacity: .5; }
  `
});
