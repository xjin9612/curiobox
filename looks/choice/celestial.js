// 核取與單選款式：天文星盤；點亮一顆星，相鄰選中的星連成一線
Curio.look('choice', 'celestial', {
  name: '天文星盤', note: '點亮一顆星，相鄰選中的星連成一線',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '深夜藍底，每一項前面是一顆四芒星的細輪廓。選取時星星放大點亮並泛出柔光，190ms；上下相鄰的兩項都選了，中間會連出一條星座線。部分選取時只亮左半邊。單選是一彎月牙變成滿月。',
  css: `
    .k { color: #f3efe4; }
    .hd { color: #ecd49a; font-family: Georgia, "Noto Serif TC", "Songti TC", serif; letter-spacing: .06em; }
    .it { --at: 0; padding: 8px 8px; border-radius: 12px; transition: --at .19s cubic-bezier(.22, .85, .3, 1), background-color .19s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: 1; }
    .it.all { border-bottom: 1px solid rgb(216 183 116 / .35); border-radius: 12px 12px 0 0; }
    .bx { width: 30px; height: 30px; transition: transform .19s cubic-bezier(.22, .85, .3, 1); }
    .bx::before { content: ""; position: absolute; inset: 1px; background: #cdb47e; clip-path: polygon(evenodd, 50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%, 50% 0, 50% 15%, 42% 42%, 15% 50%, 42% 58%, 50% 85%, 58% 58%, 85% 50%, 58% 42%, 50% 15%); }
    .mk { filter: drop-shadow(0 0 5px rgb(255 226 160 / calc(var(--at) * .9))); }
    .mk::after { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, #fffaf0, #ecc878); clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%); transform: scale(var(--at)) rotate(calc((1 - var(--at)) * -60deg)); }
    .it[data-mix=true] .mk::after { clip-path: polygon(50% 0, 50% 100%, 39% 61%, 0 50%, 39% 39%); }
    .it:not(.all)::before { content: ""; position: absolute; left: 22px; bottom: calc(50% + 11px); width: 1.5px; height: 28px; background: linear-gradient(rgb(236 212 154 / .9), rgb(236 212 154 / .9)); transform: scaleY(0); transform-origin: 50% 100%; transition: transform .19s cubic-bezier(.22, .85, .3, 1); }
    .it[data-on=true]:not(.all) + .it[data-on=true]::before { transform: none; }
    .k[data-type=radio] .it::before { display: none; }
    .k[data-type=radio] .bx::before { inset: 3px; clip-path: none; border-radius: 50%; background: linear-gradient(135deg, #fff1cc, #d8b774); }
    .k[data-type=radio] .mk { filter: none; overflow: hidden; position: absolute; inset: 3px; width: auto; height: auto; border-radius: 50%; box-shadow: 0 0 calc(var(--at) * 12px) rgb(236 206 140 / .8); }
    .k[data-type=radio] .mk::after { inset: -.5px; clip-path: none; border-radius: 50%; background: #1a2546; transform: translateX(calc(24% + var(--at) * 80%)); }
    .d { color: #bcc5d9; }
    @media (hover: hover) { .it:hover { background-color: rgb(216 183 116 / .13); } }
    .it:active:not([data-off=true]) .bx { transform: scale(.86); transition-duration: .085s; }
    .it[data-busy=true] .bx { animation: twinkle 1.3s ease-in-out infinite; }
    @keyframes twinkle { 50% { transform: rotate(45deg) scale(.7); } }
    .in:focus-visible + .bx { outline: 2px solid #f3efe4; outline-offset: 2px; border-radius: 6px; }
    .it[data-off=true] { color: #a3aec6; background: none; }
    .it[data-off=true] .bx { opacity: .4; }
  `
});
