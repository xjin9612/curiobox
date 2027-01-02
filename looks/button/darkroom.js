// 按鈕款式：暗房底片；按下像快門上下合攏
Curio.look('button', 'darkroom', {
  name: '暗房底片', note: '按下像快門上下合攏',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '暖炭黑暗房裡的琥珀色按鈕，圓角 8px。滑過時像安全燈慢慢亮起來；按下時上下兩片快門葉片往中間合，70ms 閉、160ms 開，字留在中間。',
  css: `
    .k { --blade: #0c0a08; overflow: hidden; border-radius: 8px; color: #1b1206; background: #e8a958; transition: transform .16s cubic-bezier(.22, .8, .25, 1), background .16s, box-shadow .18s; }
    .k::before, .k::after { content: ""; position: absolute; z-index: -1; left: 0; right: 0; height: 50%; background: var(--blade); transition: transform .16s cubic-bezier(.22, .8, .25, 1); }
    .k::before { top: 0; transform: translateY(-101%); }
    .k::after { bottom: 0; transform: translateY(101%); }
    .second { color: #f1eadf; background: #2f2923; box-shadow: inset 0 0 0 1px #554a3e; }
    .quiet { color: #dccfbc; background: none; }
    .danger { color: #fff; background: #c0332a; }
    @media (hover: hover) { .primary:hover:enabled { background: #f0b86e; box-shadow: 0 0 26px rgb(232 169 88 / .42); } .second:hover:enabled { background: #3b342c; } .quiet:hover:enabled { color: #f0b86e; } .danger:hover:enabled { box-shadow: 0 0 26px rgb(220 60 48 / .5); } }
    .k:active:enabled { transform: scale(.975); transition-duration: .07s; }
    .k:active:enabled::before { transform: translateY(-58%); transition-duration: .07s; }
    .k:active:enabled::after { transform: translateY(58%); transition-duration: .07s; }
    .k:focus-visible { outline: 2px solid #f1eadf; outline-offset: 2px; }
    .k:disabled { color: #a89c8d; background: #302a24; box-shadow: none; }
  `
});
