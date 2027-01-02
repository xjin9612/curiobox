// 卡片款式：瑞士國際主義；格線配超大編號，選取時整張反白
Curio.look('card', 'swiss', {
  name: '瑞士國際主義', note: '格線配超大編號，選取時整張反白',
  bg: '#f4f4f1',
  prompt: '零圓角瑞士海報格線卡片，2.5px 純黑外框與橫隔線，頂部切出超大號粗黑編號與高對比正紅徽章帶。選中反轉為黑底白字或紅框，55ms 線性俐落。',
  css: `
    :host { color: #111; }
    .k { gap: 0; border-radius: 0; background: #fff; border: 2.5px solid #111; transition: transform .055s linear, background-color .055s linear; }
    .hd { transition: background-color .055s linear; padding: 12px 16px; border-bottom: 2.5px solid #111; align-items: flex-end; background: #f4f4f1; }
    /* 超大號海報編號 */
    .num { font-size: 38px; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: #111; }
    .bd { border-radius: 0; background: #b81d17; color: #fff; font-weight: 800; padding: 4px 8px; font-size: 12px; }
    .sel { width: 22px; height: 22px; border: 2.5px solid #111; border-radius: 0; color: transparent; background: #fff; }
    .k.on { background: #111; color: #fff; }
    .k.on .hd { background: #b81d17; border-bottom-color: #111; }
    .k.on .num { color: #fff; }
    .k.on .bd { background: #111; color: #fff; }
    .k.on .sel { background: #fff; color: #111; }
    .k.on .tt, .k.on .tx { color: #fff; }
    .k.on .nt { color: #e2e2dd; }
    .med { border-bottom: 2.5px solid #111; border-radius: 0; }
    .bd-w { padding: 16px; }
    .tt { font-size: 20px; font-weight: 900; letter-spacing: -.02em; }
    .nt { color: #363632; font-weight: 700; }
    .tx { color: #1c1c1a; }
    .acts { padding: 0 16px 16px; color: #fff; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 0; border: 2px solid #111; background: #111; color: #fff; font-weight: 800; }
    .k.on .acts { color: #111; }
    .k.on .acts ::slotted(button), .k.on .acts ::slotted(a) { border-color: #fff; background: #fff; color: #111; }
    .k.off { background: #e3e3de; border-style: dashed; border-color: #575752; }
    .k.off .hd { background: #d6d6d0; border-bottom-color: #575752; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #474742; }
    .sk { inset: 14px; }
    .sk i { background: #d6d6d0; border-radius: 0; }
    @media (hover: hover) {
      .k:not(.off, .on):hover .hd { background: #111; }
      .k:not(.off, .on):hover .num { color: #fff; }
      .k.on:hover .tt { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 5px; }
    }
    .k:not(.off):active { transform: translateY(2px); transition-duration: .04s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #111; outline-offset: 5px; }
  `
});
