// 分頁款式：精密工業硬體；機械互鎖琴鍵，選中的那一鍵沉底並亮起橘燈
Curio.look('tabs', 'industrial', {
  name: '精密工業硬體', note: '互鎖琴鍵沉底卡住，右上亮起訊號橘燈',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '陽極鋁機殼凹槽裡排成一列機械互鎖琴鍵，每鍵之間有 1px 縫隙。未選鍵帽浮起帶 3px 鍵裙；選中鍵物理沉底 2.5px、表面壓暗並亮起一顆訊號橘指示燈，60ms 直線到位、無彈跳。',
  css: `
    .k { --pb: #f1efe9; --pt: #1d1e20; --pl: #a9a69d; --ph: #dcd8cf; --pr: 10px; --ps: rgb(60 50 35 / .34); }
    .bar { width: fit-content; max-width: 100%; margin-inline: auto; gap: 4px; padding: 4px; border-radius: 10px; background: #2c2d30; box-shadow: inset 0 2px 5px rgb(0 0 0 / .65), 0 1px 0 #fff, 0 0 0 1px #b5b1a7; }
    .tb, .k .more { color: #1d1e20; border-radius: 6px; border: 1px solid #aba79c; background: linear-gradient(180deg, #faf8f4, #e5e2da); box-shadow: inset 0 1px 0 #fff, 0 3px 0 #9f9b90; transition: transform .06s linear, box-shadow .06s linear, background .08s, color .08s; }
    .tb::after { content: ""; position: absolute; top: 6px; right: 6px; width: 6px; height: 6px; border-radius: 50%; background: #a8a499; box-shadow: inset 0 1px 1px rgb(0 0 0 / .35); transition: background .08s, box-shadow .08s; }
    .tb[aria-selected=true] { color: #141517; font-weight: 700; background: linear-gradient(180deg, #d8d4cb, #e8e5dd); border-color: #848076; transform: translateY(2.5px); box-shadow: inset 0 2px 3px rgb(0 0 0 / .24), 0 0 0 #9f9b90; }
    .tb[aria-selected=true]::after { background: #e84e1b; box-shadow: 0 0 7px #ff622b; }
    .tb .bg { background: #1d1e20; color: #f6f4ef; }
    .tb[aria-selected=true] .bg { background: #c93d12; color: #fff; }
    .ind { display: none; }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { background: linear-gradient(180deg, #fff, #ece9e2); } }
    .tb:active:enabled { transform: translateY(3px); box-shadow: inset 0 2px 3px rgb(0 0 0 / .28), 0 0 0 #9f9b90; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #ff944d; outline-offset: 2px; }
    .tb:disabled { color: #4d4e51; background: #cfcBC2; box-shadow: 0 1px 0 #8c887e; }
    .tb:disabled::after { opacity: .4; }
    .tb[aria-busy=true]::after { animation: ind-led .8s steps(2, jump-none) infinite; }
    @keyframes ind-led { from { background: #8f8b82; box-shadow: none; } to { background: #ffb02e; box-shadow: 0 0 8px #ffb02e; } }
  `
});
