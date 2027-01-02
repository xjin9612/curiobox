// 卡片款式：深海鈦儀表；切角銘牌帶刻線與編號，選取時亮起準星
Curio.look('card', 'titanium', {
  name: '深海鈦儀表', note: '切角銘牌帶刻線與編號，選取時亮起準星',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '切角拉絲深鈦儀表銘牌，上緣帶精密尺規刻線與等寬編號，角落切出 12px 斜角。選中時亮起冷青準星框線，110ms 零回彈，所有資訊以等寬字體呈現。',
  css: `
    :host { color: #e6eff9; }
    .k { padding: 20px 16px 16px; background: repeating-linear-gradient(90deg, rgb(255 255 255 / .02) 0 1px, transparent 1px 4px), linear-gradient(180deg, #1d242e, #12171e); clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)); box-shadow: inset 0 0 0 1px #445366; transition: transform .11s cubic-bezier(.2, .8, .2, 1), box-shadow .11s; }
    /* 頂緣精密尺規刻線 */
    .deco { bottom: auto; height: 7px; background: repeating-linear-gradient(90deg, #6b819c 0 1px, transparent 1px 8px), linear-gradient(180deg, rgb(99 197 255 / .28), transparent); border-bottom: 1px solid #3c4a5c; }
    .hd { padding-top: 4px; border-bottom: 1px dashed #3d4d61; padding-bottom: 4px; }
    .num { font: 700 12.5px/1.2 ui-monospace, "SF Mono", Consolas, monospace; color: #7ed0ff; letter-spacing: .08em; }
    .num::before { content: "NO. "; color: #a7b8cc; }
    .bd { border: 1px solid #63c5ff; color: #bce5ff; background: rgb(99 197 255 / .12); font: 700 11.5px/1.3 ui-monospace, "SF Mono", Consolas, monospace; }
    .sel { width: 18px; height: 18px; border: 1.5px solid #6b819c; color: transparent; }
    .k.on { box-shadow: inset 0 0 0 2px #63c5ff; }
    .k.on .sel { background: #63c5ff; border-color: #63c5ff; color: #0e1318; }
    .k.on .deco2 { background: linear-gradient(#63c5ff, #63c5ff) 0 0 / 16px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 0 0 / 2px 16px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 100% / 16px 2px no-repeat, linear-gradient(#63c5ff, #63c5ff) 100% 100% / 2px 16px no-repeat; }
    .med { border: 1px solid #3f4f63; border-radius: 0; }
    .tt { font-size: 17.5px; font-weight: 700; color: #f0f6fc; }
    .nt { color: #b5c6d9; font: 500 12.5px/1.4 ui-monospace, "SF Mono", Consolas, monospace; }
    .tx { color: #d5e1ee; }
    .acts ::slotted(button), .acts ::slotted(a) { border: 1px solid #63c5ff; background: rgb(99 197 255 / .14); color: #e8f5ff; font: 650 13.5px/1 ui-monospace, "SF Mono", Consolas, monospace; border-radius: 2px; }
    .k.off { background: #161b22; box-shadow: inset 0 0 0 1px #353f4c; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #8f9eb0; }
    .sk i { background: repeating-linear-gradient(90deg, #242d38 0 10px, #2f3b4a 10px 20px); border-radius: 0; }
    @media (hover: hover) {
      .k:not(.off):hover { box-shadow: inset 0 0 0 1.5px #63c5ff; transform: translateY(-2px); }
    }
    .k:not(.off):active { transform: translateY(1px) scale(.992); transition-duration: .06s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #63c5ff; outline-offset: 4px; }
  `
});
