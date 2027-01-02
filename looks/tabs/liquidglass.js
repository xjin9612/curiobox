// 分頁款式：液態折射玻璃；墨晶水滴膠囊在透白鏡槽裡流動
Curio.look('tabs', 'liquidglass', {
  name: '液態折射玻璃', note: '墨晶水滴膠囊在透白鏡槽裡流動',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '日光淺冰青底上的全圓角雙白邊玻璃槽，內距 5px。選中項以墨晶深藍（#161b33）水滴膠囊承托白字，膠囊頂部有一道白光弧線。190ms 滑動，按下橫向微拉扁，未選文字為深藍灰（對比 > 7:1）。',
  css: `
    .k { --pb: #f6fafe; --pt: #111827; --pl: #fff; --ph: rgb(88 180 212 / .26); --pr: 22px; --ps: rgb(34 52 96 / .36); }
    .bar { width: fit-content; max-width: 100%; margin-inline: auto; padding: 4px; border-radius: 99px; background: rgb(255 255 255 / .62); border: 1.5px solid #ffffff; box-shadow: inset 0 2px 5px rgb(22 27 51 / .1), inset 0 1px 0 #fff, 0 8px 20px -8px rgb(22 27 51 / .22); }
    .tb, .k .more { color: #24324a; border-radius: 99px; padding: 0 15px; transition: color .18s, transform .1s, background-color .16s; }
    .tb[aria-selected=true] { color: #f5f9ff; font-weight: 650; }
    .tb .bg { background: rgb(22 27 51 / .12); color: #161b33; }
    .tb[aria-selected=true] .bg { background: rgb(255 255 255 / .24); color: #ffffff; }
    .ind { top: 5px; height: var(--ih); width: var(--iw); transform: translateX(var(--ix)); border-radius: 99px; background: linear-gradient(180deg, #27375a, #161b33); box-shadow: inset 0 1.5px 0 rgb(255 255 255 / .42), inset 0 -4px 8px rgb(88 196 212 / .28), 0 6px 14px -4px rgb(22 27 51 / .42); }
    .bar.ready .ind { transition: transform .19s cubic-bezier(.2, .85, .25, 1), width .19s cubic-bezier(.2, .85, .25, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { background: rgb(255 255 255 / .65); color: #111827; } }
    .tb:active:enabled { transform: scale(.96, .92); transition-duration: .08s; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #1f6f86; outline-offset: 2px; }
    .tb:disabled { color: #4b5870; }
    .tb:disabled .tx { text-decoration: line-through; text-decoration-thickness: 1px; }
    .tb[aria-busy=true] .sp { color: currentColor; }
  `
});
