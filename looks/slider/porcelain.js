// 滑桿款式：白瓷浮雕；繞著青花線的瓷珠在槽裡滾動
Curio.look('slider', 'porcelain', {
  name: '白瓷浮雕', note: '繞著青花線的瓷珠在槽裡滾動',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白瓷盤上的 14px 圓底凹槽，走過的地方積著窯藍釉。滑塊是 28px 瓷珠，表面繞著三道青花線，移動時整顆真的跟著滾，高光停在原處。190ms 到位，拉過兩端會滾出 5px 再回來。',
  css: `
    .k { --tw: 28px; color: #233042; transition: --at .19s cubic-bezier(.22, .85, .28, 1); }
    .v { color: #1e4b8f; font-weight: 700; }
    .rail { height: 14px; border-radius: 99px; background: linear-gradient(180deg, #cfc7b8, #e9e3d8); box-shadow: inset 0 2px 4px rgb(68 58 46 / .34), 0 1px 0 #fff; }
    .fill { border-radius: 99px; background: linear-gradient(180deg, #17396f, #2f67ba 70%, #5a8bd2); box-shadow: inset 0 2px 4px rgb(8 24 54 / .5); }
    .th { height: 28px; border-radius: 50%; background: radial-gradient(circle at 42% 32%, #fff 44%, #ddd5c7); box-shadow: 0 2px 4px rgb(48 40 30 / .32), 0 7px 11px -2px rgb(48 40 30 / .3); transform: translateX(calc(var(--ov) * 5px)); transition: scale .19s cubic-bezier(.22, .85, .28, 1), box-shadow .19s; }
    .th::before { content: ""; position: absolute; inset: 2px; border-radius: 50%; background: linear-gradient(90deg, transparent 6px, #1e4b8f 6px 7px, transparent 7px 9px, #1e4b8f 9px 15px, transparent 15px 17px, #1e4b8f 17px 18px, transparent 18px); -webkit-mask: radial-gradient(circle, #000 55%, transparent 72%); mask: radial-gradient(circle, #000 55%, transparent 72%); rotate: calc(var(--at) * 760deg + var(--ov) * 20deg); }
    .th::after { content: ""; position: absolute; left: 7px; top: 4px; width: 9px; height: 5px; border-radius: 50%; background: #fff; filter: blur(.6px); }
    .tk i { width: 4px; height: 4px; margin: 13px 0 0 -2px; border-radius: 50%; background: #8d8371; }
    .tk .on { background: #1e4b8f; }
    @media (hover: hover) { .ar:hover .th { box-shadow: 0 3px 6px rgb(48 40 30 / .36), 0 11px 17px -2px rgb(48 40 30 / .4); } }
    .down .ar .th { scale: 1.1; transition-duration: .085s; }
    .th:focus-visible { outline: 2px solid #1e4b8f; }
    .k[aria-disabled=true] { color: #5d6675; }
    .k[aria-disabled=true] .v { color: #5d6675; }
    .k[aria-disabled=true] .ar { opacity: .5; }
  `
});
