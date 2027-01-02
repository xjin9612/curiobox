// 開關款式：天文星盤；月牙沿著軌道走，走到底就圓了
Curio.look('switch', 'celestial', {
  name: '天文星盤', note: '月牙沿著軌道走，走到底就圓了',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '深夜藍底、黃銅細框的開關，滑塊是一顆月亮。關著時只剩一彎月牙，沿著細軌道往右走的同時陰影慢慢退開，到底變成滿月，軌道左側浮出三顆星。190ms，平穩不晃。',
  css: `
    .k { color: #f3efe4; transition: --at .18s cubic-bezier(.22, .85, .3, 1); }
    .tr { width: 60px; height: 32px; border-radius: 99px; background: linear-gradient(90deg, #101932, #1f2c52); box-shadow: inset 0 0 0 1px rgb(216 183 116 / .7), inset 0 2px 8px rgb(0 0 0 / .5); transition: box-shadow .18s; }
    .tr::before { content: ""; position: absolute; z-index: -1; left: 14px; right: 14px; top: 50%; border-top: 1px dashed rgb(216 183 116 / .55); }
    .tr::after { content: ""; position: absolute; z-index: -1; inset: 0; background: radial-gradient(circle at 13px 11px, #fff 0 1.2px, transparent 1.8px), radial-gradient(circle at 23px 22px, #f3e2b6 0 1.1px, transparent 1.7px), radial-gradient(circle at 28px 9px, #cdd6ea 0 .9px, transparent 1.5px); opacity: var(--at); }
    .th { left: 4px; top: 4px; width: 24px; height: 24px; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 64% 62%, rgb(150 112 44 / .5) 0 2.5px, transparent 3px), radial-gradient(circle at 38% 40%, rgb(150 112 44 / .4) 0 3px, transparent 3.6px), linear-gradient(135deg, #fff1cc, #d8b774); transform: translateX(calc(var(--at) * 28px)); box-shadow: 0 0 calc(3px + var(--at) * 13px) rgb(236 206 140 / calc(.25 + var(--at) * .5)); }
    .th::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: #18223f; transform: translateX(calc(28% + var(--at) * 74%)); }
    @media (hover: hover) { .k:hover:enabled .tr { box-shadow: inset 0 0 0 1.5px #ecd49a, inset 0 2px 8px rgb(0 0 0 / .5); } }
    .k:active:enabled .th { scale: .92; transition: scale .085s; }
    .k[aria-busy=true] .th::after { animation: phase 1.6s ease-in-out infinite alternate; }
    @keyframes phase { from { transform: translateX(16%); } to { transform: translateX(82%); } }
    .k:focus-visible .tr { outline: 2px solid #f3efe4; outline-offset: 3px; }
    .k:disabled { color: #a3aec6; }
    .k:disabled .tr { opacity: .45; }
  `
});
