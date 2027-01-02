// 輸入框款式：瑞士國際主義；粗黑底線配大字標籤，聚焦時左邊切進黑塊
Curio.look('field', 'swiss', {
  name: '瑞士國際主義', note: '粗黑底線配大字標籤，聚焦時左邊切進黑塊',
  bg: '#f4f4f1',
  prompt: '零圓角瑞士海報格線，超大號粗黑標籤配 4px 實心純黑底線。聚焦時左側切出垂直黑塊並反襯紅標，錯誤時整條底線與左側色塊翻為正紅 #b81d17，所有變化 55ms 線性俐落。',
  css: `
    :host { color: #111; }
    .k { gap: 4px; padding: 8px 0 4px; }
    .lb { font-size: 19px; font-weight: 850; letter-spacing: -.02em; line-height: 1.15; color: #111; }
    .req { color: #b81d17; }
    .cnt { font-size: 13px; font-weight: 800; color: #111; background: #e3e3de; padding: 4px 8px; }
    .box { border-radius: 0; background: #fff; border-bottom: 4px solid #111; border-left: 0 solid #111; transition: border-left-width .055s linear, border-color .055s linear, background-color .055s linear; }
    .in { padding: 12px 12px; color: #111; font-weight: 600; font-size: 16px; }
    .in::placeholder { color: #595954; opacity: 1; font-weight: 500; }
    .ic { color: #111; }
    .un { color: #111; font-weight: 800; border-left: 2px solid #111; padding: 8px 12px; }
    .act { color: #111; }
    .msg { color: #363632; font-size: 13px; font-weight: 600; }
    .k.on .box { border-left-width: 10px; border-bottom-color: #111; }
    .k.err .box { border-left-width: 10px; border-left-color: #b81d17; border-bottom-color: #b81d17; background: #fdf3f2; }
    .k.err .msg { color: #a31914; font-weight: 750; }
    .k.off .box { background: #e5e5e0; border-bottom: 4px dashed #5c5c57; }
    .k.off .in, .k.off .lb, .k.off .ic, .k.off .un { color: #4d4d48; }
    .k.off .in::placeholder { color: #52524d; }
    @media (hover: hover) {
      .k:not(.off):hover .box { background: #fafaf7; border-left-width: 5px; }
      .k.on:hover .box, .k.err:hover .box { border-left-width: 10px; }
      .act:hover { background: #111; color: #fff; }
    }
    .k:not(.off) .box:active { background: #ecece6; border-left-width: 14px; transition-duration: .04s; }
    .act:active { background: #b81d17; color: #fff; }
    .box:has(.in:focus-visible) { outline: 2px solid #111; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #111; outline-offset: -3px; }
  `
});
