// 桌曆款式：白紙大數字；左邊一個大大的月份，右邊只有日期
(() => {
  const INK = '#1e2024', SOFT = '#63666d', RED = '#c23a2b', BLUE = '#41618a', FONT = "'Avenir Next','Segoe UI','Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif";
  Curio.look('deskcal', 'bold', {
    name: '白紙大數字', note: '月份最大，其他都退後',
    bg: 'linear-gradient(160deg, #f0efea, #d8d7d1)',
    prompt: '極簡白紙桌曆：左欄是很大的兩位數月份與一道朱紅短線，右欄只有日期，中間一條細直線。星期日朱紅、星期六灰藍，今天是朱紅實心圓。大量留白，不放圖。霧黑雙線圈，深灰金屬立架，下緣有一道折邊。',
    css: '', size: [540, 360], pad: [9, 9], head: 20, foot: 27, sheet: [0, 540, 2], cell: () => [45.1, 44], edge: '#efece4', line: 'rgb(60 58 52/.3)', grain: .16,
    paper: () => '#fcfbf7', curl: () => ['#ffffff', '#c9c6bd'],
    page(k) {
      let s = `<rect width="540" height="360" rx="2" fill="#fcfbf7"/><g font-family="${FONT}" fill="${INK}"><text x="24" y="52" font-size="${k.fs(16)}" font-weight="600" letter-spacing="3" fill="${SOFT}">${k.y}</text><text x="18" y="138" font-size="98" font-weight="700" letter-spacing="-5">${String(k.m + 1).padStart(2, '0')}</text><text x="25" y="176" font-size="22" font-weight="700" letter-spacing="3">${k.month}</text><rect x="25" y="190" width="36" height="3" fill="${RED}"/>`;
      const now = k.cells.find(c => c?.today); s += now && !k.daily ? `<text x="25" y="312" font-size="${k.fs(13)}" font-weight="600" fill="${RED}">今天</text><text x="25" y="334" font-size="${k.fs(14)}" font-weight="600">${k.m + 1} 月 ${now.d} 日 星期${'日一二三四五六'[now.date.getDay()]}</text>` : k.daily ? '' : `<text x="25" y="334" font-size="${k.fs(14)}" fill="${SOFT}">共 ${k.cells.filter(Boolean).length} 天</text>`;
      s += `<path d="M192 34V338" stroke="${INK}" stroke-opacity=".14"/></g><g text-anchor="middle" font-family="${FONT}">`; if (k.daily) return s + k.big(208, 40, 316, 290, { ink: INK, red: RED, soft: SOFT, font: FONT, on: RED }) + '</g>';
      const x0 = 208, w = 316 / 7, h = 264 / 6; s += k.week.map((d, i) => `<text x="${x0 + w * (i + .5)}" y="51" font-size="${k.fs(14)}" font-weight="600" fill="${d.red ? RED : d.sat ? BLUE : SOFT}">${d.t}</text>`).join('') + `<path d="M${x0} 62H524" stroke="${INK}" stroke-opacity=".16"/>`;
      for (const c of k.cells) { if (!c) continue; const x = x0 + w * (c.c + .5), y = 70 + h * (c.r + .5); if (c.today) s += k.lunar ? `<rect x="${x - 21}" y="${y - 20}" width="42" height="41" rx="8" fill="${RED}"/>` : `<circle cx="${x}" cy="${y}" r="19" fill="${RED}"/>`; s += k.num(x, y, c, { size: 25, h: h - 2, ink: c.today ? '#fff' : c.sat ? BLUE : INK, red: c.today ? '#fff' : RED, soft: c.today ? '#fff' : SOFT, weight: c.today ? 700 : 500 }); }
      return s + '</g>';
    },
    back: k => `<rect width="540" height="360" rx="2" fill="#f6f4ee"/><text x="270" y="232" font-size="150" font-weight="700" letter-spacing="-7" text-anchor="middle" font-family="${FONT}" fill="${INK}" fill-opacity=".07">${String(k.m + 1).padStart(2, '0')}</text>`,
    stand: () => '<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#32353a"/><stop offset=".86" stop-color="#24262a"/><stop offset="1" stop-color="#1b1d20"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#43464d"/><stop offset=".45" stop-color="#282a2e"/><stop offset="1" stop-color="#1c1e22"/></linearGradient></defs><rect x="-8" y="-5" width="556" height="390" rx="4" fill="url(#a)" stroke="#847e76" stroke-opacity=".42"/><path d="M-8 368H548V381Q548 385 544 385H-4Q-8 385-8 381Z" fill="url(#b)"/><path d="M-8 368H548" stroke="#fff" stroke-opacity=".16"/>',
    wire: () => Curio.deskcal.coil(Array.from({ length: 14 }, (_, i) => 29 + i * 482 / 13), ['#14161a', '#70757f', '#2a2d33', '#0f1013'], { y: -13, h: 30, w: 2.8, gap: 2.2 })
  });
})();
