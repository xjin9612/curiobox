// 分頁款式：暗房底片；上下帶 35mm 齒孔的燈箱片條，選中格暖琥珀照亮
Curio.look('tabs', 'darkroom', {
  name: '暗房底片', note: '燈箱從底下點亮選中格，四角亮起取景框',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '暖炭黑底上的 35mm 底片分頁條，上下緣保留 5px 細齒孔紋理。選中格從下方透出柔和琥珀燈箱光（#e8a958）並勾勒四角細取景框，170ms 平穩滑動。',
  css: `
    .k { --pb: #1f1a16; --pt: #f1eadf; --pl: #5b4d40; --ph: #46362a; --pr: 6px; }
    .bar { padding-block: 7px; border-radius: 6px; background: repeating-linear-gradient(90deg, #141210 0 8px, transparent 8px 18px) 6px 2px / 100% 3px no-repeat, repeating-linear-gradient(90deg, #141210 0 8px, transparent 8px 18px) 6px calc(100% - 2px) / 100% 3px no-repeat, #241f1b; border: 1px solid #3c342d; }
    .tb, .k .more { color: #d0c5b6; font-family: ui-monospace, Consolas, "PingFang TC", monospace; font-size: 14px; transition: color .17s, opacity .08s; }
    .tb[aria-selected=true] { color: #fff5e3; font-weight: 700; }
    .tb .bg { background: #383029; color: #f1eadf; border-radius: 4px; }
    .tb[aria-selected=true] .bg { background: #e8a958; color: #1b1206; }
    .ind { top: 7px; height: var(--ih); width: var(--iw); transform: translateX(var(--ix)); border-radius: 3px; background: linear-gradient(90deg, #e8a958 6px, transparent 6px) 0 0 / 100% 2px no-repeat, linear-gradient(90deg, #e8a958 6px, transparent 6px) 0 100% / 100% 2px no-repeat, linear-gradient(90deg, transparent calc(100% - 6px), #e8a958 calc(100% - 6px)) 0 0 / 100% 2px no-repeat, linear-gradient(90deg, transparent calc(100% - 6px), #e8a958 calc(100% - 6px)) 0 100% / 100% 2px no-repeat, radial-gradient(80% 100% at 50% 60%, rgb(232 169 88 / .34), rgb(232 169 88 / .08)); box-shadow: inset 0 0 0 1px rgb(232 169 88 / .55); }
    .bar.ready .ind { transition: transform .17s cubic-bezier(.22, .8, .25, 1), width .17s cubic-bezier(.22, .8, .25, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #fff2dc; background: rgb(232 169 88 / .09); } }
    .tb:active:enabled { opacity: .78; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #f1eadf; outline-offset: -2px; }
    .tb:disabled { color: #a79c8e; }
    .tb:disabled .tx { text-decoration: line-through; }
    .tb[aria-busy=true] .sp { color: #e8a958; }
  `
});
