// 提示通知款式：天文星盤；月亮由圓變缺，缺完就收起
Curio.look('notice', 'celestial', {
  name: '天文星盤', note: '月亮由圓變缺，缺完就收起',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '午夜星圖通知，細黃銅雙線框。左側有一枚實體月相圓盤，倒數時暗影圓盤橫移覆蓋，月亮由圓變缺；襯線金字，190ms 舒緩。',
  css: `
    :host { color: #f6ebd1; }
    .k { padding: 12px 16px 12px 48px; border-radius: 8px; background: radial-gradient(circle at 84% 20%, #23335e, #0e1526 74%); box-shadow: inset 0 0 0 1px #c9a763, inset 0 0 0 4px #0f1628, inset 0 0 0 5px rgb(216 183 116 / .36), 0 14px 28px rgb(0 0 0 / .48); transition: transform .19s cubic-bezier(.25, .8, .3, 1), box-shadow .19s; }
    /* 左側月相倒數：圓月被暗盤逐漸遮成缺月 */
    .deco { left: 13px; top: 50%; right: auto; bottom: auto; width: 24px; height: 24px; margin-top: -12px; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 38% 35%, #fff5d6, #e8c97d 68%, #b8944a); box-shadow: 0 0 0 1px #d8b774, 0 0 12px rgb(246 220 153 / .4); }
    .deco::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: #101729; transform: translateX(calc(var(--at, 1) * 100%)); transition: transform .1s linear; }
    .k-ok .deco { background: radial-gradient(circle at 38% 35%, #e2fff0, #78d8a8 68%, #2e7a56); box-shadow: 0 0 0 1px #8ee0b7, 0 0 12px rgb(120 216 168 / .4); }
    .k-warn .deco { background: radial-gradient(circle at 38% 35%, #fff2cc, #f0b84b 68%, #9e6914); box-shadow: 0 0 0 1px #f3ca72, 0 0 12px rgb(240 184 75 / .4); }
    .k-danger .deco { background: radial-gradient(circle at 38% 35%, #ffdad0, #ff967d 70%, #b84b37); box-shadow: 0 0 0 1px #ffa38e, 0 0 12px rgb(255 150 125 / .4); }
    .ic { width: 18px; height: 18px; color: #f3d792; }
    .ic svg.i { width: 17px; height: 17px; }
    .k-ok .ic { color: #8ee8bc; }
    .k-warn .ic { color: #ffd47a; }
    .k-danger .ic { color: #ffa494; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #fff6df; }
    .tx { color: #dad0b5; }
    .tm { color: #f3d792; font-family: "Noto Serif TC", serif; }
    .act { border: 1px solid #d8b774; border-radius: 4px; background: rgb(216 183 116 / .18); color: #fff3d1; font-family: "Noto Serif TC", serif; font-weight: 600; }
    .cls { color: #f3dfb0; border-radius: 50%; }
    .bar { height: 2px; background: rgb(216 183 116 / .18); left: 14px; right: 14px; bottom: 5px; }
    .bf { background: #f3d792; }
    .k-ok .bf { background: #8ee8bc; }
    .k-warn .bf { background: #ffd47a; }
    .k-danger .bf { background: #ff9c8a; }
    @media (hover: hover) {
      .k:hover { box-shadow: inset 0 0 0 1.5px #f3d792, inset 0 0 0 4px #0f1628, inset 0 0 0 5px #d8b774, 0 16px 32px rgb(0 0 0 / .52); }
      .act:hover { background: #f3d792; color: #121a2f; }
      .cls:hover { background: rgb(216 183 116 / .2); }
    }
    .k:active { transform: scale(.99); transition-duration: .1s; }
    .act:active { background: #fff0c2; color: #121a2f; }
    .cls:active { background: rgb(216 183 116 / .32); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #f6dc99; outline-offset: 2px; }
    .k { animation: come .3s cubic-bezier(.22, .85, .3, 1); }
    @keyframes come { from { opacity: 0; transform: translateY(16px); } }
  `
});
