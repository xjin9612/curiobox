// 輸入框款式：暗房底片；片盒的標籤窗，聚焦時左側安全燈亮
Curio.look('field', 'darkroom', {
  name: '暗房底片', note: '片盒的標籤窗，聚焦時左側安全燈亮',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '黑色片盒標籤窗，上下邊緣有等距 35mm 底片齒孔切口，左側嵌一條暗房安全燈條。聚焦時燈條點亮暖琥珀光並微微照進窗內，170ms。錯誤改暗紅警示燈，字體帶底片等寬風味。',
  css: `
    :host { color: #f2e5cf; }
    .k { gap: 8px; }
    .lb { color: #f0dfbf; font-size: 14px; font-weight: 600; letter-spacing: .05em; }
    .req { color: #ff8f73; }
    .cnt { color: #d8c39f; font: 600 12px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .box { padding: 8px 0 8px 12px; border-radius: 3px; background: linear-gradient(90deg, #0b0a09 0 100%) padding-box, repeating-linear-gradient(90deg, #080706 0 10px, #473f36 10px 18px) top / 100% 6px no-repeat, repeating-linear-gradient(90deg, #080706 0 10px, #473f36 10px 18px) bottom / 100% 6px no-repeat, #26211c; background-origin: border-box; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-left: 1px solid #4d4338; border-right: 1px solid #4d4338; box-shadow: inset 0 0 0 1px rgb(232 169 88 / .2); transition: box-shadow .17s ease, border-color .17s ease; }
    .st { right: auto; width: 4px; background: #4a3d2e; transition: background-color .17s ease, box-shadow .17s ease; }
    .in { padding: 4px 12px; color: #f7ebd4; font-family: ui-monospace, "SF Mono", Consolas, monospace; font-size: 15px; }
    .in::placeholder { color: #b5a389; opacity: 1; }
    .ic { color: #e2c595; width: 32px; padding-left: 8px; }
    .un { color: #e6cfa9; font: 600 13px/1 ui-monospace, "SF Mono", Consolas, monospace; border-left: 1px dashed #6b5b47; padding: 8px 12px; }
    .act { color: #edd7b0; }
    .msg { color: #d5c19e; font-size: 13px; }
    .k.on .box { border-left-color: #e8a958; border-right-color: #e8a958; box-shadow: inset 18px 0 28px -14px rgb(232 169 88 / .5), inset 0 0 0 1px rgb(232 169 88 / .55); }
    .k.on .st { background: #f2b45a; box-shadow: 0 0 12px #e8a958; }
    .k.err .box { border-left-color: #ff6e54; border-right-color: #ff6e54; box-shadow: inset 18px 0 28px -14px rgb(255 92 64 / .48), inset 0 0 0 1px rgb(255 110 84 / .65); }
    .k.err .st { background: #ff6e54; box-shadow: 0 0 12px #ff5a3c; }
    .k.err .msg { color: #ffa692; font-weight: 600; }
    .k.off .box { border-left-color: #3f3831; border-right-color: #3f3831; box-shadow: none; }
    .k.off .in, .k.off .ic, .k.off .un { color: #b8ab9a; }
    .k.off .in::placeholder { color: #9c8f7f; }
    @media (hover: hover) {
      .k:not(.off):hover .st { background: #9d743e; }
      .k.on:hover .st { background: #f2b45a; }
      .k.err:hover .st { background: #ff6e54; }
      .act:hover { background: rgb(232 169 88 / .18); }
    }
    .k:not(.off) .box:active .st { background: #ffd089; }
    .k:not(.off) .box:active { box-shadow: inset 24px 0 34px -12px rgb(232 169 88 / .6), inset 0 0 0 1px #f2b45a; transition-duration: .08s; }
    .act:active { background: rgb(232 169 88 / .3); }
    .box:has(.in:focus-visible) { outline: 2px solid #f2b45a; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #f2b45a; outline-offset: -3px; }
  `
});
