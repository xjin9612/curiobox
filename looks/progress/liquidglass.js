// 進度款式：液態折射玻璃；玻璃槽裡的液面往前推，前緣帶著氣泡
Curio.look('progress', 'liquidglass', {
  name: '液態折射玻璃', note: '玻璃槽裡的液面往前推，前緣帶著氣泡',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '淺色液態玻璃槽 16px 高、全圓角、白色亮邊。青藍色液體往前推，前緣是圓弧形，裡面有三顆氣泡慢慢往前漂；進行中液面有細微光影流動。不知道還要多久時，一大滴液體在槽裡來回滑動並拉長；卡住時液體變混濁、氣泡停住；完成時整槽澄清。',
  css: `
    .k { color: #111827; transition: --at .5s cubic-bezier(.22, 1, .36, 1); }
    .v { font-weight: 650; }
    .ft { color: #37445c; }
    .tr { height: 16px; border-radius: 99px; background: rgb(255 255 255 / .5); box-shadow: inset 0 0 0 1.5px #fff, inset 0 3px 6px rgb(22 27 51 / .2), 0 3px 8px rgb(34 52 96 / .14); }
    .fl { left: 3px; top: 3px; bottom: 3px; width: calc(var(--at) * (100% - 6px)); border-radius: 99px; background: linear-gradient(180deg, rgb(255 255 255 / .6), transparent 46%), linear-gradient(90deg, #1f4d78, #3fa3bb); box-shadow: inset 0 -2px 3px rgb(10 30 60 / .3); overflow: hidden; }
    .fl::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 12px 6px, rgb(255 255 255 / .9) 0 1.4px, transparent 2px), radial-gradient(circle at 34px 4px, rgb(255 255 255 / .8) 0 1px, transparent 1.6px), radial-gradient(circle at 52px 7px, rgb(255 255 255 / .85) 0 1.8px, transparent 2.4px); background-size: 74px 100%; animation: drift 2.6s linear infinite; }
    @keyframes drift { to { background-position: 74px 0, 74px 0, 74px 0; } }
    .un .fl { width: 26%; animation: slosh 1.3s cubic-bezier(.6, 0, .4, 1) infinite alternate; }
    @keyframes slosh { 0% { left: 3px; width: 18%; } 50% { width: 36%; } 100% { left: calc(82% - 3px); width: 18%; } }
    .slow .fl { background: linear-gradient(180deg, rgb(255 255 255 / .5), transparent 46%), linear-gradient(90deg, #7a5b24, #b98f45); }
    .slow .fl::before { animation-play-state: paused; opacity: .45; }
    .slow .r { color: #6d4a10; font-weight: 650; }
    .done .fl { background: linear-gradient(180deg, rgb(255 255 255 / .7), transparent 46%), linear-gradient(90deg, #1c6f63, #46b39d); }
    .done .fl::before { display: none; }
    .done .v { color: #145a50; }
  `
});
