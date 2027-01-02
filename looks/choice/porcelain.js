// 核取與單選款式：白瓷浮雕；窯藍瓷珠落進淺碟，在碟心停住
Curio.look('choice', 'porcelain', {
  name: '白瓷浮雕', note: '窯藍瓷珠落進淺碟，在碟心停住',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白淺碟 32px，邊緣描一圈細青線，碟心往下凹。選取時一顆窯藍瓷珠從上方落進碟心，帶著高光與接觸陰影，珠上有白色的勾，190ms。部分選取時是一顆較小的珠子。核取是圓角方碟，單選是圓碟。',
  css: `
    .k { color: #233042; }
    .hd { color: #1e4b8f; }
    .it { --at: 0; padding: 8px 8px; border-radius: 14px; transition: --at .19s cubic-bezier(.22, 1.2, .36, 1), background-color .19s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .56; }
    .it.all { border-bottom: 1px solid #d5ccbd; border-radius: 14px 14px 0 0; }
    .bx { width: 32px; height: 32px; border-radius: 11px; background: radial-gradient(circle at 50% 42%, #d3cbbd, #f4f0e8 74%); box-shadow: inset 0 0 0 1.5px #fff, inset 0 0 0 2.5px rgb(30 75 143 / .55), inset 0 4px 6px rgb(68 58 46 / .28), 0 0 0 1px rgb(150 134 110 / .4), 0 3px 6px rgb(68 58 46 / .2); transition: transform .19s cubic-bezier(.22, .85, .28, 1); }
    .mk::after { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: radial-gradient(7px 4px at 38% 22%, rgb(255 255 255 / .95), transparent), radial-gradient(circle at 42% 32%, #5f8fd8, #1e4b8f 55%, #12305f); box-shadow: 0 3px 4px rgb(20 30 60 / .42); transform: translateY(calc((1 - var(--at)) * -9px)) scale(var(--at)); opacity: min(1, var(--at) * 4); }
    .mk::before { content: ""; position: absolute; z-index: 1; left: 10px; top: 11px; width: 12px; height: 10px; background: #fff; clip-path: polygon(0 52%, 14% 38%, 37% 64%, 86% 0, 100% 14%, 38% 100%); opacity: clamp(0, var(--at) * 5 - 4, 1); }
    .k[data-type=radio] .bx { border-radius: 50%; }
    .k[data-type=radio] .mk::before { left: 14px; top: 14px; width: 5px; height: 5px; border-radius: 50%; clip-path: none; }
    .d { color: #4d5665; }
    @media (hover: hover) { .it:hover { background-color: rgb(255 255 255 / .8); } }
    .it:active:not([data-off=true]) .bx { transform: scale(.93); transition-duration: .085s; }
    .it[data-busy=true] { --at: .46; }
    .it[data-busy=true] .mk { animation: swirl 1s linear infinite; }
    .it[data-busy=true] .mk::after { translate: 0 5px; }
    @keyframes swirl { to { rotate: 1turn; } }
    .in:focus-visible + .bx { outline: 2px solid #1e4b8f; outline-offset: 3px; }
    .it[data-off=true] { color: #5d6675; background: none; }
    .it[data-off=true] .bx { opacity: .5; }
  `
});
