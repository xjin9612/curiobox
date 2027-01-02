// 核取與單選款式：暗房底片；底片格放上燈箱，曝光亮起來就是選了
Curio.look('choice', 'darkroom', {
  name: '暗房底片', note: '底片格放上燈箱，曝光亮起來就是選了',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '每一項前面是一格 38×32px 的底片，上下有齒孔，裡面是小小的遠山與落日。沒選時是暗的負片；選取時燈箱從左到右把整格照亮，右下角壓上一枚小小的圓形勾記，160ms。部分選取只照亮左半格。單選的勾記換成圓點，外圍多一圈琥珀細框。',
  css: `
    .k { color: #f1eadf; }
    .hd { color: #d9cebd; }
    .it { --at: 0; gap: 16px; padding: 8px 8px; border-radius: 6px; transition: --at .16s cubic-bezier(.22, .8, .25, 1), background-color .16s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .5; }
    .it.all { border-bottom: 1px solid #4a3e33; border-radius: 6px 6px 0 0; }
    .bx { width: 38px; height: 32px; border-radius: 2px; background: repeating-linear-gradient(90deg, transparent 0 3px, #cfc3b0 3px 6px, transparent 6px 7px) 0 2px / 100% 2.5px no-repeat, repeating-linear-gradient(90deg, transparent 0 3px, #cfc3b0 3px 6px, transparent 6px 7px) 0 calc(100% - 2px) / 100% 2.5px no-repeat, #0d0b09; box-shadow: 0 0 0 1px #5b4d40, 0 0 calc(var(--at) * 12px) rgb(232 169 88 / .4); transition: transform .16s; }
    .bx::before, .bx::after { content: ""; position: absolute; inset: 7px 2px; background: radial-gradient(circle at 70% 38%, #fff3da 0 2.6px, transparent 3.2px), radial-gradient(60% 80% at 22% 112%, #2a1d14 96%, transparent), radial-gradient(50% 58% at 76% 112%, #3c2a1d 96%, transparent), linear-gradient(180deg, #c98947, #ffd596); }
    .bx::before { filter: invert(1) grayscale(1) brightness(.42); }
    .bx::after { clip-path: inset(0 calc((1 - var(--at)) * 100%) 0 0); }
    .mk { z-index: 1; }
    .mk::before { content: ""; position: absolute; right: -6px; bottom: -5px; width: 18px; height: 18px; border-radius: 50%; background: #f0b86e; box-shadow: 0 0 0 2px #191512; transform: scale(clamp(0, var(--at) * 3 - 2, 1)); }
    .mk::after { content: ""; position: absolute; right: -2px; bottom: 0; width: 10px; height: 8px; background: #1b1206; clip-path: polygon(0 52%, 16% 36%, 37% 60%, 84% 0, 100% 16%, 38% 100%); opacity: clamp(0, var(--at) * 5 - 4, 1); }
    .k[data-type=radio] .mk::after { right: 0; bottom: 1px; width: 6px; height: 6px; border-radius: 50%; clip-path: none; }
    .k[data-type=radio] .bx { box-shadow: 0 0 0 1px #5b4d40, 0 0 0 4px #141210, 0 0 0 5.5px rgb(240 184 110 / var(--at)); }
    .d { color: #c2b7a7; }
    @media (hover: hover) { .it:hover { background-color: #2a221c; } .it:hover .bx::before { filter: invert(1) grayscale(1) brightness(.62); } }
    .it:active:not([data-off=true]) .bx { transform: scale(.94); transition-duration: .07s; }
    .it[data-busy=true] .bx::after { animation: dev 1.3s ease-in-out infinite alternate; }
    @keyframes dev { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
    .in:focus-visible + .bx { outline: 2px solid #f1eadf; outline-offset: 7px; }
    .it[data-off=true] { color: #a3988a; background: none; }
    .it[data-off=true] .bx { opacity: .42; }
  `
});
