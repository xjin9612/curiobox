// 開關款式：白瓷浮雕；瓷珠從一個淺碟滾進另一個，碟裡積起窯藍釉
Curio.look('switch', 'porcelain', {
  name: '白瓷浮雕', note: '瓷珠從一個淺碟滾進另一個，碟裡積起窯藍釉',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白瓷塊上兩個相連的淺碟，中間一道窄槽。白瓷珠從左碟滾過窄槽落進右碟，經過窄槽時略微升起；停在右邊時，左碟積滿窯藍釉。190ms 到位，按下時珠子微微放大。',
  css: `
    .k { color: #233042; transition: --at .18s cubic-bezier(.22, .85, .28, 1); }
    .tr { --dish: radial-gradient(circle 15px at 17px 17px, #000 98%, transparent), radial-gradient(circle 15px at 51px 17px, #000 98%, transparent), linear-gradient(#000, #000) 50% 50% / 30px 12px no-repeat; width: 68px; height: 34px; border-radius: 12px; background: linear-gradient(180deg, #fff, #eee8dd); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px rgb(150 134 110 / .5), 0 2px 5px rgb(68 58 46 / .2); transition: box-shadow .18s; }
    .tr::before { content: ""; position: absolute; z-index: -1; inset: 0; background: linear-gradient(180deg, #b7ad9b, #e2dacb 70%); -webkit-mask: var(--dish); mask: var(--dish); }
    .tr::after { content: ""; position: absolute; z-index: -1; left: 2px; top: 2px; width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(180deg, #143463, #1e4b8f 45%, #4d82cf); box-shadow: inset 0 4px 5px rgb(6 18 44 / .75), inset 0 -1px 1px rgb(255 255 255 / .5); transform: scale(clamp(0, var(--at) * 1.5 - .5, 1)); }
    .th { left: 5px; top: 5px; width: 24px; height: 24px; border-radius: 50%; background: radial-gradient(8px 5px at 38% 24%, #fff, transparent), radial-gradient(circle at 44% 34%, #fff 40%, #e2dacc 100%); box-shadow: inset 0 -2px 4px rgb(120 104 82 / .28), 0 calc(2px + var(--at) * (1 - var(--at)) * 14px) 4px rgb(48 40 30 / .42); transform: translate(calc(var(--at) * 34px), calc(var(--at) * (1 - var(--at)) * -10px)); transition: scale .16s cubic-bezier(.22, .85, .28, 1); }
    @media (hover: hover) { .k:hover:enabled .tr { box-shadow: inset 0 1px 0 #fff, 0 0 0 1.5px #1e4b8f, 0 4px 10px rgb(68 58 46 / .26); } }
    .k:active:enabled .th { scale: 1.1; }
    .k[aria-busy=true] .th { animation: roll 1.1s ease-in-out infinite; }
    @keyframes roll { 25% { translate: -7px 0; } 75% { translate: 7px 0; } }
    .k:focus-visible .tr { outline: 2px solid #1e4b8f; outline-offset: 3px; }
    .k:disabled { color: #5d6675; }
    .k:disabled .tr { opacity: .5; }
  `
});
