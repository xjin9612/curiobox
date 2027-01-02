// 核取與單選款式：液態折射玻璃；玻璃杯裝滿就是選了，半滿是部分選取
Curio.look('choice', 'liquidglass', {
  name: '液態折射玻璃', note: '玻璃杯裝滿就是選了，半滿是部分選取',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '透明玻璃小杯 28px、圓角 10px（單選為圓形），白色厚邊。選取時墨藍色液體從杯底升到杯口，液面微微傾斜，滿了之後浮出白色的勾；200ms。部分選取時停在一半高度，載入時液面上下起伏。',
  css: `
    .k { color: #111827; }
    .hd { color: #37445c; }
    .it { --at: 0; padding: 8px 12px; border-radius: 99px; transition: --at .2s cubic-bezier(.22, .85, .25, 1), background-color .2s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .5; }
    .it.all { border-bottom: 1px solid rgb(22 27 51 / .14); border-radius: 22px 22px 0 0; }
    .bx { width: 28px; height: 28px; border-radius: 10px; background: linear-gradient(135deg, #fff, rgb(255 255 255 / .5)); box-shadow: inset 0 0 0 1px rgb(80 104 140 / .75), inset 0 0 0 3px #fff, 0 3px 8px rgb(34 52 96 / .22); overflow: hidden; transition: transform .19s cubic-bezier(.2, .85, .25, 1); }
    .bx::before { content: ""; position: absolute; left: -8px; right: -8px; top: calc(100% - var(--at) * 118%); height: 130%; background: linear-gradient(180deg, #58b4cc 0 1.5px, #2a6f92 2px, #1b2342 90%); rotate: calc((1 - var(--at)) * var(--at) * 36deg); }
    .bx::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgb(60 84 122 / .8), inset 0 0 0 2.5px rgb(255 255 255 / .9); background: linear-gradient(120deg, rgb(255 255 255 / .75), transparent 36%); }
    .mk { z-index: 1; }
    .mk::after { content: ""; position: absolute; left: 7px; top: 8px; width: 14px; height: 11px; background: #fff; clip-path: polygon(0 52%, 14% 38%, 37% 64%, 86% 0, 100% 14%, 38% 100%); opacity: clamp(0, var(--at) * 5 - 4, 1); }
    .k[data-type=radio] .bx { border-radius: 50%; }
    .k[data-type=radio] .mk::after { left: 9px; top: 9px; width: 10px; height: 10px; border-radius: 50%; clip-path: none; }
    .d { color: #45536b; }
    @media (hover: hover) { .it:hover { background-color: rgb(255 255 255 / .62); } }
    .it:active:not([data-off=true]) .bx { transform: scale(1.1, .88); transition-duration: .08s; }
    .it[data-busy=true] { --at: .45; }
    .it[data-busy=true] .bx::before { animation: slosh 1.1s ease-in-out infinite alternate; }
    @keyframes slosh { from { rotate: -13deg; } to { rotate: 13deg; } }
    .in:focus-visible + .bx { outline: 2px solid #1f6f86; outline-offset: 3px; }
    .it[data-off=true] { color: #4b5870; background: none; }
    .it[data-off=true] .bx { opacity: .5; }
  `
});
