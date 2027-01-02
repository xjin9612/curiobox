// 開關款式：和紙暖木；拉開紙門，露出後面的綠意
Curio.look('switch', 'washi', {
  name: '和紙暖木', note: '拉開紙門，露出後面的綠意',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '和紙與暖木做的開關：木框裡有一扇貼著和紙的格子拉門。拉到右邊時，左半邊露出鼠尾草綠的庭院與一輪淡月；拉回左邊就只剩木板。200ms 平順滑動，沒有彈跳，也不用陰影堆疊。',
  css: `
    .k { color: #3d2d22; transition: --at .18s cubic-bezier(.25, .8, .3, 1); }
    .tr { width: 64px; height: 36px; border: 2.5px solid #7d6048; border-radius: 4px; background: repeating-linear-gradient(0deg, rgb(90 62 40 / .16) 0 1px, transparent 1px 6px), #cdb893; overflow: hidden; transition: border-color .18s; }
    .tr::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 15px 10px, #f6efd9 0 4px, transparent 4.6px), radial-gradient(26px 13px at 26px 33px, #2d4335, transparent 98%), radial-gradient(22px 15px at 4px 34px, #33503d, transparent 98%), #6d8b75; opacity: var(--at); }
    .th { left: 0; top: 0; width: 30px; height: 31px; border: 2px solid #8c6e54; border-radius: 3px; background: linear-gradient(#a98a6c, #a98a6c) 50% 0 / 1.5px 100% no-repeat, repeating-linear-gradient(180deg, transparent 0 8px, #a98a6c 8px 9.5px), #fbf7ec; transform: translateX(calc(var(--at) * 29px)); transition: background-color .18s; }
    @media (hover: hover) { .k:hover:enabled .tr { border-color: #54402f; } .k:hover:enabled .th { background-color: #fff3d2; } }
    .k:active:enabled .th { background-color: #f3e2b8; transition-duration: .08s; }
    .k[aria-busy=true] .th { animation: lamp 1.4s ease-in-out infinite; }
    @keyframes lamp { 50% { background-color: #f1cf87; } }
    .k:focus-visible .tr { outline: 2px solid #3d2d22; outline-offset: 3px; }
    .k:disabled { color: #6e5d4e; }
    .k:disabled .tr { opacity: .5; }
  `
});
