// 進度款式：清水模美術館；石塊一塊塊砌滿溝槽
Curio.look('progress', 'concrete', {
  name: '清水模美術館', note: '石塊一塊塊砌滿溝槽',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '清水模牆上的 18px 溝槽，十塊混凝土方塊依序砌進去，每塊有模板孔與接縫，正在砌的那一塊從上方落進下一格。不知道還要多久時，一塊石頭在溝槽裡來回推；卡住時已砌好的石塊轉成赭紅色並停止施工；完成時接縫中嵌進一條深群青線。',
  css: `
    .k { color: #1e2024; transition: --at .4s cubic-bezier(.5, .05, .2, 1); }
    .v { font-weight: 700; }
    .ft { color: #494e56; }
    .tr { --stone: radial-gradient(circle at 50% 50%, #7d838d 0 1.7px, transparent 2.2px) 0 0 / 10% 100%, linear-gradient(90deg, #fff 0 1px, transparent 1px calc(100% - 2px), #858c96 calc(100% - 2px)) 0 0 / 10% 100%, linear-gradient(180deg, #f6f7f9, #cbd0d7); height: 20px; background: #9ea5af; box-shadow: inset 0 3px 5px rgb(20 24 32 / .5), 0 1px 0 #fff; }
    .fl { inset: 0; width: auto; background: var(--stone); clip-path: inset(0 calc((1 - round(down, var(--at) + .001, .1)) * 100%) 0 0); }
    .k:not(.un, .slow, .done) .tr::after { content: ""; position: absolute; top: 0; bottom: 0; left: calc(round(down, var(--at) + .001, .1) * 100%); width: 10%; background: radial-gradient(circle at 50% 50%, #7d838d 0 1.7px, transparent 2.2px), linear-gradient(180deg, #f6f7f9, #cbd0d7); box-shadow: 2px 0 4px rgb(20 24 32 / .4); animation: lay 1.6s cubic-bezier(.5, .05, .2, 1) infinite; }
    @keyframes lay { 0%, 12% { transform: translateY(-104%); } 46%, 88% { transform: none; opacity: 1; } 100% { opacity: 0; } }
    .un .fl { inset: 0 auto 0 0; width: 20%; clip-path: none; background: radial-gradient(circle at 50% 50%, #7d838d 0 2px, transparent 2.6px), linear-gradient(180deg, #f6f7f9, #cbd0d7); box-shadow: 0 0 5px rgb(20 24 32 / .5); animation: push 1.5s cubic-bezier(.6, .02, .3, 1) infinite alternate; }
    @keyframes push { from { left: 0; } to { left: 80%; } }
    .slow .fl { background: radial-gradient(circle at 50% 50%, #5d2a20 0 1.7px, transparent 2.2px) 0 0 / 10% 100%, linear-gradient(90deg, rgb(255 255 255 / .6) 0 1px, transparent 1px calc(100% - 2px), #6d3327 calc(100% - 2px)) 0 0 / 10% 100%, linear-gradient(180deg, #d9a090, #a9574a); }
    .slow .r { color: #8a2c1d; font-weight: 650; }
    .done .tr::after { content: ""; position: absolute; inset: auto 0 0; height: 4px; background: #223a70; animation: inlay .5s cubic-bezier(.4, .1, .2, 1); }
    @keyframes inlay { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
    .done .v { color: #223a70; }
  `
});
