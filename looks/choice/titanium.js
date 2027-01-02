// 核取與單選款式：深海鈦儀表；四角準星往內收，鎖住中間的方塊
Curio.look('choice', 'titanium', {
  name: '深海鈦儀表', note: '四角準星往內收，鎖住中間的方塊',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深色鈦面上的四角準星 30px。沒選時四個角散在外圍、中間空著；選取時四角往內收 5px，中央的冷青色方塊同時放大鎖定，90ms、不回彈。部分選取時中間是一道橫槓。單選換成圓環與十字線。',
  css: `
    .k { --c: #63c5ff; color: #eef2f7; }
    .hd { color: #a8b3c2; font-family: ui-monospace, "SF Mono", Consolas, "PingFang TC", "Microsoft JhengHei", monospace; }
    .it { --at: 0; padding: 8px 8px; border-radius: 4px; box-shadow: inset 2px 0 0 transparent; transition: --at .09s cubic-bezier(.2, .9, .3, 1), background-color .1s, box-shadow .1s; }
    .it[data-on=true], .it[data-mix=true] { --at: 1; box-shadow: inset 2px 0 0 var(--c); }
    .it.all { border-bottom: 1px solid #38424f; border-radius: 0; }
    .bx { width: 30px; height: 30px; }
    .bx::before { --b: color-mix(in srgb, var(--c) calc(var(--at) * 100%), #7f8da0); content: ""; position: absolute; inset: calc(var(--at) * 5px); background: linear-gradient(var(--b), var(--b)) 0 0 / 7px 2px, linear-gradient(var(--b), var(--b)) 0 0 / 2px 7px, linear-gradient(var(--b), var(--b)) 100% 0 / 7px 2px, linear-gradient(var(--b), var(--b)) 100% 0 / 2px 7px, linear-gradient(var(--b), var(--b)) 0 100% / 7px 2px, linear-gradient(var(--b), var(--b)) 0 100% / 2px 7px, linear-gradient(var(--b), var(--b)) 100% 100% / 7px 2px, linear-gradient(var(--b), var(--b)) 100% 100% / 2px 7px; background-repeat: no-repeat; }
    .mk::after { content: ""; position: absolute; inset: 9px; background: var(--c); box-shadow: 0 0 10px rgb(99 197 255 / .6); transform: scale(var(--at)); }
    .it[data-mix=true] .mk::after { inset: 13px 9px; }
    .k[data-type=radio] .bx::before { inset: calc(1px + var(--at) * 3px); border: 2px solid var(--b); border-radius: 50%; background: linear-gradient(var(--b), var(--b)) 50% 0 / 2px 5px, linear-gradient(var(--b), var(--b)) 50% 100% / 2px 5px, linear-gradient(var(--b), var(--b)) 0 50% / 5px 2px, linear-gradient(var(--b), var(--b)) 100% 50% / 5px 2px; background-repeat: no-repeat; }
    .k[data-type=radio] .mk::after { inset: 11px; border-radius: 50%; }
    .d { color: #a8b3c2; }
    @media (hover: hover) { .it:hover { background-color: #1d2630; } .it:hover .bx::before { --b: var(--c); } }
    .it:active:not([data-off=true]) .bx::before { inset: 7px; }
    .it[data-busy=true] .bx::before { animation: seek .8s steps(4) infinite; }
    @keyframes seek { to { rotate: 90deg; } }
    .in:focus-visible + .bx { outline: 2px solid #eef2f7; outline-offset: 2px; }
    .it[data-off=true] { color: #95a0b0; background: none; }
    .it[data-off=true] .bx { opacity: .4; }
  `
});
