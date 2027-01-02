// 分頁款式：和紙暖木；杉木橫樑上掀起折角紙籤，帶鼠尾草織帶
Curio.look('tabs', 'washi', {
  name: '和紙暖木', note: '杉木底樑上掀起折角紙籤，帶鼠尾草細帶',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '和紙與杉木書籤式分頁：底部一條 3px 暖杉木橫樑（#8c6e54），各分頁平時貼在樑上。選中分頁向上掀起 3px，右上裁成 8px 紙張折角並加上鼠尾草綠底邊織帶，襯線字體，190ms 平順過渡。',
  css: `
    .k { --pb: #fbf8f2; --pt: #3d2d22; --pl: #8c6e54; --ph: #e8ddc6; --pr: 4px; --ps: rgb(61 45 34 / .24); }
    .bar { gap: 4px; border-bottom: 3px solid #8c6e54; align-items: flex-end; padding-top: 4px; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    .tb, .k .more { color: #544235; padding: 0 16px; border-radius: 6px 6px 0 0; border: 1px solid transparent; border-bottom: 0; transition: color .18s, transform .18s cubic-bezier(.25, .8, .3, 1), background-color .18s; }
    .tb[aria-selected=true] { color: #2f2218; font-weight: 700; transform: translateY(-2px); }
    .tb .bg { background: #e3d7c3; color: #3d2d22; font-family: system-ui, sans-serif; }
    .tb[aria-selected=true] .bg { background: #3f5948; color: #f8f5ef; }
    .ind { top: 2px; height: calc(var(--ih) + 1px); width: var(--iw); transform: translateX(var(--ix)); background: #fbf8f1; border: 1px solid #8c6e54; border-bottom: 0; box-shadow: inset 0 -4px 0 #3f5948; clip-path: polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 0 100%); }
    .bar.ready .ind { transition: transform .19s cubic-bezier(.25, .8, .3, 1), width .19s cubic-bezier(.25, .8, .3, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { background: #ebe2d2; color: #2f2218; } }
    .tb:active:enabled { transform: translateY(0); transition-duration: .08s; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #3d2d22; outline-offset: -3px; }
    .tb:disabled { color: #675547; }
    .tb:disabled .tx { text-decoration: line-through; text-decoration-color: #8c6e54; }
    .tb[aria-busy=true] .sp { color: #3f5948; }
  `
});
