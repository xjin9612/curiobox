// 桌曆款式：木座月計畫；格線分明，節日名稱寫在格子裡，立在胡桃木座上
(() => {
  const INK = '#23272a', SOFT = '#5f6468', PINE = '#2f3e3b', RED = '#b03c2c', SLATE = '#3e5b6e', AMBER = '#d97724', LINE = '#d6cfc0', EN = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), W = 504 / 7, H = 41.5, X = 18, Y = 92;
  Curio.look('deskcal', 'planner', {
    name: '木座月計畫', note: '有格線，節日寫在格子裡',
    bg: 'linear-gradient(160deg, #efede8, #d6cfc3)',
    prompt: '月計畫桌曆：石白紙上細格線，數字靠左上，節日名稱寫在格子右下。標題一列，松綠粗線與松綠膠囊標出英文月份，今天的格子是淡琥珀色、左緣一道琥珀粗線。鋼色單線圈，紙插在胡桃木座的溝槽裡，木座右側有一顆小黃銅釘。',
    css: '', size: [540, 354], pad: [15, 15], head: 20, foot: 30, sheet: [0, 540, 3], cell: () => [W, H], edge: '#ece6d9', line: 'rgb(80 70 50/.3)', grain: .24,
    paper: () => '#f7f4ec', curl: () => ['#fffdf6', '#cbc2ae'],
    page(k) {
      const t = `${k.y} 年 ${k.month}`, x = X + 4 + t.length * 15 + (k.month.length > 2 ? 24 : 12);
      let s = `<rect width="540" height="354" rx="3" fill="#f7f4ec"/><text x="${X + 2}" y="54" font-size="22" font-weight="700" fill="${INK}">${t}</text>`; if (k.fs(12) < 17.5) s += `<rect x="${x + 22}" y="37" width="${k.fs(12) * 2.9}" height="${k.fs(12) * 1.7}" rx="${k.fs(12) * .85}" fill="${PINE}"/><text x="${x + 22 + k.fs(12) * 1.45}" y="${37 + k.fs(12) * 1.22}" font-size="${k.fs(12)}" font-weight="700" letter-spacing="1" text-anchor="middle" fill="#f6f2e9">${EN[k.m]}</text>`;
      const now = k.cells.find(c => c?.today); s += `<text x="520" y="53" font-size="${k.fs(13)}" font-weight="600" text-anchor="end" fill="${now ? '#a8550f' : SOFT}">${now ? `今天 ${k.m + 1}/${now.d}` : `共 ${k.cells.filter(Boolean).length} 天`}</text><path d="M${X} 65H522" stroke="${PINE}" stroke-width="2"/>`;
      if (k.daily) return s + `<rect x="${X}" y="76" width="504" height="262" fill="none" stroke="${LINE}"/>` + k.big(X, 82, 504, 250, { ink: INK, red: RED, soft: SOFT, on: AMBER });
      s += `<rect x="${X}" y="66" width="504" height="26" fill="${PINE}" fill-opacity=".07"/>` + k.week.map((d, i) => `<text x="${X + W * (i + .5)}" y="85" font-size="${k.fs(14)}" font-weight="700" text-anchor="middle" fill="${d.red ? RED : d.sat ? SLATE : SOFT}">${d.t}</text>`).join('');
      k.cells.forEach((c, n) => {
        const x = X + n % 7 * W, y = Y + Math.floor(n / 7) * H; if (!c) { s += `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="#d6cfc2" fill-opacity=".26"/>`; return; }
        const ink = c.today ? '#8c440a' : c.red ? RED : c.sat ? SLATE : INK, tall = k.fs(12), note = tall < 17.5 && (c.hol || c.tag); if (c.today) s += `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="#fce5b4"/><rect x="${x}" y="${y}" width="4" height="${H}" fill="${AMBER}"/>`;
        s += `<text x="${x + 9}" y="${y + (note ? 18 : 23)}" font-size="${note ? 20 : 23}" font-weight="${c.today ? 700 : 600}" fill="${ink}">${c.d}</text>${note ? `<text x="${x + W - 5}" y="${y + H - 6}" font-size="${tall}" font-weight="600" text-anchor="end" fill="${c.hol ? ink : SOFT}">${k.esc(note.slice(0, 4))}</text>` : c.hol ? `<circle cx="${x + W - 9}" cy="${y + 10}" r="3" fill="${ink}"/>` : ''}`;
      });
      for (let i = 0; i <= 7; i++) s += `<path d="M${X + i * W} 66V${Y + 6 * H}" stroke="${LINE}"/>`; for (let i = 0; i <= 6; i++) s += `<path d="M${X} ${Y + i * H}H522" stroke="${LINE}"/>`; return s;
    },
    back: () => `<rect width="540" height="354" rx="3" fill="#f1ede2"/>${Array.from({ length: 9 }, (_, i) => `<path d="M40 ${60 + i * 29}H500" stroke="#8d8571" stroke-opacity=".3" stroke-dasharray="1 5" stroke-linecap="round" stroke-width="1.6"/>`).join('')}`,
    stand: () => `<defs><linearGradient id="w" x2="0" y2="1"><stop stop-color="#8a5a3a"/><stop offset=".14" stop-color="#6e4429"/><stop offset=".8" stop-color="#54311c"/><stop offset="1" stop-color="#3c2112"/></linearGradient></defs><path d="M4-3H536V354H4Z" fill="#e3dccc"/><path d="M-14 346H554V356H-14Z" fill="#3a2114"/><rect x="-14" y="350" width="568" height="32" rx="3" fill="url(#w)"/>${Array.from({ length: 7 }, (_, i) => `<path d="M-13 ${355 + i * 3.7}Q${120 + i * 31} ${352.5 + i * 3.9} ${270 + i * 9} ${355.5 + i * 3.6}T553 ${354.5 + i * 3.8}" fill="none" stroke="${i % 2 ? '#2e180c' : '#a8744c'}" stroke-opacity="${i % 2 ? .4 : .3}" stroke-width=".8"/>`).join('')}<circle cx="520" cy="367" r="3.4" fill="#d9a94e"/><circle cx="519" cy="366" r="1.2" fill="#fff0c4"/>`,
    wire: () => Curio.deskcal.coil(Array.from({ length: 16 }, (_, i) => 26 + i * 488 / 15), ['#6b7076', '#e5e9ed', '#9ca2a8', '#52565b'], { y: -14, h: 30, w: 3.2, gap: 0 })
  });
})();
