// 提示通知款式：暗房底片；一格底片滑進片門，亮一下再定住
Curio.look('notice', 'darkroom', {
  name: '暗房底片', note: '一格底片滑進片門，亮一下再定住',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '一格橫向 35mm 暗房底片，上下黑邊打滿等距白色／透明感齒孔切槽，內格襯暖琥珀安全燈微光與片號。倒數沿內框底緣緩慢熄暗，170ms。',
  css: `
    :host { color: #f7ebd4; }
    /* 35mm 上下齒孔邊框 */
    .k { padding: 20px 16px 19px; border-radius: 3px; background: linear-gradient(180deg, #27211c, #1d1814) padding-box, repeating-linear-gradient(90deg, #0b0a09 0 9px, #706455 9px 17px) top / 100% 9px no-repeat, repeating-linear-gradient(90deg, #0b0a09 0 9px, #706455 9px 17px) bottom / 100% 9px no-repeat, #181410; background-origin: border-box; border-top: 9px solid transparent; border-bottom: 9px solid transparent; border-left: 2px solid #594d3f; border-right: 2px solid #594d3f; box-shadow: 0 12px 26px rgb(0 0 0 / .55); transition: box-shadow .17s ease, transform .17s ease; }
    .deco { inset: 3px 6px; border: 1px solid rgb(232 169 88 / .34); }
    .ic { color: #f2be6b; }
    .k-ok .ic { color: #8ae3a8; }
    .k-warn .ic { color: #ffd473; }
    .k-danger .ic { color: #ff9a85; }
    .tt { font: 700 14.5px/1.35 ui-monospace, "SF Mono", Consolas, monospace; color: #fff4df; }
    .tx { color: #dfccae; font-size: 13px; }
    .tm { color: #f2c87e; font: 700 12px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .act { border: 1px solid #e8a958; border-radius: 2px; background: rgb(232 169 88 / .18); color: #fff1d4; font: 700 13px/1 ui-monospace, "SF Mono", Consolas, monospace; }
    .cls { color: #f2dbb2; border-radius: 2px; }
    .bar { bottom: 3px; left: 6px; right: 6px; height: 3px; background: rgb(232 169 88 / .2); }
    .bf { background: #f2b45a; }
    .k-ok .bf { background: #74d996; }
    .k-danger .bf { background: #ff7e66; }
    @media (hover: hover) {
      .k:hover { box-shadow: 0 0 18px -4px rgb(232 169 88 / .35), 0 14px 28px rgb(0 0 0 / .6); }
      .act:hover { background: #e8a958; color: #16120e; }
      .cls:hover { background: rgb(232 169 88 / .2); }
    }
    .k:active { transform: scale(.99); transition-duration: .08s; }
    .act:active { background: #ffd287; color: #16120e; }
    .cls:active { background: rgb(232 169 88 / .34); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #f2b45a; outline-offset: 2px; }
    .k { animation: come .26s cubic-bezier(.22, .8, .25, 1); }
    @keyframes come { from { transform: translateX(46px); filter: brightness(2.2); opacity: 0; } }
  `
});
