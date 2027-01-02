// 分頁款式：天文星盤；黃銅星軌上滑行的 45° 星菱與寬字距襯線
Curio.look('tabs', 'celestial', {
  name: '天文星盤', note: '黃銅星軌上滑行一顆星菱，字距舒展',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '午夜靛藍底下的黃銅星軌分頁：底線為 1px 虛線黃銅軌（rgb(216 183 116/.5)）。選中分頁以一條 2px 黃銅實線與中央旋轉 45° 的 8px 星菱標示，襯線字體拉寬字距，190ms 平穩滑行。',
  css: `
    .k { --pb: #17213a; --pt: #f3efe4; --pl: rgb(216 183 116 / .7); --ph: rgb(216 183 116 / .22); --pr: 14px; }
    .bar { border-bottom: 1px dashed rgb(216 183 116 / .48); padding-bottom: 8px; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    .tb, .k .more { color: #c4cde0; letter-spacing: .08em; border-radius: 99px; transition: color .18s, transform .1s; }
    .tb[aria-selected=true] { color: #fff4d6; font-weight: 700; }
    .tb .bg { background: rgb(216 183 116 / .2); color: #f3efe4; font-family: system-ui, sans-serif; }
    .tb[aria-selected=true] .bg { background: #d8b774; color: #141a2b; }
    .ind { top: auto; bottom: -1px; height: 2px; width: var(--iw); transform: translateX(var(--ix)); background: #d8b774; }
    .ind::after { content: ""; position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; background: #fff0c2; border: 1px solid #d8b774; translate: -50% -50%; transform: rotate(45deg); box-shadow: 0 0 8px rgb(216 183 116 / .7); }
    .bar.ready .ind { transition: transform .19s cubic-bezier(.22, .85, .3, 1), width .19s cubic-bezier(.22, .85, .3, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #fff4d6; background: rgb(216 183 116 / .1); } }
    .tb:active:enabled { transform: scale(.96); }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #f3efe4; outline-offset: -2px; }
    .tb:disabled { color: #a4b0c9; }
    .tb:disabled .tx { text-decoration: line-through; text-decoration-color: rgb(216 183 116 / .5); }
    .tb[aria-busy=true] .sp { color: #d8b774; }
  `
});
