// 提示通知款式：瑞士國際主義；整塊滿版色塊直接切進來
Curio.look('notice', 'swiss', {
  name: '瑞士國際主義', note: '整塊滿版色塊直接切進來',
  bg: '#f4f4f1',
  prompt: '零圓角整塊滿版高對比色塊（一般純黑、成功深綠、警告深褐、危險正紅），全部反白粗體字與 5px 底部實心倒數塊，55ms 線性俐落。',
  css: `
    :host { color: #fff; }
    .k { padding: 12px 16px 20px; border-radius: 0; background: #111; color: #fff; transition: transform .055s linear, box-shadow .055s linear; }
    .k-info { background: #111; }
    .k-ok { background: #0f5c35; }
    .k-warn { background: #7c4600; }
    .k-danger { background: #b81d17; }
    .ic { color: #fff; }
    .tt { font-size: 16px; font-weight: 900; color: #fff; letter-spacing: -.01em; }
    .tx { color: #f4f4f1; font-weight: 500; }
    .tm { background: #fff; color: #111; font-weight: 850; padding: 4px 8px; font-size: 12px; }
    .act { border-radius: 0; border: 2px solid #fff; background: #fff; color: #111; font-weight: 900; }
    .cls { border-radius: 0; color: #fff; }
    .bar { height: 5px; background: rgb(255 255 255 / .28); }
    .bf { background: #fff; }
    @media (hover: hover) {
      .k:hover { box-shadow: inset 6px 0 0 #fff; }
      .act:hover { background: transparent; color: #fff; }
      .cls:hover { background: rgb(255 255 255 / .2); }
    }
    .k:active { transform: translateX(2px) translateY(2px); transition-duration: .04s; }
    .act:active { background: #e2e2dc; color: #111; }
    .cls:active { background: rgb(255 255 255 / .34); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
    .k { animation: come .14s linear; }
    @keyframes come { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
  `
});
