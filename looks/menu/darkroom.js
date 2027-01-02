// 選單款式：暗房底片；燈箱沿著底片條移動，照到哪格就亮
Curio.look('menu', 'darkroom', {
  name: '暗房底片', note: '燈箱沿著底片條移動，照到哪格就亮',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '直向的底片條，左右各一排齒孔，每列是一格。指到的那格像放上燈箱，由暗褐轉成琥珀色透光，字變成深色；光塊移動 150ms。浮層淡入，沒有位移彈跳。',
  css: `
    :host { color: #f1eadf; }
    .k { border: 1px solid #5b4d40; border-radius: 8px; background: #241e19; font-weight: 600; transition: border-color .16s, background .16s, transform .16s; }
    .m { --from: translateY(calc(-4px * var(--dir, 1))); --in: .16s; padding: 8px 20px; border: 0; border-radius: 4px; color: #f1eadf; background: repeating-linear-gradient(180deg, transparent 0 5px, #f0e4cf 5px 12px, transparent 12px 17px) 7px 0 / 6px 100% no-repeat, repeating-linear-gradient(180deg, transparent 0 5px, #f0e4cf 5px 12px, transparent 12px 17px) calc(100% - 7px) 0 / 6px 100% no-repeat, #1d1814; box-shadow: 0 0 0 1px #5b4d40, 0 2px 6px rgb(0 0 0 / .4), 0 16px 30px -6px rgb(0 0 0 / .6); }
    .hl { border-radius: 2px; background: radial-gradient(80% 140% at 50% 50%, #ffdba4, #e8a958); box-shadow: 0 0 18px rgb(232 169 88 / .4); transition: transform .15s cubic-bezier(.22, .8, .25, 1), height .15s, opacity .15s; }
    .hl.bad { background: radial-gradient(80% 140% at 50% 50%, #ffb9a8, #ee7f6b); box-shadow: 0 0 18px rgb(238 127 107 / .4); }
    .r { transition: color .1s; }
    .r + .r { box-shadow: 0 -1px 0 #4a3e33; }
    .r.on, .r.on .h { color: #1d1206; }
    .h { color: #c2b7a7; font: 13px ui-monospace, "SF Mono", Consolas, monospace; }
    .danger { color: #ffa99e; }
    .off { color: #9b8f80; }
    .r:active:not(.off) { transform: scale(.98); transition: transform .06s; }
    .sep { height: 7px; border-block: 1px solid #4a3e33; }
    .g { padding: 7px 12px 4px; color: #f0b86e; }
    @media (hover: hover) { .k:hover:enabled { border-color: #e8a958; background: #2f2720; } }
    .k[aria-expanded=true] { border-color: #e8a958; }
    .k:active:enabled { transform: scale(.975); transition-duration: .07s; }
    .k:focus-visible { outline: 2px solid #f1eadf; outline-offset: 2px; }
    .r:focus-visible { outline: 2px solid #f1eadf; outline-offset: 1px; border-radius: 2px; }
    .k:disabled { color: #a3988a; border-color: #3a322a; }
  `
});
