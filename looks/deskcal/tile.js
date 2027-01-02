// 桌曆款式：花磚；老屋的花磚牆，每月換一種花色，沒有日期的格子用花磚補滿
(() => {
  const CREAM = '#fbf4e3', INK = '#2c2a33', RED = '#b5302a', S = 38.5, X = 10.5, G = .8, TOP = 23;
  // 標題自己畫，不受系統字型影響：ZH 依序是一到十、月，100×100；NUM 是 0 到 9，60×100
  const ZH = ['M8 50H92', 'M20 24H80M8 78H92', 'M14 18H86M22 50H78M8 84H92', 'M10 18H90V86H10ZM38 18V40Q38 56 24 60M62 18V48Q62 57 72 57H90', 'M12 16H88M47 16L36 84M20 47H74V84M5 84H95', 'M50 4V24M7 32H93M36 50L13 92M64 50L87 92', 'M6 48L94 34M45 8V72Q45 86 59 86H90V68', 'M38 16Q37 62 9 90M54 16H65Q68 64 92 90', 'M8 34H66V74Q66 87 78 87H91V70M39 7V36Q39 72 9 92', 'M7 46H93M50 6V94', 'M26 12H80V90H66M26 12V60Q26 80 11 92M26 37H80M26 62H80'];
  const NUM = ['M30 12Q51 12 51 50Q51 88 30 88Q9 88 9 50Q9 12 30 12Z', 'M14 28L32 12V88', 'M9 30Q9 12 30 12Q51 12 51 31Q51 45 30 59Q9 73 9 88H53', 'M10 14H50L28 42Q52 44 52 66Q52 88 29 88Q12 88 7 74', 'M42 88V12L6 64H54', 'M50 12H14L11 46Q20 38 31 38Q53 38 53 63Q53 88 29 88Q12 88 7 76', 'M47 16Q36 8 24 18Q9 32 9 60Q9 88 31 88Q52 88 52 65Q52 43 32 43Q15 43 9 60', 'M7 12H53Q32 44 27 92', 'M30 12Q49 12 49 30Q49 48 30 48Q11 48 11 30Q11 12 30 12ZM30 48Q53 48 53 68Q53 88 30 88Q7 88 7 68Q7 48 30 48Z', 'M13 84Q24 92 36 82Q51 68 51 40Q51 12 29 12Q8 12 8 35Q8 57 28 57Q45 57 51 40'];
  // g 底釉，a b c 圖案色，key 標題與今天的釉色；corner 是四角的花紋，core 是中間的
  const TILES = [
    { g: '#2a5b9c', a: CREAM, b: '#e5ae3e', c: '#bb3a30', key: '#1f4a86', corner: 'ring', core: ['petal', 8, 11, 2.6] },
    { g: '#b0352e', a: CREAM, b: '#e8b44a', c: '#2f6b4f', key: '#9c2a26', corner: 'leaf', core: ['petal', 5, 10, 4.2] },
    { g: '#f0c3b6', a: '#b5403c', b: CREAM, c: '#4b8063', key: '#a83e44', corner: 'fan', core: ['petal', 6, 11, 3.6] },
    { g: '#2f7d5f', a: CREAM, b: '#eda99b', c: '#e9b949', key: '#23634a', corner: 'arch', core: ['star', 8, 9, 5] },
    { g: '#e8b64d', a: '#2c6f59', b: CREAM, c: '#b93d2f', key: '#2c6f59', corner: 'ring', core: ['star', 4, 13, 4] },
    { g: '#2b8d95', a: CREAM, b: '#efc256', c: '#1f4a86', key: '#1c6d78', corner: 'leaf', core: ['star', 8, 10, 6] },
    { g: '#6fa3d0', a: CREAM, b: '#e07f3c', c: '#234b86', key: '#2a5b9c', corner: 'arch', core: ['petal', 12, 11, 1.8] },
    { g: '#dd7140', a: CREAM, b: '#7a2735', c: '#f0c256', key: '#b04a22', corner: 'fan', core: ['petal', 8, 12, 2.8] },
    { g: '#3a4577', a: '#eec158', b: CREAM, c: '#e59d92', key: '#313c6c', corner: 'diamond', core: ['petal', 4, 12, 4.6] },
    { g: '#d9a441', a: '#8a3324', b: CREAM, c: '#25707a', key: '#8a3324', corner: 'arch', core: ['petal', 6, 10, 3.2] },
    { g: '#66803c', a: CREAM, b: '#e3a93c', c: '#a53b2a', key: '#4d652a', corner: 'diamond', core: ['star', 6, 11, 5] },
    { g: '#1f6352', a: '#c8453a', b: CREAM, c: '#e5b54b', key: '#174f41', corner: 'ring', core: ['star', 12, 11, 6.5] }
  ];
  const motif = t => {
    const corner = {
      ring: `<circle r="14" fill="${t.a}"/><circle r="10.5" fill="${t.g}"/><circle r="7.5" fill="${t.b}"/><circle r="3.6" fill="${t.c}"/>`,
      leaf: `<path d="M0 0Q3 13 14 14Q13 3 0 0Z" fill="${t.a}"/><path d="M2 2L11 11" stroke="${t.c}" stroke-width="1.3"/><circle r="5" fill="${t.b}"/>`,
      fan: [8, 32, 58, 82].map(a => `<ellipse cx="9" rx="6.5" ry="2.5" transform="rotate(${a})" fill="${t.a}"/>`).join('') + `<circle r="4.5" fill="${t.c}"/>`,
      arch: `<circle r="18.2" fill="${t.a}"/><circle r="15.4" fill="${t.b}"/><circle r="12.6" fill="${t.a}"/><circle r="8" fill="${t.g}"/><circle r="3.6" fill="${t.c}"/>`,
      diamond: `<path d="M0 0H17L0 17Z" fill="${t.a}"/><path d="M0 0H12L0 12Z" fill="${t.c}"/><path d="M0 0H7L0 7Z" fill="${t.b}"/>`
    }[t.corner], [kind, n, r, w] = t.core, star = (R, q, f) => `<path d="M${Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, k = i % 2 ? q : R; return `${(k * Math.sin(a)).toFixed(2)} ${(-k * Math.cos(a)).toFixed(2)}`; }).join('L')}Z" fill="${f}"/>`;
    const core = kind === 'petal' ? Array.from({ length: n }, (_, i) => `<ellipse cy="${-r * .56}" rx="${w}" ry="${r * .5}" transform="rotate(${i * 360 / n + (n === 4 ? 45 : 0)})" fill="${t.a === CREAM ? t.a : t.b}"/>`).join('') + `<circle r="${r * .3}" fill="${t.c}"/><circle r="${r * .13}" fill="${t.b}"/>` : star(r, w, t.b) + star(r * .68, w * .62, t.c) + `<circle r="${r * .17}" fill="${t.a}"/>`;
    return `<symbol id="m" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" fill="${t.g}"/>${[[0, 0, 0], [S, 0, 90], [S, S, 180], [0, S, 270]].map(([x, y, a]) => `<g transform="translate(${x} ${y})rotate(${a})">${corner}</g>`).join('')}<g transform="translate(${S / 2} ${S / 2})">${core}</g></symbol>`;
  };
  // 每塊磚：左上亮邊、右下暗邊
  const glaze = (x, y, w, h) => `<path d="M${x + 1.1} ${y + h - 1.4}V${y + 1.1}H${x + w - 1.4}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/><path d="M${x + 1.4} ${y + h - 1}H${x + w - 1}V${y + 1.4}" fill="none" stroke="#3b2a12" stroke-opacity=".24"/>`;
  const deco = (x, y) => `<use href="#m" x="${x + G / 2}" y="${y + G / 2}" width="${S - G}" height="${S - G}"/>${glaze(x + G / 2, y + G / 2, S - G, S - G)}`, plain = (x, y, w, h, f) => `<rect x="${x + G / 2}" y="${y + G / 2}" width="${w * S - G}" height="${h * S - G}" rx="1" fill="${f}"/>${glaze(x + G / 2, y + G / 2, w * S - G, h * S - G)}`;
  const write = (list, x, y, size, step, color, w) => list.map((d, i) => `<path transform="translate(${x + i * step} ${y})scale(${size / 100})" d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`).join('');
  const holes = Array.from({ length: 26 }, (_, i) => 23 + i * 514 / 25), SERIF = "'Times New Roman','Liberation Serif',Times,serif";
  Curio.look('deskcal', 'tile', {
    name: '花磚', note: '老屋花磚牆，每月換一種花色',
    bg: 'linear-gradient(160deg, #f1eee7, #d9cfbd)',
    prompt: '老屋花磚桌曆：整頁落在同一套正方形磚格上，標題是一塊素磚嵌在兩排花磚裡，日期格一天佔兩塊磚寬，沒有日期的格子用花磚補滿。十二個月各一種原創花紋與釉色，今天是整塊深色釉磚。每塊磚左上亮、右下暗。紅磚色布面底座，銅色雙線圈，紙背透出淡淡的花磚。',
    css: '', size: [560, 370], pad: [18, 18], head: 18, foot: 42, sheet: [0, 560, 2], cell: () => [2 * S, S], edge: '#eadfc8', line: '#b9a987', grain: .2,
    paper: () => '#f5ecd8', curl: () => ['#fff6e2', '#bda682'],
    page(k) {
      const t = TILES[k.m], name = [...(k.m > 9 ? [9, k.m - 10] : [k.m]), 10], left = name.length === 3 ? 6 : 4, tone = ['#fdf8ec', '#fbf4e4', '#fcf6e9', '#f9f2e1'];
      let s = `<defs>${motif(t)}</defs><rect width="560" height="370" rx="2" fill="#f5ecd8"/>`;
      for (let r = 0; r < 2; r++) for (let c = left; c < 10; c++) s += deco(X + c * S, TOP + r * S);
      s += plain(X, TOP, left, 2, t.key) + write(name.map(c => ZH[c]), X + 15, 33, 57, 67, CREAM, 13.5) + plain(X + 10 * S, TOP, 4, 2, CREAM) + write([...String(k.y)].map(c => NUM[c]), X + 10 * S + 19, 41, 41, 30.5, t.key, 13) + '<g text-anchor="middle">';
      if (k.daily) { for (let r = 2; r < 8; r++) for (let c = 0; c < 14; c++) if (c < 3 || c > 10) s += deco(X + c * S, TOP + 14 + r * S); return s + plain(X + 3 * S, TOP + 14 + 2 * S, 8, 6, CREAM) + k.big(X + 3 * S, TOP + 20 + 2 * S, 8 * S, 6 * S - 8, { ink: INK, red: RED, soft: '#5d564c', font: SERIF, on: t.key }) + '</g>'; }
      const y0 = TOP + 2 * S + 26; s += k.week.map((w, i) => `<text x="${X + (i * 2 + 1) * S}" y="${y0 - 6}" font-size="${k.fs(17)}" font-weight="700" fill="${w.red ? RED : '#5d564c'}">${w.t}</text>`).join('');
      k.cells.forEach((c, n) => {
        const x = X + n % 7 * 2 * S, y = y0 + Math.floor(n / 7) * S; if (!c) { s += deco(x, y) + deco(x + S, y); return; }
        s += plain(x, y, 2, 1, c.today ? t.key : tone[(n * 7 + k.m) % 4]); if (c.today) s += `<svg x="${x + 1}" y="${y + 1}" width="${2 * S - 2}" height="${S - 2}">${[[0, 0], [2 * S - 2, 0], [0, S - 2], [2 * S - 2, S - 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="11" fill="${t.b}"/><circle cx="${a}" cy="${b}" r="7.5" fill="${t.key}"/><circle cx="${a}" cy="${b}" r="4.5" fill="${t.c}"/>`).join('')}</svg>`;
        s += k.num(x + S, y + S / 2, c, { size: 28, h: S, ink: c.today ? '#fff' : INK, red: c.today ? '#fff' : RED, soft: c.today ? '#fff' : '#6b6356', weight: 700, font: SERIF });
      });
      return s + '</g>';
    },
    back: k => `<defs>${motif(TILES[k.m])}</defs><rect width="560" height="370" rx="2" fill="#f5ecd8"/><g opacity=".3">${Array.from({ length: 126 }, (_, i) => `<use href="#m" x="${X + i % 14 * S}" y="${11.5 + Math.floor(i / 14) * S}" width="${S - 1}" height="${S - 1}"/>`).join('')}</g>`,
    stand: () => '<defs><pattern id="w" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .7H3" stroke="#fff" stroke-opacity=".08" stroke-width="1.5"/><path d="M.7 0V3" stroke="#000" stroke-opacity=".1" stroke-width="1.5"/></pattern><linearGradient id="f" x2="0" y2="1"><stop stop-color="#c0664f"/><stop offset=".12" stop-color="#9c4435"/><stop offset=".6" stop-color="#94402f"/><stop offset="1" stop-color="#6f2c20"/></linearGradient></defs><rect x="-12" y="-5" width="584" height="407" rx="5" fill="#8d3a2e"/><rect x="-12" y="-5" width="584" height="407" rx="5" fill="url(#w)"/><path d="M-12 377H572V384H-12Z" fill="#000" opacity=".26"/><path d="M-17 384H577V405Q577 410 572 410H-12Q-17 410-17 405Z" fill="url(#f)"/><path d="M-17 384H577V405Q577 410 572 410H-12Q-17 410-17 405Z" fill="url(#w)"/>',
    wire: () => Curio.deskcal.coil(holes, ['#5e2b16', '#f3b48c', '#c8754a', '#5e2b16'], { y: -11, h: 28, w: 2.3, gap: 2.2 })
  });
})();
