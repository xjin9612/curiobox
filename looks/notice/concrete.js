// 提示通知款式：清水模美術館；石板從牆裡推出來
Curio.look('notice', 'concrete', {
  name: '清水模美術館', note: '石板從牆裡推出來',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '厚重灰白清水模石板從左側牆縫推出，左緣帶深邃牆縫內陰影與兩枚拉桿圓孔，1px 銳利倒角與厚實體投影。倒數是一條深藍灰建築刻線緩慢退縮，150ms 沉穩。',
  css: `
    :host { color: #192130; }
    .k { padding: 12px 12px 16px 28px; border-radius: 1px; background: linear-gradient(180deg, #f0f2f5, #dce0e6); border: 1px solid #8c95a3; border-left: 8px solid #1d2738; box-shadow: 5px 6px 0 rgb(34 44 62 / .24), inset 8px 0 12px -8px rgb(15 22 36 / .45); transition: transform .15s cubic-bezier(.3, .7, .3, 1), box-shadow .15s; }
    /* 雙模板拉桿孔 */
    .deco { right: auto; left: 6px; width: 10px; background: radial-gradient(circle at 5px 30%, #8c95a3 0 2.6px, #dce0e6 3px 3.8px, transparent 4.2px), radial-gradient(circle at 5px 70%, #8c95a3 0 2.6px, #dce0e6 3px 3.8px, transparent 4.2px); }
    .ic { color: #223a70; }
    .k-ok .ic { color: #1a5c36; }
    .k-warn .ic { color: #7a4b00; }
    .k-danger .ic { color: #9c2b23; }
    .tt { font-weight: 800; color: #151c29; letter-spacing: .02em; }
    .tx { color: #313c4f; }
    .tm { color: #2a364a; font-weight: 700; }
    .act { border-radius: 1px; border: 1.5px solid #1d2738; background: #1d2738; color: #f4f6fa; font-weight: 700; }
    .cls { border-radius: 1px; color: #1d2738; }
    .bar { height: 4px; background: #c3c9d3; }
    .bf { background: #223a70; }
    .k-ok .bf { background: #1a5c36; }
    .k-warn .bf { background: #8a5300; }
    .k-danger .bf { background: #9c2b23; }
    @media (hover: hover) {
      .k:hover { box-shadow: 7px 8px 0 rgb(34 44 62 / .28), inset 8px 0 12px -8px rgb(15 22 36 / .45); }
      .act:hover { background: #223a70; border-color: #223a70; }
      .cls:hover { background: rgb(34 58 112 / .12); }
    }
    .k:active { transform: translateX(2px) translateY(2px); box-shadow: 2px 3px 0 rgb(34 44 62 / .26); transition-duration: .08s; }
    .act:active { background: #10192b; border-color: #10192b; }
    .cls:active { background: rgb(34 58 112 / .24); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #223a70; outline-offset: 2px; }
    .k { animation: come .22s cubic-bezier(.4, .1, .2, 1); }
    @keyframes come { from { transform: scale(.96); box-shadow: none; filter: brightness(.8); } }
  `
});
