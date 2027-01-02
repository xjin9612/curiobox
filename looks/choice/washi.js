// 核取與單選款式：和紙暖木；大筆一勾，墨寫出格子外
Curio.look('choice', 'washi', {
  name: '和紙暖木', note: '大筆一勾，墨寫出格子外',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '米色和紙上用鉛筆淡淡畫的小方格。選取時一筆濃墨的勾從左到右寫過去，筆畫粗細不一、寫出格子外，200ms。部分選取是一橫。單選是用毛筆畫一個沒有完全閉合的圓圈，把裡面的小點圈起來。',
  css: `
    .k { color: #3d2d22; }
    .hd { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #54402f; }
    .it { --at: 0; gap: 16px; padding: 8px 8px; border-radius: 6px; transition: --at .2s cubic-bezier(.3, .6, .3, 1), background-color .2s; }
    .it[data-on=true], .it[data-mix=true] { --at: 1; }
    .it.all { border-bottom: 1px dashed #b89f7e; border-radius: 6px 6px 0 0; }
    .bx { width: 24px; height: 24px; transition: transform .2s; }
    .bx::before { content: ""; position: absolute; inset: 1px; border: 1.2px solid #8c6e54; border-radius: 3px 5px 2px 4px; rotate: -1.5deg; }
    .mk::after { content: ""; position: absolute; left: -2px; top: -11px; width: 38px; height: 34px; background: #2c4335; clip-path: polygon(4% 56%, 9% 50%, 17% 53%, 25% 66%, 31% 76%, 40% 60%, 54% 38%, 72% 17%, 90% 3%, 99% 0, 97% 4%, 82% 20%, 64% 43%, 48% 70%, 38% 92%, 32% 98%, 26% 95%, 17% 77%, 9% 65%); -webkit-mask: linear-gradient(90deg, #000 calc(var(--at) * 112% - 12%), transparent calc(var(--at) * 112%)); mask: linear-gradient(90deg, #000 calc(var(--at) * 112% - 12%), transparent calc(var(--at) * 112%)); }
    .it[data-mix=true] .mk::after { left: -4px; top: 8px; width: 34px; height: 8px; clip-path: polygon(0 46%, 6% 14%, 30% 4%, 62% 12%, 92% 0, 100% 34%, 94% 72%, 66% 78%, 34% 92%, 8% 100%); }
    .k[data-type=radio] .bx::before { inset: 9px; border: 0; border-radius: 50%; background: #8c6e54; }
    .k[data-type=radio] .mk::after { left: -4px; top: -4px; width: 32px; height: 32px; clip-path: none; border-radius: 52% 48% 50% 50% / 48% 52% 48% 52%; background: conic-gradient(from 28deg, #2c4335 calc(var(--at) * 335deg), transparent 0); -webkit-mask: radial-gradient(circle at 53% 51%, transparent 11.5px, #000 12.4px); mask: radial-gradient(circle at 53% 51%, transparent 11.5px, #000 12.4px); }
    .d { color: #5e4d3f; }
    @media (hover: hover) { .it:hover { background-color: rgb(140 110 84 / .12); } }
    .it:active:not([data-off=true]) .bx { transform: scale(.9) rotate(-3deg); transition-duration: .09s; }
    .it[data-busy=true] .bx { animation: ink 1.4s ease-in-out infinite; }
    .it[data-busy=true] .bx::before { background: rgb(63 89 72 / .5); }
    @keyframes ink { 50% { opacity: .35; } }
    .in:focus-visible + .bx { outline: 2px solid #3d2d22; outline-offset: 6px; border-radius: 3px; }
    .it[data-off=true] { color: #6e5d4e; background: none; }
    .it[data-off=true] .bx { opacity: .5; }
  `
});
