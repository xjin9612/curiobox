// 核取與單選款式：清水模美術館；深色石塊從左邊推進牆上的方孔
Curio.look('choice', 'concrete', {
  name: '清水模美術館', note: '深色石塊從左邊推進牆上的方孔',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '清水模牆上 28px 的方孔，左上角落著深深的影子。選取時一塊深群青石塊從左邊推進來、把孔填平，表面刻著勾，140ms、起步慢到位穩。部分選取時只推進一半，露出另一半的孔。單選是圓孔與圓柱。',
  css: `
    .k { color: #1e2024; }
    .hd { color: #36393f; }
    .it { --at: 0; padding: 8px 8px; border-radius: 0; transition: --at .14s cubic-bezier(.5, .05, .2, 1), background-color .14s; }
    .it[data-on=true] { --at: 1; }
    .it[data-mix=true] { --at: .5; }
    .it.all { border-bottom: 1px solid #a2a8b1; }
    .bx { width: 28px; height: 28px; background: #8d939d; box-shadow: inset 5px 6px 6px rgb(16 20 30 / .5), 0 0 0 1px #858b95, 1px 1px 0 1px #fff; overflow: hidden; transition: box-shadow .14s; }
    .mk::after { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, rgb(255 255 255 / .28), transparent 40%), #223a70; box-shadow: inset 1px 1px 0 rgb(255 255 255 / .5), inset -1px -1px 0 #14234a, 3px 0 4px rgb(10 14 24 / .5); transform: translateX(calc((1 - var(--at)) * -104%)); }
    .mk::before { content: ""; position: absolute; z-index: 1; left: 7px; top: 8px; width: 14px; height: 12px; background: #dfe6f5; clip-path: polygon(0 52%, 14% 38%, 37% 64%, 86% 0, 100% 14%, 38% 100%); transform: translateX(calc((1 - var(--at)) * -30px)); }
    .it[data-mix=true] .mk::before { opacity: 0; }
    .k[data-type=radio] .bx { border-radius: 50%; }
    .k[data-type=radio] .mk::before { left: 10px; top: 10px; width: 8px; height: 8px; border-radius: 50%; clip-path: none; }
    .d { color: #494e56; }
    @media (hover: hover) { .it:hover { background-color: rgb(255 255 255 / .6); } .it:hover .bx { box-shadow: inset 5px 6px 6px rgb(16 20 30 / .5), 0 0 0 2px #223a70; } }
    .it:active:not([data-off=true]) .mk { transform: scale(.93); }
    .it[data-busy=true] .mk::after { animation: push 1.2s cubic-bezier(.5, .05, .2, 1) infinite alternate; }
    @keyframes push { from { transform: translateX(-84%); } to { transform: translateX(-28%); } }
    .in:focus-visible + .bx { outline: 2px solid #1e2024; outline-offset: 4px; }
    .it[data-off=true] { color: #565b64; background: none; }
    .it[data-off=true] .bx { opacity: .45; }
  `
});
