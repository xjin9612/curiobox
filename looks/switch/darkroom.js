// 開關款式：暗房底片；燈絲先紅再亮，整條慢慢暖起來
Curio.look('switch', 'darkroom', {
  name: '暗房底片', note: '燈絲先紅再亮，整條慢慢暖起來',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '暖炭黑底上的安全燈開關：滑塊是一顆磨砂燈泡，關著時看得到暗暗的燈絲。推過去後燈絲先轉紅，再亮成琥珀色，光暈比滑塊晚一點才擴散到軌道上；關掉時餘光慢慢退。滑動 170ms。',
  css: `
    .k { color: #f1eadf; transition: --at .17s cubic-bezier(.22, .8, .25, 1); }
    .tr { width: 56px; height: 32px; border-radius: 99px; background: #211c18; box-shadow: inset 0 0 0 1px #5a4d41, inset 0 2px 6px rgb(0 0 0 / .7); transition: box-shadow .17s; }
    .tr::before { content: ""; position: absolute; z-index: -1; inset: 1px; border-radius: inherit; background: radial-gradient(46px 30px at 78% 50%, #e8a958, rgb(178 78 30 / .5) 62%, transparent); opacity: 0; transition: opacity .5s ease-out; }
    .k[aria-checked=true] .tr::before { opacity: .85; transition: opacity .32s ease-in .08s; }
    .th { left: 4px; top: 4px; width: 24px; height: 24px; border-radius: 50%; background: radial-gradient(circle at 34% 28%, rgb(255 255 255 / .5), transparent 34%), #6f6257; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .16), 0 2px 5px rgb(0 0 0 / .6); transform: translateX(calc(var(--at) * 24px)); }
    .th::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle at 42% 38%, #fffaf0, #ffd391 46%, #e8a958); box-shadow: 0 0 16px 2px rgb(232 169 88 / .75); opacity: 0; transition: opacity .42s ease-out; }
    .k[aria-checked=true] .th::before { opacity: 1; transition: opacity .24s ease-in .07s; }
    .th::after { content: ""; position: absolute; left: 7px; top: 9px; width: 10px; height: 6px; border: 1.5px solid color-mix(in srgb, #d2521c calc(var(--at) * 100%), #2c2620); border-bottom: 0; border-radius: 5px 5px 0 0; }
    @media (hover: hover) { .k:hover:enabled .tr { box-shadow: inset 0 0 0 1.5px #a58f78, inset 0 2px 6px rgb(0 0 0 / .7); } }
    .k:active:enabled .th { scale: .92; transition: scale .07s; }
    .k[aria-busy=true] .th::before { opacity: .3; animation: flick 1.2s ease-in-out infinite; }
    @keyframes flick { 40% { opacity: .75; } 52% { opacity: .45; } 70% { opacity: .85; } }
    .k:focus-visible .tr { outline: 2px solid #f1eadf; outline-offset: 3px; }
    .k:disabled { color: #a3988a; }
    .k:disabled .tr { opacity: .45; }
  `
});
