// 分頁款式：清水模美術館；選中的那格往牆裡凹進去，影子落在槽裡
Curio.look('tabs', 'concrete', {
  name: '清水模美術館', note: '選中的那格往牆裡凹進去，影子落在槽裡',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '一整塊清水模橫樑，頂面平整，分頁之間只有細分縫。選中的那格往裡凹進去 6px：左上邊落下深影、右下邊受光，槽底嵌一條 4px 深群青。凹槽滑到新的位置，150ms，起步慢到位穩。',
  css: `
    .k { --pb: #f5f6f8; --pt: #1e2024; --pl: #8c929c; --ph: #d3d7dc; --pr: 2px; --pp: 0px; --ps: rgb(20 24 32 / .3); }
    .bar { border-radius: 2px; background: linear-gradient(135deg, #f5f6f8, #d9dde3); box-shadow: inset 1px 1px 0 #fff, 0 0 0 1px #9299a4, 3px 5px 9px rgb(20 24 32 / .2); }
    .tb, .k .more { min-height: 48px; color: #363b42; box-shadow: 1px 0 0 #bfc5cd; transition: color .15s, translate .1s, background-color .15s; }
    .tb[aria-selected=true] { color: #14171c; font-weight: 700; translate: 1px 1px; }
    .tb .bg { background: #bcc2cb; color: #1e2024; border-radius: 2px; }
    .tb[aria-selected=true] .bg { background: #223a70; color: #fff; }
    .ind { height: var(--ih); width: var(--iw); transform: translateX(var(--ix)); background: linear-gradient(0deg, #223a70 4px, transparent 0), linear-gradient(135deg, #b1b7c0, #cfd4db); box-shadow: inset 6px 7px 8px rgb(16 20 30 / .42), inset -1.5px -1px 0 #fff; }
    .bar.ready .ind { transition: transform .15s cubic-bezier(.5, .05, .2, 1), width .15s cubic-bezier(.5, .05, .2, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #14171c; background-color: rgb(255 255 255 / .75); } }
    .tb.tb.tb:active:enabled { translate: 1px 2px; background-color: rgb(20 24 32 / .14); }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #223a70; outline-offset: -4px; }
    .tb:disabled { color: #50565f; }
    .tb:disabled .tx { text-decoration: line-through; }
    .tb[aria-busy=true] .sp { color: #223a70; }
    .k .more { box-shadow: -1px 0 0 #bfc5cd; }
  `
});
