// <curio-deskcal value="2027-01-05">  桌曆；左圖右日期的線圈桌曆，抓住紙往上掀就翻到下一頁，往下拉翻回上一頁，點右下角的紙角也會翻；value 是目前翻到的日期，不寫就是今天；事件 change，detail.date、detail.year、detail.month、detail.day
// unit="day" 一頁一天；start="1" 一週從星期一開始；paper 是紙的顏色；lunar 顯示農曆（一頁一個月時，格子放不下就省略，報讀文字裡照樣有）、festival 標出節日，這兩個要先載入 effects/festival.js
// el.items = { 1: '一月.jpg', 5: ['五月.jpg', '圖片說明'] } 換掉那幾個月的圖，沒給或讀不到的用內建的
// look 換成別款：garden 花間歲時、tile 花磚、moon 月相、puppy 追球日常、bold 白紙大數字、planner 木座月計畫，各要載入 looks/deskcal/<名稱>.js；這幾款的圖案是版面的一部分，不能用 items 換圖，paper 也不作用
(() => {
  const TAU = Math.PI * 2, { clamp } = Curio, h = n => { const s = Math.sin(n * 91.7 + 4.1) * 24634.6345; return s - Math.floor(s); };

  // ---------- 十二個月的圖：寬 100，高 H；都是用形狀畫的 ----------
  const sky = (g, H, ...c) => { const f = g.createLinearGradient(0, 0, 0, H); c.forEach((k, i) => f.addColorStop(i / (c.length - 1), k)); g.fillStyle = f; g.fillRect(-1, -1, 102, H + 2); };
  const glow = (g, x, y, r, c, a = 1) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgb(${c}/${a})`); f.addColorStop(.45, `rgb(${c}/${a * .32})`); f.addColorStop(1, `rgb(${c}/0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const hill = (g, H, y, a, s, c, f = .07) => { g.fillStyle = c; g.beginPath(); g.moveTo(-1, H + 1); for (let x = -1; x <= 101; x += 1) g.lineTo(x, y - Math.sin(x * f + s) * a - Math.sin(x * f * 2.3 + s * 1.7) * a * .35); g.lineTo(101, H + 1); g.fill(); };
  const mist = (g, y, d, c, a) => { const f = g.createLinearGradient(0, y - d, 0, y + d); f.addColorStop(0, `rgb(${c}/0)`); f.addColorStop(.5, `rgb(${c}/${a})`); f.addColorStop(1, `rgb(${c}/0)`); g.fillStyle = f; g.fillRect(-1, y - d, 102, d * 2); };
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  const pine = (g, x, y, t, c, snow) => { for (let i = 0; i < 4; i++) { const a = y - t + i * t * .2, w = t * (.11 + i * .062); poly(g, c, x, a, x + w, a + t * .36, x - w, a + t * .36); if (snow) poly(g, snow, x, a, x + w * .55, a + t * .2, x + w * .1, a + t * .15, x - w * .35, a + t * .21); } g.fillStyle = c; g.fillRect(x - t * .025, y - t * .1, t * .05, t * .1); };
  const ART = [
    // 一月 雪山晨光
    (g, H) => {
      sky(g, H, '#7f9cc4', '#c3bdd3', '#f3d3c2', '#fbe8d3'); glow(g, 70, 25, 34, '255 236 208', .9); dot(g, 70, 25, 5.4, '#fff6e6');
      const peak = (x, y, w, a, b) => { const base = H * .86; poly(g, a, x, y, x + w, base, x - w, base); poly(g, b, x, y, x + w * .2, y + w * .42, x + w * .1, y + w * .52, x + w * .34, y + w * .8, x + w, base, x + w * .1, base, x - w * .08, y + w * .66, x + w * .04, y + w * .36); };
      peak(18, 17, 30, '#9fb2d3', '#e9d2d6'); peak(88, 21, 26, '#a5b5d3', '#efd9d6'); peak(48, 9, 36, '#8ca2c9', '#f8e0d6'); mist(g, H * .72, 12, '250 235 226', .75);
      hill(g, H, H * .8, 3, 1, '#7c92b9'); mist(g, H * .84, 5, '240 232 232', .5); for (let i = 0; i < 26; i++) pine(g, i * 4.1 - 1 + h(i) * 3, H * .93 + h(i + 9) * 3, 6 + h(i + 3) * 6, i % 3 ? '#4b628c' : '#3d5480', 'rgb(236 240 250/.75)'); hill(g, H, H * .97, 1.6, 3, '#eef1f8');
    },
    // 二月 月下梅枝
    (g, H) => {
      sky(g, H, '#e6d8cc', '#ddc8bb'); glow(g, 66, 26, 38, '255 249 236', .7); dot(g, 66, 26, 18, '#f8f1e3');
      const B = '#51382f'; line(g, B, 2.6, -2, H * .98, 14, H * .72, 27, H * .7, 40, H * .67, 50, H * .47); line(g, B, 1.6, 50, H * .47, 57, H * .36, 71, H * .37, 81, H * .37, 88, H * .22); line(g, B, 1.1, 27, H * .7, 31, H * .42, 41, H * .24); line(g, B, .9, 50, H * .47, 52, H * .25, 60, H * .12); line(g, B, .8, 71, H * .37, 79, H * .52, 90, H * .55); line(g, B, .7, 36, H * .4, 27, H * .33, 22, H * .2);
      const bloom = (x, y, r, t, i) => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; const f = g.createRadialGradient(x, y, 0, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * 1.1); f.addColorStop(0, t[1]); f.addColorStop(1, t[0]); dot(g, x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74, r * .62, f); } for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; line(g, '#8d3346', .14, x, y, x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5); dot(g, x + Math.cos(a) * r * .52, y + Math.sin(a) * r * .52, .2, '#f3cf74'); } };
      const P = [['#e7a0a6', '#c65b70'], ['#f3c6c5', '#d5808d'], ['#fbe9e4', '#e9b3b3']]; [[41, .24, 2.9], [36, .41, 3.2], [22, .2, 2.5], [49, .47, 3.6], [60, .12, 2.7], [55, .33, 2.4], [70, .37, 3.5], [88, .22, 3], [82, .33, 2.3], [89, .55, 2.8], [30, .63, 2.7], [16, .77, 2.4]].forEach(([x, y, r], i) => bloom(x, H * y, r, P[i % 3], i)); for (const [x, y] of [[45, .56], [63, .39], [53, .22], [26, .31], [33, .52], [80, .45], [94, .15], [9, .85]]) dot(g, x, H * y, .95, '#cf6d7d'); for (let i = 0; i < 9; i++) { g.save(); g.translate(20 + h(i) * 76, H * (.6 + h(i + 5) * .36)); g.rotate(h(i + 2) * 6); g.fillStyle = 'rgb(214 128 141/.75)'; g.beginPath(); g.ellipse(0, 0, .9, .55, 0, 0, 7); g.fill(); g.restore(); }
    },
    // 三月 水田
    (g, H) => {
      sky(g, H * .5, '#cfe2e4', '#f7efd8'); glow(g, 24, H * .2, 26, '255 246 214', .9); hill(g, H, H * .3, 4, 2.4, '#a9c4bd', .06); hill(g, H, H * .37, 3.4, .4, '#86ab98', .08); mist(g, H * .38, 5, '246 243 224', .7);
      const y = (i, x) => H * (.4 + i * i * .0092 + i * .034) + Math.sin(x * .055 + i * .75) * (1.1 + i * .32) + Math.sin(x * .021 + i) * (1 + i * .5);
      for (let i = 0; i < 9; i++) { const G = ['#8fb069', '#7ba35a', '#6a954d', '#5b8744'][i % 4]; g.beginPath(); g.moveTo(-1, H + 1); for (let x = -1; x <= 101; x++) g.lineTo(x, y(i, x)); g.lineTo(101, H + 1); g.fillStyle = G; g.fill(); const t = .7 + i * .16; g.beginPath(); g.moveTo(-1, H + 1); for (let x = -1; x <= 101; x++) g.lineTo(x, y(i, x) + t); g.lineTo(101, H + 1); const f = g.createLinearGradient(0, 0, 100, 0); f.addColorStop(0, '#f3efdb'); f.addColorStop(.4, '#d5e4df'); f.addColorStop(1, '#a9cbcb'); g.fillStyle = f; g.fill(); g.fillStyle = 'rgb(78 128 62/.8)'; for (let r = 0; r < 2 + (i > 4); r++) for (let x = (i * 1.3) % 2; x < 100; x += 1.5 + i * .16) { const b = y(i, x) + t + (r + 1) * (y(i + 1, x) - y(i, x) - t) / (3 + (i > 4)); g.fillRect(x, b - .22 - i * .06, .16 + i * .02, .3 + i * .08); } }
      const E = (x, b, s) => { g.save(); g.translate(x, b); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 1.9, 1, -.35, 0, 7); g.fill(); line(g, '#fff', .5, 1.4, -.5, 2.9, -1.4, 2, -2.6, 1.7, -3.6, 2.7, -3.7); line(g, '#d9a03f', .22, 2.7, -3.7, 3.4, -3.6, 4, -3.4); line(g, '#4c4a42', .16, 0, .9, 0, 2, .1, 3.1); line(g, '#4c4a42', .16, .6, .8, .7, 2, .7, 3); g.restore(); }; E(69, H * .7, 1.25); E(78, H * .64, .85);
    },
    // 四月 雨中撐傘
    (g, H) => {
      sky(g, H, '#a9bcc3', '#cfd8d3', '#e3e4d6'); hill(g, H, H * .42, 5, 1, '#a8bcb6', .05); mist(g, H * .47, 7, '224 230 222', .75); hill(g, H, H * .56, 5, 3.6, '#87a596', .055); mist(g, H * .6, 6, '222 230 218', .6); hill(g, H, H * .7, 6, .2, '#6b9179', .045);
      g.fillStyle = '#dfd6bd'; g.beginPath(); g.moveTo(30, H + 1); g.bezierCurveTo(40, H * .86, 70, H * .86, 60, H * .74); g.bezierCurveTo(56, H * .69, 64, H * .66, 71, H * .645); g.bezierCurveTo(62, H * .68, 62, H * .7, 67, H * .74); g.bezierCurveTo(80, H * .86, 62, H * .9, 58, H + 1); g.fill();
      for (let i = 0; i < 70; i++) { const x = h(i) * 100, y = H * (.76 + h(i + 40) * .24); if (x > 32 && x < 74) continue; line(g, i % 3 ? '#557d64' : '#7fa686', .3, x, y, x + .3, y - 1.4, x + (h(i + 7) - .5) * 2.4, y - 2.4 - h(i) * 1.4); }
      const x = 56, b = H * .84; g.fillStyle = 'rgb(60 66 58/.2)'; g.beginPath(); g.ellipse(x + 1, b + .4, 5, .9, 0, 0, 7); g.fill(); line(g, '#2f3d4a', 1.1, x - .8, b, x - .7, b - 2, x - .5, b - 3.6); line(g, '#2f3d4a', 1.1, x + .9, b, x + .7, b - 2, x + .4, b - 3.6); poly(g, '#e4b04a', x - 2.1, b - 2.8, x - 1.2, b - 8.6, x + 1.4, b - 8.6, x + 2.2, b - 2.8); dot(g, x + .1, b - 9.8, 1.35, '#4a342b'); line(g, '#5b4637', .35, x + 1.4, b - 6, x + 1.4, b - 11, x + 1.4, b - 16);
      g.fillStyle = '#c2412f'; g.beginPath(); g.moveTo(x - 7.4, b - 11.4); g.quadraticCurveTo(x - 5.6, b - 17.6, x + 1.4, b - 18); g.quadraticCurveTo(x + 8.6, b - 17.6, x + 10.2, b - 11.4); g.quadraticCurveTo(x + 8.4, b - 12.8, x + 6.4, b - 11.4); g.quadraticCurveTo(x + 4, b - 12.9, x + 1.4, b - 11.4); g.quadraticCurveTo(x - 1.2, b - 12.9, x - 3.6, b - 11.4); g.quadraticCurveTo(x - 5.6, b - 12.8, x - 7.4, b - 11.4); g.fill(); g.fillStyle = 'rgb(255 214 190/.28)'; g.beginPath(); g.moveTo(x + 1.4, b - 18); g.quadraticCurveTo(x - 3.4, b - 16.4, x - 3.6, b - 11.4); g.quadraticCurveTo(x - 5.6, b - 12.8, x - 7.4, b - 11.4); g.quadraticCurveTo(x - 5.6, b - 17.6, x + 1.4, b - 18); g.fill();
      for (let i = 0; i < 120; i++) { const a = h(i * 3) * 108 - 2, c = h(i * 5 + 1) * H, l = 2 + h(i) * 3.6; line(g, `rgb(255 255 255/${.18 + h(i + 2) * .3})`, .14 + h(i + 4) * .1, a, c, a - l * .1, c + l * .5, a - l * .2, c + l); }
    },
    // 五月 螢火蟲
    (g, H) => {
      sky(g, H, '#0d2430', '#17413f', '#2c6153'); glow(g, 58, H * .5, 44, '150 206 166', .42);
      for (let L = 0; L < 3; L++) { const c = ['#235048', '#163a38', '#0b2327'][L]; for (let i = 0; i < 8 - L; i++) { const x = (i + .5 + (h(i + L * 9) - .5) * .8) * 100 / (8 - L), w = 1 + L * 1.1 + h(i * 2 + L) * .9; if (L === 2 && x > 36 && x < 74) continue; poly(g, c, x - w * .5, -1, x + w * .5, -1, x + w * .7, H * (.72 + L * .1), x + w * 1.7, H * (.8 + L * .1), x - w * 1.6, H * (.8 + L * .1), x - w * .75, H * (.72 + L * .1)); if (h(i + L) > .4) line(g, c, w * .3, x, H * (.2 + h(i) * .2), x + 3, H * .14, x + (h(i + 3) > .5 ? 8 : -8), H * .03); } if (L < 2) mist(g, H * (.68 + L * .1), 9, '126 186 158', .24); }
      hill(g, H, H * .84, 2, 2, '#0e2c2c', .09); g.fillStyle = 'rgb(150 206 178/.32)'; g.beginPath(); g.moveTo(47, H + 1); g.bezierCurveTo(50, H * .92, 62, H * .9, 56, H * .81); g.bezierCurveTo(68, H * .89, 60, H * .94, 66, H + 1); g.fill();
      for (let i = 0; i < 46; i++) { const x = h(i + 60) * 100, y = H * (.9 + h(i + 61) * .12), t = 4 + h(i + 62) * 7; if (x > 44 && x < 68) continue; line(g, i % 2 ? '#0a1f22' : '#13393a', .5, x, y, x + (h(i) - .5) * 2, y - t * .7, x + (h(i) - .5) * 9, y - t); }
      for (let i = 0; i < 44; i++) { const x = 6 + h(i + 21) * 90, y = H * (.26 + h(i + 77) * .62), r = .3 + h(i + 13) ** 3 * .75; glow(g, x, y, r * 7.5, '222 246 120', .62); dot(g, x, y, r, '#f6ffc4'); }
    },
    // 六月 從空中看海灘
    (g, H) => {
      sky(g, H, '#efddb9', '#e8cf9f'); for (let i = 0; i < 260; i++) dot(g, h(i) * 100, h(i + 300) * H, .16, i % 2 ? 'rgb(160 122 70/.35)' : 'rgb(255 250 232/.6)');
      const edge = (o, a, s) => { g.beginPath(); g.moveTo(101, -1); g.lineTo(101, H + 1); for (let y = H + 1; y >= -1; y -= 1) g.lineTo(o - y * .42 + Math.sin(y * .16 + s) * a + Math.sin(y * .37 + s * 2) * a * .4, y); g.closePath(); };
      for (const [o, a, s, c] of [[66, 2.6, 0, '#d9bd8b'], [69, 2.6, 0, '#fdfaf0'], [71.500, 2.4, .2, '#bfe4dc'], [77, 2.6, .9, '#8ed2cc'], [84, 3, 1.7, '#58b5b8'], [93, 3.4, 2.4, '#3398a6'], [104, 3.6, 3.1, '#1f7d92']]) { edge(o, a, s); g.fillStyle = c; g.fill(); }
      for (const [o, a, s, w] of [[79.500, 2.6, 1.1, .7], [89, 3, 2, .5]]) { g.strokeStyle = 'rgb(255 255 255/.72)'; g.lineWidth = w; g.setLineDash([9, 3, 4, 5]); g.beginPath(); for (let y = -1; y <= H + 1; y += 1) g.lineTo(o - y * .42 + Math.sin(y * .16 + s) * a + Math.sin(y * .37 + s * 2) * a * .4, y); g.stroke(); g.setLineDash([]); }
      const sun = (x, y, r, a, b) => { g.fillStyle = 'rgb(110 76 40/.26)'; g.beginPath(); g.ellipse(x + r * .5, y + r * .42, r, r * .94, 0, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, i / 12 * TAU, (i + 1.03) / 12 * TAU); g.fill(); } const f = g.createRadialGradient(x - r * .4, y - r * .4, 0, x, y, r); f.addColorStop(0, 'rgb(255 255 255/.3)'); f.addColorStop(1, 'rgb(120 60 20/.14)'); dot(g, x, y, r, f); dot(g, x, y, r * .09, '#7a5536'); };
      const mat = (x, y, a, c, d) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgb(110 76 40/.2)'; g.fillRect(-1.9, -4, 4.800, 9.200); g.fillStyle = c; g.fillRect(-2.4, -4.6, 4.800, 9.200); g.fillStyle = d; for (let i = 0; i < 3; i++) g.fillRect(-2.4, -3.4 + i * 3, 4.800, .8); g.restore(); }; mat(35, H * .52, .3, '#f7f1e2', '#3f8f9b'); sun(25, H * .36, 8.6, '#d9583f', '#fbf3e4'); mat(17, H * .83, -.5, '#e9b74f', '#fbf3e4'); sun(30, H * .86, 5.4, '#2f7f8c', '#f6ecd6'); dot(g, 44, H * .74, 1.2, '#f0c24c'); dot(g, 43.700, H * .73, .5, '#fff4d8');
    },
    // 七月 積雨雲與帆船
    (g, H) => {
      sky(g, H * .74, '#2f7fc2', '#7fbce2', '#d7eef2'); const y0 = H * .72, puff = (n, seed, x0, x1, top, c, k) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u, bell = Math.sin(u * Math.PI) ** 1.25, r = (2.2 + bell * 4.6) * (.62 + h(i + seed) * .72) * k, y = y0 - 1 - (y0 - top) * bell * (.72 + h(i * 3 + seed) * .3) + r; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); g.rect(x - r * .9, y, r * 1.8, y0 - y); } g.fill(); };
      g.save(); g.beginPath(); g.rect(-1, -1, 102, y0 + 1); g.clip(); puff(16, 3, 52, 108, H * .34, '#bcd8ea', .9); puff(15, 8, -10, 34, H * .46, '#c8e0ee', .8); puff(26, 21, 10, 80, H * .1, '#dbe8f2', 1); g.save(); g.translate(-2.600, 1.800); puff(26, 21, 12, 80, H * .1, '#f1f5f9', .93); g.translate(-2.400, 3.400); puff(24, 21, 16, 72, H * .16, '#fffefa', .86); g.restore(); puff(18, 40, 26, 92, H * .5, '#e6eff6', .8); puff(17, 52, 0, 60, H * .56, '#f7fafb', .74); mist(g, y0, 11, '218 238 243', .95); g.restore();
      const f = g.createLinearGradient(0, y0, 0, H); f.addColorStop(0, '#5aa9c6'); f.addColorStop(1, '#175f86'); g.fillStyle = f; g.fillRect(-1, y0, 102, H); for (let i = 0; i < 90; i++) { const k = h(i + 5), y = y0 + .5 + k * k * (H - y0); g.fillStyle = `rgb(255 255 255/${.16 + h(i) * .38})`; g.fillRect(h(i + 90) * 100, y, 1 + k * 4.6, .12 + k * .24); }
      const x = 70, b = y0 + 5.4; g.fillStyle = 'rgb(255 255 255/.35)'; g.beginPath(); g.ellipse(x, b + 1.2, 6, .6, 0, 0, 7); g.fill(); poly(g, '#fffdf6', x + .3, b - .8, x + .3, b - 14.500, x + 6.2, b - 1.400); poly(g, '#e9eef0', x - .4, b - .8, x - .4, b - 12, x - 4.6, b - 1.2); line(g, '#6a4a36', .3, x, b, x, b - 8, x, b - 15); poly(g, '#c4452f', x - 5.6, b - .4, x + 6.4, b - .4, x + 4.6, b + 1.5, x - 4, b + 1.5);
    },
    // 八月 銀河下的帳篷
    (g, H) => {
      sky(g, H, '#0a1130', '#1c2352', '#4b3f74', '#a0627c'); g.save(); g.translate(58, H * .38); g.rotate(-.62); for (let i = 0; i < 9; i++) glow(g, -52 + i * 13, Math.sin(i * 1.3) * 2, 15 + h(i) * 6, i % 2 ? '180 176 236' : '236 190 210', .24); for (let i = 0; i < 520; i++) { const a = (h(i) + h(i + 700) + h(i + 1400) - 1.5) * 13, r = .07 + h(i + 5) ** 6 * .32; dot(g, -66 + h(i + 33) * 132, a, r, `rgb(255 ${236 + h(i) * 19 | 0} ${220 + h(i + 1) * 35 | 0}/${.35 + h(i + 2) * .6})`); } g.restore();
      for (let i = 0; i < 90; i++) dot(g, h(i + 11) * 100, h(i + 190) * H * .72, .08 + h(i + 8) ** 5 * .4, `rgb(255 255 255/${.4 + h(i) * .6})`); line(g, 'rgb(255 255 255/.8)', .22, 20, H * .1, 24, H * .15, 29, H * .2);
      hill(g, H, H * .78, 5, 4.2, '#2a2350', .05); hill(g, H, H * .87, 3, 1.2, '#15132f', .06); for (let i = 0; i < 15; i++) pine(g, i < 9 ? i * 3.6 - 1 : 72 + (i - 9) * 5.4, H * (.93 + h(i) * .03), 8 + h(i + 5) * 9, '#0d0c22');
      const x = 51, b = H * .93; glow(g, x, b - 3, 19, '255 176 88', .5); const f = g.createLinearGradient(0, b - 9, 0, b); f.addColorStop(0, '#f08a3c'); f.addColorStop(1, '#ffd987'); poly(g, f, x - 1.5, b - 9, x + 6, b, x - 9.500, b); poly(g, '#a8482a', x - 1.5, b - 9, x + 9.400, b - .6, x + 6, b); line(g, '#fff0c4', .3, x - 1.5, b - 9, x - 2, b - 4, x - 2.600, b); hill(g, H, H * .96, 1, 2, '#0b0a1c', .08);
    },
    // 九月 芒草與月亮
    (g, H) => {
      sky(g, H, '#2e3d69', '#776f9a', '#d3a099', '#f0c79d'); glow(g, 66, H * .34, 36, '255 238 200', .75); dot(g, 66, H * .34, 9.400, '#fdf3d6'); for (const [x, y, r] of [[63, .29, 2.2], [69, .38, 2.8], [65, .42, 1.500]]) dot(g, x, H * y, r, 'rgb(226 196 146/.32)');
      hill(g, H, H * .74, 3.4, 5, '#8a6d86', .05); mist(g, H * .77, 6, '240 200 168', .5); hill(g, H, H * .86, 3, 2, '#54435f', .055);
      for (let i = 0; i < 46; i++) { const s = i / 46, x = h(i + 4) * 112 - 8, t = H * (.26 + h(i + 14) * .42), b = H + 1, l = 5 + h(i + 24) * 9, k = i > 26, c = k ? '#f3e2bd' : '#c9a98f'; line(g, k ? '#6b5148' : '#5b4658', k ? .34 : .26, x, b, x + 1, b - t * .7, x + l, b - t); for (let j = 0; j < 15; j++) { const u = j / 14, px = x + l - u * l * .62, py = b - t + u * t * .22; line(g, `${c}${k ? 'e0' : 'a8'}`, .22, px, py, px + 1.8, py - 1.1 + u, px + 3.6 * (1 - u * .4), py + .3 + u * 1.4); line(g, `${c}${k ? 'c0' : '88'}`, .2, px, py, px - .2, py - 1.4, px + 1.4 * (1 - u), py - 2 + u); } void s; }
      line(g, '#3a3350', .3, 24, H * .24, 26.500, H * .2, 28, H * .24, 29.500, H * .2, 32, H * .235); line(g, '#3a3350', .24, 34, H * .17, 35.700, H * .14, 37, H * .17, 38.300, H * .14, 40, H * .165);
    },
    // 十月 柿子
    (g, H) => {
      sky(g, H, '#e9dcc5', '#dcc6a2'); glow(g, 22, 8, 60, '255 250 234', .7); const B = '#5a4030'; line(g, B, 2, 102, 5, 78, 9, 60, 15, 42, 21, 20, 15); line(g, B, 1, 60, 15, 54, 23, 51, H * .47); line(g, B, .9, 78, 10.5, 77, 20, 75, H * .4); line(g, B, .8, 35, 18.6, 31, 25, 29, H * .5); line(g, B, .7, 20, 15, 12, 13, 4, 18);
      const leaf = (x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const f = g.createLinearGradient(0, -3, 0, 3); f.addColorStop(0, c[0]); f.addColorStop(1, c[1]); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(3, -4, 9, -4, 13, 0); g.bezierCurveTo(9, 4, 3, 4, 0, 0); g.fill(); line(g, 'rgb(255 236 196/.5)', .22, .5, 0, 6, -.4, 12, 0); g.restore(); };
      const R = ['#c9642f', '#a5432a'], Y = ['#dba443', '#bd7a2c'], G = ['#8d9455', '#6b7541']; leaf(20, 15, -2.6, .8, Y); leaf(46, 19, -.9, .85, R); leaf(66, 13, -1.1, .95, G); leaf(86, 8, .5, .9, R); leaf(9, 15, .9, .72, G); leaf(56, 17, .3, .66, Y);
      const fruit = (x, y, r) => { g.fillStyle = 'rgb(110 74 36/.13)'; g.beginPath(); g.ellipse(x + r * .5, y + r * .55, r * 1.02, r * .86, 0, 0, 7); g.fill(); const f = g.createRadialGradient(x - r * .38, y - r * .34, r * .08, x, y, r * 1.12); f.addColorStop(0, '#ffc67c'); f.addColorStop(.36, '#f0923f'); f.addColorStop(.82, '#d8641f'); f.addColorStop(1, '#b54a18'); g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r * 1.08, r * .92, 0, 0, 7); g.fill(); g.fillStyle = '#7b7a45'; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y - r * .8); g.rotate(i * 1.05 - 1.58); g.beginPath(); g.ellipse(0, r * .24, r * .19, r * .4, 0, 0, 7); g.fill(); g.restore(); } dot(g, x, y - r * .84, r * .13, B); g.fillStyle = 'rgb(255 244 220/.6)'; g.beginPath(); g.ellipse(x - r * .46, y - r * .3, r * .1, r * .2, .6, 0, 7); g.fill(); };
      fruit(75, H * .4 + 8.500, 9); fruit(29, H * .5 + 7.500, 8.200); fruit(51, H * .47 + 9, 9.800);
    },
    // 十一月 湖邊楓林
    (g, H) => {
      const y0 = H * .6, T = ['#b8402b', '#d2622f', '#e08d3a', '#e9b451', '#a7362c', '#c9762f'];
      const bank = () => { sky(g, y0 + 2, '#d9d6d3', '#f0dfc8', '#f8e9cf'); hill(g, y0, y0 * .56, 4, 1.8, '#b9b4b7', .055); mist(g, y0 * .64, 6, '246 230 208', .8); for (let i = 0; i < 26; i++) { const x = i * 4.2 - 2 + h(i) * 2.4, t = y0 * (.24 + h(i + 6) * .22), c = T[Math.floor(h(i + 31) * 6)], b = y0 + .4; line(g, '#54382c', .5, x, b, x, b - t * .4, x + .3, b - t * .8); for (let j = 0; j < 16; j++) { const a = h(i * 17 + j) * TAU, r = Math.sqrt(h(i * 13 + j + 3)) * t * .36; g.globalAlpha = .84; dot(g, x + Math.cos(a) * r * .86, b - t * .8 + Math.sin(a) * r, t * (.1 + h(i * 7 + j) * .09), c); } g.globalAlpha = .42; for (let j = 0; j < 6; j++) dot(g, x - t * .1 + (h(i + j * 5) - .5) * t * .4, b - t * .98 + h(i * 3 + j) * t * .3, t * .065, '#ffe0a0'); g.globalAlpha = 1; } hill(g, y0 + 1, y0 - .2, .5, 0, '#8b5a37', .2); };
      bank(); g.save(); g.beginPath(); g.rect(-1, y0 + .6, 102, H); g.clip(); g.translate(0, y0 * 2 + 1); g.scale(1, -1); bank(); g.restore(); const f = g.createLinearGradient(0, y0, 0, H); f.addColorStop(0, 'rgb(110 92 92/.2)'); f.addColorStop(1, 'rgb(64 66 84/.62)'); g.fillStyle = f; g.fillRect(-1, y0 + .6, 102, H); for (let i = 0; i < 60; i++) { const k = h(i + 3), y = y0 + 1.5 + k * (H - y0); g.fillStyle = `rgb(255 238 214/${.1 + h(i) * .22})`; g.fillRect(h(i + 50) * 104 - 4, y, 3 + k * 12, .14 + k * .16); }
      const x = 37, b = H * .82; g.fillStyle = 'rgb(30 24 30/.3)'; g.beginPath(); g.ellipse(x, b + 1.600, 8, .7, 0, 0, 7); g.fill(); g.fillStyle = '#3d2a26'; g.beginPath(); g.moveTo(x - 8.500, b - 1); g.quadraticCurveTo(x, b + .9, x + 8.500, b - 1); g.quadraticCurveTo(x + 6, b + 1.800, x, b + 1.900); g.quadraticCurveTo(x - 6, b + 1.800, x - 8.500, b - 1); g.fill(); line(g, '#c98f5a', .3, x - 7.800, b - .8, x, b + .8, x + 7.800, b - .8);
    },
    // 十二月 雪夜小屋
    (g, H) => {
      sky(g, H, '#16264d', '#3a5a90', '#a9bfda'); for (let i = 0; i < 40; i++) dot(g, h(i) * 100, h(i + 60) * H * .5, .1 + h(i + 3) * .16, 'rgb(255 255 255/.8)'); glow(g, 22, H * .22, 20, '232 240 255', .45); dot(g, 22, H * .22, 4.200, '#f4f7ff'); hill(g, H, H * .62, 7, 2.2, '#7f99c2', .05); mist(g, H * .66, 6, '190 208 232', .55);
      for (let i = 0; i < 17; i++) pine(g, i * 6.4 - 2 + h(i) * 3, H * (.76 + h(i + 4) * .03), 10 + h(i + 8) * 8, '#33507f', 'rgb(226 236 250/.55)'); hill(g, H, H * .78, 3, .8, '#dbe6f5', .05);
      const x = 60, b = H * .84; glow(g, x + 2, b - 4, 24, '255 196 108', .62); poly(g, '#5b3c30', x - 9, b, x - 9, b - 8, x + 10, b - 8, x + 10, b); poly(g, '#432b25', x + 10, b, x + 10, b - 8, x + 14, b - 9, x + 14, b - 1); g.fillStyle = 'rgb(255 255 255/.09)'; for (let i = 1; i < 5; i++) g.fillRect(x - 9, b - 8 + i * 1.6, 19, .16);
      poly(g, '#f3f7fd', x - 11.500, b - 7, x - 5.500, b - 15.500, x + 12, b - 15.500, x + 16, b - 8.600, x + 12.300, b - 6.800); poly(g, '#c9d8ec', x - 11.500, b - 7, x + 12.300, b - 6.800, x + 16, b - 8.600, x + 16, b - 7.700, x + 12.300, b - 5.800, x - 11.500, b - 6); g.fillStyle = '#6b4638'; g.fillRect(x + 5, b - 19, 3, 5); g.fillStyle = '#f3f7fd'; g.fillRect(x + 4.600, b - 19.600, 3.800, 1.100); for (let i = 0; i < 6; i++) dot(g, x + 7 + i * 1.700 + Math.sin(i) * .8, b - 21 - i * 2.300, 1 + i * .45, `rgb(236 240 250/${.42 - i * .06})`);
      for (const a of [-6.500, 4.500]) { g.fillStyle = '#ffd784'; g.fillRect(x + a, b - 5.500, 3.600, 3); g.fillStyle = '#7a4d32'; g.fillRect(x + a + 1.650, b - 5.500, .3, 3); g.fillRect(x + a, b - 4.150, 3.600, .3); } g.fillStyle = '#8c3a2c'; g.fillRect(x - 1.400, b - 5.600, 3.600, 5.600); dot(g, x + 1.500, b - 2.800, .25, '#ffd784');
      hill(g, H, H * .88, 2, 3.6, '#eef4fc', .06); const f = g.createLinearGradient(0, b, 0, H); f.addColorStop(0, 'rgb(255 206 130/.5)'); f.addColorStop(1, 'rgb(255 206 130/0)'); poly(g, f, x - 1.400, b + .6, x + 2.200, b + .6, x + 8, H, x - 10, H); pine(g, 12, H * .98, 25, '#1f3d56', '#f4f8ff'); pine(g, 26, H * .97, 15, '#28496a', '#eaf1fb'); pine(g, 92, H * .99, 21, '#1f3d56', '#f4f8ff');
      for (let i = 0; i < 110; i++) { const r = .14 + h(i + 6) ** 3 * .62; dot(g, h(i + 200) * 100, h(i + 330) * H, r, `rgb(255 255 255/${.5 + h(i) * .5})`); }
    }
  ];
  const INK = ['#3c5788', '#a8445a', '#4b7a3c', '#b23c2b', '#2c6153', '#1f7d92', '#2c74ad', '#4b3f86', '#7a5a86', '#c2571c', '#b0482a', '#2f4f86'], ZH = '一二三四五六七八九十', EN = 'January February March April May June July August September October November December'.split(' ');

  // ---------- 紙 ----------
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  let fibre = null; const grain = () => { if (fibre) return fibre; fibre = board(128, 128); const g = fibre.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const v = h(i) * 255; d.data.set([v, v, v, 26], i * 4); } g.putImageData(d, 0, 0); g.lineWidth = .7; for (let i = 0; i < 46; i++) { const x = h(i) * 128, y = h(i + 50) * 128, a = h(i + 90) * 6; g.strokeStyle = i % 2 ? 'rgb(120 96 66/.09)' : 'rgb(255 255 255/.22)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + .5) * 11, y + Math.sin(a + .5) * 11); g.stroke(); } return fibre; };
  const FONT = 'system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif', SERIF = 'Georgia,"Times New Roman","Noto Serif TC",serif', TALL = 'Cambria,"Times New Roman","Noto Serif TC",serif', SERIF2 = '"Noto Serif TC","Source Han Serif TC","Songti TC","Noto Serif CJK TC",PMingLiU,serif', ZH7 = '日一二三四五六';


  // ---------- 一款外觀 ----------
  // 款式檔寫 Curio.look('deskcal', 名稱, { size: [寬, 高], pad: [左, 右], head, foot, sheet, edge, paper, page, back, stand, wire, … })，頁面、底座、線圈都是 SVG 字串，座標以紙的左上角為原點
  // pad、head、foot 是底座與線圈超出紙的量；sheet: [左, 右, 圓角] 是紙疊的範圍；cell(列數) 回傳一天的 [寬, 高]；paper(月) 是紙的底色；back 從看的人那一面畫，不用自己上下顛倒；tabs(x, y) 回傳點到的是第幾個月，從 0 算起，沒點到是 -1
  // page 與 back 收到 k：y、m、date、daily、today、cells（四十二格，空的是 null）、rows、week、lunar，以及 num()、big()、fs()，用法見下面
  const esc = Curio.esc, HOME = {
    size: [540, 356], pad: [9, 9], head: 20, foot: 25, sheet: [0, 540, 3], cell: n => [48, (356 - 130) / Math.max(5, n)], edge: '#e6dcc6', line: 'rgb(84 66 44/.3)',
    stand: () => `<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#748575"/><stop offset=".8" stop-color="#637464"/><stop offset="1" stop-color="#4c5b4e"/></linearGradient><pattern id="b" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5H4" stroke="#fff" stroke-opacity=".07"/><path d="M.5 0V4" stroke="#1d2a20" stroke-opacity=".12"/></pattern></defs><rect x="-8" y="-5" width="556" height="385" rx="4" fill="url(#a)"/><rect x="-8" y="-5" width="556" height="385" rx="4" fill="url(#b)" stroke="#c59f6e" stroke-width="1.5"/><path d="M-7 364H547" stroke="#2c3a2f" stroke-opacity=".5"/><path d="M-7 365H547" stroke="#fff" stroke-opacity=".18"/>`,
    wire: () => coil(Array.from({ length: 12 }, (_, i) => 33 + i * 474 / 11), ['#6d5c3e', '#f6ead0', '#bda678', '#6d5c3e'])
  };
  // 雙線圈：每個孔兩條線；款式檔也用它
  const coil = (xs, [a, b, c, d], { y = -14, h = 30, w = 2.6, gap = 2.3 } = {}) => `<defs><linearGradient id="cw" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".22" stop-color="${b}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>${xs.map(x => `<ellipse cx="${x}" cy="${y + h - 1}" rx="${gap + 3}" ry="3.4" fill="#1a1510" opacity=".8"/>${[-gap, gap].map(o => `<rect x="${x + o - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#cw)"/>`).join('')}`).join('')}`;
  Curio.deskcal = { coil };

  // 掀到一半的樣子：ROOT 是線圈那一頭的進度，TIP 是紙尾的；光從前上方來（y 往上，z 朝著看的人）
  const LIGHT = [.64, .77], END = TAU - .05, REST = .012, ROOT = p => p ** 3.1, TIP = p => 1 - (1 - p) ** 3.1;

  Curio.ui('deskcal', {
    solid: true, props: { value: '', unit: 'month', start: 0, paper: '', lunar: false, festival: false },
    css: `:host{--w:560px;container-type:inline-size;color-scheme:var(--curio-scheme,dark)!important;-webkit-user-select:none;user-select:none}:host::before{display:none}.o{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;grid-template-areas:"p s n";align-items:center;gap:0 8px}.s{grid-area:s;position:relative}canvas{position:absolute;left:0;pointer-events:none}.p{position:absolute;z-index:1;border-radius:4px;cursor:grab;touch-action:pan-x}.p:active{cursor:grabbing}.p:focus-visible{outline-offset:6px}
.x{grid-area:p;border-radius:50%;border:1px solid var(--ln);background-color:light-dark(rgb(255 255 255/.7),rgb(255 255 255/.1));box-shadow:var(--lift)}.nx{grid-area:n}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container(max-width:500px){.o{grid-template-columns:1fr auto auto 1fr;grid-template-areas:"s s s s" ". p n .";gap:8px 12px}}`,
    html: `<div class="o"><button class="x pv" type="button" aria-label="上一頁">${Curio.icon('left')}</button><div class="s"><canvas aria-hidden="true"></canvas><div class="p" tabindex="0" role="group" aria-roledescription="桌曆"></div><p class="sr" role="status"></p></div><button class="x nx" type="button" aria-label="下一頁">${Curio.icon('right')}</button></div>`,
    mount() {
      const s = this.$('.s'), cv = this.$('canvas'), x = cv.getContext('2d'), grip = this.$('.p'), say = this.$('.sr'), K = this.skin || HOME, [W0, L0] = K.size, own = !K.page; let W = 0, L = 0, u = 1, D = 1, cx = 0, oy = 0, dpr = 1, paper = {}, turn = 0;
      const T = Curio.dates, today = () => T.day(), parse = v => { const [y, m = 1, d = 1] = String(v).split('-').map(Number); return y && T.real(y, m, d) || today(); }, daily = () => this.p('unit') === 'day';
      const no = d => daily() ? Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) : d.getFullYear() * 12 + d.getMonth(), on = i => { if (!daily()) return T.at(Math.floor(i / 12), i - Math.floor(i / 12) * 12, 1); const t = new Date(i * 864e5); return T.at(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); };
      // 使用者給的圖：讀到之後重印；讀不到就用內建的
      const pics = {}; for (const [k, v] of Object.entries(own && this.items || {})) { const [src, alt = ''] = [v].flat(), url = Curio.link(src); if (!url || !(k >= 1 && k <= 12)) continue; const img = new Image(); pics[k] = { img, alt: String(alt), ok: false }; img.onload = () => { if (!this.isConnected || this.$('canvas') !== cv) return; pics[k].ok = true; cache.clear(); settle(); this.anim?.wake(); }; img.src = url; }
      const fest = () => Curio.festival, holiday = d => this.p('festival') && fest()?.of(d) || '', moon = d => this.p('lunar') && fest()?.lunar(d) || null;
      // 頁碼：一頁一個月是「年 × 12 + 月」，一頁一天是從 1970 年起的第幾天。top 是全部翻完之後最上面那一頁；flying 是正在翻的紙，p 從 0（還在前面）到 1（翻到後面）
      let top = no(parse(this.p('value'))), flying = new Map(), grab = null, peek = 0, want = 0, curl = 1, under = null, cache = new Map(), old = new Map();

      // ---------- 印好一張紙 ----------
      const svg = (body, [a, b, w, h], q, then) => { const img = new Image(), mine = turn; img.onload = () => { if (mine === turn && this.isConnected && this.$('canvas') === cv) { then(img); this.anim?.wake(); } }; img.onerror = () => { if (mine === turn) { then(null); this.anim?.wake(); } }; img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a} ${b} ${w} ${h}" width="${Math.ceil(w * u * q)}" height="${Math.ceil(h * u * q)}" font-family="${FONT.replaceAll('"', "'")}">${body}</svg>`)}`; };
      // 這一頁的內容，款式檔照它排。字級用 fs(n)：縮小顯示時至少 12px
      const facts = i => {
        const date = on(i), y = date.getFullYear(), m = date.getMonth(), now = today(), s0 = clamp(this.p('start'), 0, 6), first = (T.at(y, m, 1).getDay() - s0 + 7) % 7, days = T.at(y, m + 1, 0).getDate(), fs = n => Math.max(n, 12 / u), rows = Math.ceil((first + days) / 7), [cw, ch] = K.cell(rows), lunar = !!(this.p('lunar') && fest()) && !daily() && cw * u >= 30 && ch * u >= 23.5;
        const cells = Array.from({ length: 42 }, (_, n) => { const d = n - first + 1; if (d < 1 || d > days) return null; const t = T.at(y, m, d), h = holiday(t); return { d, c: n % 7, r: Math.floor(n / 7), date: t, today: +t === +now, red: !t.getDay() || !!h, sat: t.getDay() === 6, hol: h, tag: lunar ? h || moon(t)?.text || '' : '' }; });
        const k = { y, m, d: date.getDate(), date, daily: daily(), today: no(now) === i, cells, rows, week: Array.from({ length: 7 }, (_, n) => ({ t: ZH7[(n + s0) % 7], red: (n + s0) % 7 === 0, sat: (n + s0) % 7 === 6 })), lunar, fs, month: `${m > 9 ? `十${ZH[m - 10] || ''}` : ZH[m]}月`, esc };
        // 一天的數字：cx、cy 是正中央，h 是格高；農曆寫在數字下面，只有節日時點一個點
        k.num = (cx, cy, c, { size, h, ink, red = ink, soft = ink, weight = 500, font = '', attr = '' }) => { const f = c.red ? red : ink, n = k.lunar ? Math.min(size, h * .5) : size; return `<text x="${cx}" y="${cy + n * .35 - (k.lunar ? h * .22 : 0)}" font-size="${fs(n)}" font-weight="${weight}" text-anchor="middle" fill="${f}"${font && ` font-family="${font}"`} ${attr}>${c.d}</text>${c.tag ? `<text x="${cx}" y="${cy + h * .44}" font-size="${fs(12)}" text-anchor="middle" fill="${c.hol ? f : soft}">${esc(c.tag.slice(0, 4))}</text>` : c.hol ? `<circle cx="${cx}" cy="${cy + n * .35 + 6}" r="2.4" fill="${f}"/>` : ''}`; };
        // 一頁一天：大大的日期、星期、節日與農曆，排在給的範圍裡
        k.big = (bx, by, bw, bh, { ink, red = ink, soft = ink, font = '', on: back = ink, off = '#fff' }) => { const w = date.getDay(), h = holiday(date), f = !w || h ? red : ink, tail = [h, moon(date)?.full].filter(Boolean).join('・'), mid = bx + bw / 2, z = bh * .62; return `<text x="${mid}" y="${by + z * .9}" font-size="${z}" font-weight="600" text-anchor="middle" fill="${f}"${font && ` font-family="${font}"`}>${k.d}</text><text x="${mid}" y="${by + bh * .76}" font-size="${fs(bh * .1)}" font-weight="600" text-anchor="middle" fill="${f}">星期${ZH7[w]}</text>${tail ? `<text x="${mid}" y="${by + bh * .91}" font-size="${fs(bh * .075)}" text-anchor="middle" fill="${h ? red : soft}">${esc(tail)}</text>` : ''}${k.today ? `<rect x="${mid + bh * .42}" y="${by + bh * .1}" width="${fs(18) * 2.9}" height="${fs(18) * 1.6}" rx="${fs(18) * .8}" fill="${back}"/><text x="${mid + bh * .42 + fs(18) * 1.45}" y="${by + bh * .1 + fs(18) * 1.13}" font-size="${fs(18)}" font-weight="600" text-anchor="middle" fill="${off}">今天</text>` : ''}`; };
        return k;
      };
      const print = i => {
        const key = `${i}|${+today()}`; let c = cache.get(key); if (c) { cache.delete(key); cache.set(key, c); if (c.ok) old.delete(key); return old.get(key) || c; }
        const q = Math.min(3, dpr * 1.25), front = board(W * q, L * q), back = board(W * q, L * q), g = front.getContext('2d'), at = on(i), M = at.getMonth(), coat = (g, a) => { g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, W, L); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
        c = { front, back, q, c: own ? paper.c : K.paper(M), ok: own, i, t: +today() }; cache.set(key, c); while (cache.size > 7) cache.delete(cache.keys().next().value);
        if (!own) {
          // SVG 要等瀏覽器畫好，先鋪底色；前後兩頁會提早印，平常看不到這一步
          const k = facts(i); for (const b of [front, back]) { const g = b.getContext('2d'); g.fillStyle = c.c; g.fillRect(0, 0, b.width, b.height); }
          svg(K.page(k), [0, 0, W0, L0], q, img => { c.ok = true; if (!img) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, front.width, front.height); g.drawImage(img, 0, 0, front.width, front.height); coat(g, K.grain ?? .3); });
          svg(K.back(k), [0, 0, W0, L0], q, img => { if (!img) return; const b = back.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, back.width, back.height); b.translate(0, back.height); b.scale(1, -1); b.drawImage(img, 0, 0, back.width, back.height); coat(b, K.grain ?? .3); }); return old.get(key) || c;
        }
        const k = facts(i), dim = paper.dark, ink = dim ? '#f4efe4' : INK[M], word = dim ? '#f1ebdf' : '#2d2a26', soft = dim ? '#c9c1b2' : '#6f675b', red = dim ? '#ffb09e' : '#a23f2c';
        const sheet = g => { g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.roundRect(0, 0, W, L, [2, 2, 3, 3]); g.clip(); g.fillStyle = paper.c; g.fillRect(0, 0, W, L); const f = g.createLinearGradient(0, 0, W, L); f.addColorStop(0, 'rgb(255 255 255/.14)'); f.addColorStop(1, 'rgb(90 66 36/.06)'); g.fillStyle = f; g.fillRect(0, 0, W, L); g.globalAlpha = .42; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, W, L); g.globalAlpha = 1; }; sheet(g);
        // 以下用款式的座標：左邊是圖，右邊是月份與日期
        const text = (t, a, b, size, c, w = 400, f = FONT, al = 'left') => { g.font = `${w} ${k.fs(size)}px ${f}`; g.fillStyle = c; g.textAlign = al; g.fillText(t, a, b); return g.measureText(t).width; }, pic = pics[M + 1], px = 22, py = 30, pw = k.lunar ? 150 : 204, ph = L0 - 52, rx = px + pw + 20, rw = W0 - rx - 22;
        g.save(); g.scale(u, u); g.beginPath(); g.roundRect(px, py, pw, ph, 3); g.clip(); g.save(); if (pic?.ok) { const { img } = pic, k = Math.max(pw / img.naturalWidth, ph / img.naturalHeight), a = img.naturalWidth * k, b = img.naturalHeight * k; g.drawImage(img, px + (pw - a) / 2, py + (ph - b) / 2, a, b); } else { const f = ph / 84; g.translate(px + (pw - 100 * f) / 2, py); g.scale(f, f); ART[M](g, 84); } g.restore(); g.globalAlpha = pic?.ok ? .25 : .5; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(px, py, pw, ph); g.globalAlpha = 1; g.restore();
        g.save(); g.scale(u, u); g.strokeStyle = 'rgb(40 30 20/.14)'; g.lineWidth = .8; g.beginPath(); g.roundRect(px, py, pw, ph, 3); g.stroke(); g.textBaseline = 'alphabetic';
        const w = text(k.month, rx + 2, 62, 31, word, 700, SERIF2); if (u > .62) text(EN[M], rx + w + 12, 62, 16, soft, 400, SERIF); text(String(k.y), W0 - 24, 62, 19, soft, 400, SERIF, 'right'); g.strokeStyle = dim ? 'rgb(255 246 230/.24)' : 'rgb(60 48 34/.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(rx, 74); g.lineTo(rx + rw, 74); g.stroke();
        if (k.daily) {
          const mid = rx + rw / 2, h = holiday(at), rest = !at.getDay() || h, tail = [h, moon(at)?.full].filter(Boolean).join('・'); text(String(k.d), mid, 236, 170, rest ? red : ink, 400, TALL, 'center'); text(`星期${ZH7[at.getDay()]}`, mid, 278, 24, rest ? red : word, 600, FONT, 'center'); if (tail) text(tail, mid, 308, 18, h ? red : soft, 500, FONT, 'center'); if (k.today) { g.fillStyle = ink; g.beginPath(); g.roundRect(rx + rw - 62, 90, 58, 30, 15); g.fill(); text('今天', rx + rw - 33, 111, 17, dim ? '#24211d' : '#fff', 600, FONT, 'center'); }
        } else {
          const gw = rw / 7, gy = 110, gh = (L0 - 20 - gy) / Math.max(5, k.rows); k.week.forEach((w, n) => text(w.t, rx + gw * (n + .5), 98, 15, w.red ? red : soft, 600, FONT, 'center')); g.textBaseline = 'middle';
          for (const c of k.cells) { if (!c) continue; const a = rx + gw * (c.c + .5), b = gy + gh * (c.r + .5), n = k.lunar ? Math.min(20, gh * .5) : 22; if (c.today) { g.fillStyle = ink; g.beginPath(); if (k.lunar) g.roundRect(a - gw * .46, b - gh * .47, gw * .92, gh * .94, 8); else g.arc(a, b, Math.min(gh * .5, gw * .46), 0, 7); g.fill(); } const f = c.today ? dim ? '#24211d' : '#fff' : c.red ? red : word; text(String(c.d), a, b + (c.tag ? -gh * .18 : 1.4), n, f, c.today ? 700 : 500, FONT, 'center'); if (c.tag) text(c.tag.slice(0, 3), a, b + gh * .27, 12, c.today ? f : c.hol ? red : soft, 400, FONT, 'center'); else if (c.hol) dot(g, a, b + 14, 2.2, f); }
        }
        // 紙背是空白的，透出一點點正面的顏色
        g.restore(); const bg = back.getContext('2d'); sheet(bg); bg.globalAlpha = .05; bg.drawImage(front, 0, 0, W, L); bg.globalAlpha = 1; return c;
      };

      // ---------- 立體：側面看是一條曲線，每一小段投影成一條橫帶；平放時正對著看，字不會變形 ----------
      const cast = (y, z) => { const k = D / (D - z); return [oy - y * k, k]; };
      const curve = p => { const n = clamp(Math.round(L / 2.4), 64, 150), d = L / n, a = ROOT(p) * END, b = TIP(p) * END, out = []; let y = 0, z = 0, [sy, k] = cast(0, 0); for (let i = 0; i < n; i++) { const t = a + (b - a) * ((i + .5) / n) ** 1.15; y -= Math.cos(t) * d; z += Math.sin(t) * d; const [ny, nk] = cast(y, z); out.push({ s: i * d, d, y, z, t, a: sy, b: ny, k: Math.min(k, nk), k0: k, k1: nk }); sy = ny; k = nk; } return out; };
      // 條帶的上下緣對齊實際的像素：重疊會多一道暗紋，留縫會透出背景
      const snap = v => Math.round(v * dpr) / dpr, [e0, e1] = K.sheet, strip = (page, o, last) => {
        const face = o.b >= o.a, y = snap(Math.min(o.a, o.b)), hh = snap(Math.max(o.a, o.b)) - y, w = W * o.k, l = cx - w / 2, left = l + e0 * u * o.k, wide = (e1 - e0) * u * o.k; if (hh > 0) {
          x.drawImage(face ? page.front : page.back, 0, o.s / L * page.front.height, page.front.width, Math.max(1, o.d / L * page.front.height), l, y, w, hh);
          const lit = (Math.sin(o.t) * LIGHT[0] + Math.cos(o.t) * LIGHT[1]) * (face ? 1 : -1), dark = o.t < .1 ? 0 : clamp((.93 - lit) * .4, 0, .52); if (dark > .004) { x.fillStyle = `rgb(40 30 26/${dark.toFixed(3)})`; x.fillRect(left, y, wide, hh); }
          // 兩側補一條平滑的斜邊，蓋掉一格一格的鋸齒
          if (o.t > .1) { x.lineWidth = 1; x.lineCap = 'round'; for (const c of [page.c, `rgb(40 30 26/${(dark * .8 + .1).toFixed(3)})`]) { x.strokeStyle = c; x.beginPath(); for (const e of [e0, e1]) { const d = e * u - W / 2; x.moveTo(cx + d * o.k0, o.a); x.lineTo(cx + d * o.k1, o.b); } x.stroke(); } }
        }
        // 紙的厚度：邊緣一道亮線，下面壓一道暗線
        if (last && o.t > .1) { x.fillStyle = 'rgb(255 253 247/.7)'; x.fillRect(left + 1, o.b - .6, wide - 2, 1.2); x.fillStyle = 'rgb(40 30 26/.34)'; x.fillRect(left + 1, face ? o.b + .6 : o.b - 1.3, wide - 2, .7); }
      };
      // 底座、還沒翻的紙疊（越接近年底越薄）與翻過去的紙（在線圈後面露出一點）
      let stand = null, wire = null; const art = ({ img, box: [a, b, w, h] }) => img && x.drawImage(img, cx - W / 2 + a * u, oy + b * u, w * u, h * u), pile = (n, dy, back) => { for (let j = n; j > 0; j--) { const [a, b, r] = K.sheet, i = back ? 1 + j * .4 : j * .35; x.beginPath(); x.roundRect(cx - W / 2 + a * u + i, oy + dy * j, (b - a) * u - i * 2, L, r * u); x.fillStyle = K.edge; x.fill(); x.strokeStyle = K.line; x.lineWidth = .6; x.stroke(); } };
      const base = i => { const d = on(i), past = daily() ? (d.getDate() - 1) / 3 : d.getMonth(); pile(Math.round(past * .7), -.9, true); art(stand); pile(1 + Math.round((11 - past) * .45), 1.15, false); };
      // 掀起來的紙落在底下那一頁的影子：找出光被擋住的最遠處，離得越高越淡越糊
      const shade = strips => { let far = 0, high = 0; for (const o of strips) { const f = -o.y + o.z * .36; if (o.z > 0 && f > far) { far = f; high = o.z; } } if (far < 2) return; const soft = 5 + high * .55, a = clamp(.44 - high / L * .5, .06, .44); x.save(); x.beginPath(); x.roundRect(cx - W / 2 + e0 * u, oy, (e1 - e0) * u, L, K.sheet[2] * u); x.clip(); const f = x.createLinearGradient(0, oy + clamp(far - soft, 0, L), 0, oy + clamp(far + soft, 0, L) + .01); f.addColorStop(0, `rgb(40 28 24/${a})`); f.addColorStop(.5, `rgb(40 28 24/${a * .42})`); f.addColorStop(1, 'rgb(40 28 24/0)'); x.fillStyle = f; x.fillRect(0, oy, cx * 2, L); x.restore(); };
      // 右下角翹起來的紙角：看得到下一頁，也提示可以翻
      const corner = i => { if (curl < .02) return; const z = 30 * u * curl, r = cx - W / 2 + e1 * u, b = oy + L, next = print(i + 1); x.save(); x.beginPath(); x.moveTo(r - z, b + .5); x.lineTo(r + .5, b - z); x.lineTo(r + .5, b + .5); x.clip(); x.drawImage(next.front, 0, 0, next.front.width, next.front.height, cx - W / 2, oy, W, L); x.fillStyle = 'rgb(30 20 16/.16)'; x.fillRect(r - z, b - z, z + 1, z + 1); x.restore(); const f = x.createLinearGradient(r - z * .95, b - z * .95, r - z * .42, b - z * .42), [p, q] = K.curl?.(on(i).getMonth()) || ['#fffaf0', '#cdbfa4']; f.addColorStop(0, q); f.addColorStop(.45, p); f.addColorStop(1, q); x.fillStyle = f; x.shadowColor = 'rgb(30 20 16/.35)'; x.shadowBlur = 4 * dpr; x.shadowOffsetX = x.shadowOffsetY = -1 * dpr; x.beginPath(); x.moveTo(r - z, b); x.quadraticCurveTo(r - z * .78, b - z * .5, r - z * .86, b - z * .86); x.quadraticCurveTo(r - z * .5, b - z * .78, r, b - z); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetX = x.shadowOffsetY = 0; };

      // 最底下看得到的是哪一頁；要用到的都畫好了才動，還沒好就留著原本的畫面，不會閃白紙或一塊一塊跳出來
      const below = () => { let i = top; while (flying.has(i)) i++; return under && flying.has(under.n) ? under.show : i; }, ready = () => !!(W && stand && wire && [below(), ...flying.keys()].every(i => print(i).ok));
      const draw = () => {
        if (!ready()) return; const i = below(), page = print(i); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
        const S = [...flying].filter(([n]) => n < i || under?.n === n).sort((a, b) => a[0] - b[0]).map(([n, f]) => ({ n, page: print(n), o: curve(clamp(f.p, 0, 1)) })), all = S.flatMap((q, r) => q.o.map((o, j) => ({ o, page: q.page, last: j === q.o.length - 1, far: o.z - (o.z > 0 ? r : -r) * .9 }))).sort((a, b) => a.far - b.far), put = L => L.forEach(e => strip(e.page, e.o, e.last)), behind = e => e.o.z < 0;
        put(all.filter(behind)); base(i); const flat = curve(peek); if (peek > REST) { const next = print(i + 1); curve(0).forEach((o, j, A) => strip(next, o, j === A.length - 1)); shade(flat); } flat.forEach((o, j) => strip(page, o, j === flat.length - 1)); if (peek <= REST) corner(i);
        for (const q of S) shade(q.o); const near = all.filter(e => !behind(e)); put(near.filter(e => e.o.s < L * .05)); art(wire); put(near.filter(e => e.o.s >= L * .05));
      };

      // ---------- 動 ----------
      const settle = () => {
        const d = on(top), now = today(), [y, m] = [d.getFullYear(), d.getMonth() + 1], h = daily() ? [holiday(d), moon(d) && `農曆${moon(d).full}`] : this.p('festival') && fest() ? fest().year(y).filter(f => f.date.getMonth() === m - 1).map(f => `${f.date.getDate()} 日${f.name}`) : [], month = !daily() && moon(d) ? `農曆${moon(d).full}到${moon(T.at(y, m, 0)).full}` : '', alt = pics[m]?.ok && pics[m].alt;
        const label = [daily() ? T.long(d) : `${y} 年 ${m} 月`, no(now) === top ? daily() ? '今天' : `今天是 ${T.long(now).split('年 ')[1]}` : '', month, ...h, alt ? `圖：${alt}` : ''].filter(Boolean).join('，'); grip.setAttribute('aria-label', `${label}。左右鍵換頁，Home 回到今天`); return label;
      };
      const tell = () => { say.textContent = settle(); const d = on(top), date = T.iso(d); this.was = date; this.setAttribute('value', date); this.emit('change', { date, year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }); };
      this.anim = Curio.loop(this, (_, dt) => {
        if (!ready()) return false; let live = false; const n = Math.max(1, Math.ceil(dt / .004)), d = dt / n;
        for (const [i, f] of flying) { if (f.held) continue; if (Curio.calm.matches) { flying.delete(i); continue; } for (let k = 0; k < n; k++) { f.v += (f.k * (f.goal - f.p) - 2 * Math.sqrt(f.k) * f.v) * d; f.p += f.v * d; } if (f.goal ? f.p > .985 : f.p < REST) flying.delete(i); else live = true; }
        if (under && !flying.has(under.n)) under = null;
        const g = grab || Curio.calm.matches ? 0 : want, was = peek; peek += (g - peek) * (1 - Math.exp(-dt * 11)); if (Math.abs(g - peek) < .0008) peek = g; if (peek !== was || peek !== g) live = true;
        const c = peek > REST / 2 || flying.size ? 0 : 1, had = curl; curl = Curio.calm.matches ? c : curl + (c - curl) * (1 - Math.exp(-dt * 16)); if (Math.abs(c - curl) < .01) curl = c; if (curl !== had) live = true; draw(); return live;
      });
      // 連翻時舊的那幾張繼續落下，不等它；同時最多四張在空中，再多就讓最早那張直接到位
      const send = (i, goal, v = 0) => { const f = flying.get(i) || { p: goal ? Math.max(REST, peek) : 1, v: 0 }; f.goal = goal; f.held = false; f.k = 62; f.v = v || f.v; flying.delete(i); flying.set(i, f); while (flying.size > 4) flying.delete(flying.keys().next().value); peek = 0; this.anim.wake(); }, near = () => this.later(() => { for (const n of [1, -1, 2]) print(top + n); }, 60);
      // 拖到一半改用按鈕或按鍵：手上那張先放下，放手時不再算一次
      const drop = d => { const g = grab; if (!g?.dir || g.done) return; g.done = true; if (g.dir !== d && flying.get(g.i)?.held) send(g.i, g.dir > 0 ? 0 : 1); };
      const go = d => { drop(d); under = null; if (d > 0) send(top++, 1, 1.1); else send(--top, 0, -1.1); tell(); near(); }; this.go = go;
      // 一次跳好幾頁：只翻一張，底下直接是要去的那一頁
      const hop = n => { if (n === top) return drop(0); if (Math.abs(n - top) === 1) return go(n - top); drop(0); flying.clear(); const from = top; top = n; if (n > from) { print(n); send(from, 1, 1.1); } else { under = { n, show: from }; send(n, 0, -1.1); } tell(); near(); };

      // 手指的高度換算成翻了多少：紙的下緣跟著手指；越過最高點之後改用移動的距離
      let rise = [], peakAt = 0; const chart = () => { rise = []; peakAt = 0; let best = 1e9; for (let k = 0; k <= 100; k++) { const y = curve(k / 100).at(-1).b; rise.push(y); if (y < best) { best = y; peakAt = k; } } };
      const at = y => { const e = rise[peakAt]; if (y <= e) return Math.min(.97, peakAt / 100 + (e - y) / L * .5); for (let k = 0; k < peakAt; k++) if (rise[k + 1] <= y) return Math.max(REST, (k + clamp((rise[k] - y) / (rise[k] - rise[k + 1] || 1))) / 100); return REST; };
      // 拖到一半時用按鈕或方向鍵翻走了，held 會變成 false，放手就不再算一次
      const speed = Curio.fling();
      Curio.drag(grip, {
        start: e => { grab = { y: e.clientY, i: null, dir: 0 }; speed.start(e.clientY); },
        move: (e, dx, dy) => {
          if (grab.done) return; speed.add(e.clientY); if (!grab.dir) { if (Math.abs(dy) < 5) return; under = null; grab.dir = dy < 0 ? 1 : -1; grab.i = grab.dir > 0 ? top : top - 1; const f = flying.get(grab.i); grab.p = f ? f.p : grab.dir > 0 ? Math.max(REST, peek) : 1; grab.lead = dy; flying.delete(grab.i); flying.set(grab.i, { p: grab.p, v: 0, goal: grab.dir > 0 ? 0 : 1, k: 62, held: true }); peek = 0; }
          const f = flying.get(grab.i); if (!f?.held) return; const box = s.getBoundingClientRect(), move = dy - grab.lead;
          if (grab.dir > 0) f.p = at(rise[Math.round(grab.p * 100)] + Math.min(0, move)); else { const m = Math.max(0, move), t = clamp((m - L * .1) / (L * .42)), top = rise[peakAt], y = e.clientY - box.top + over; f.p = m < L * .1 ? 1 - (1 - peakAt / 100) * (m / (L * .1)) : at(top + (Math.max(top, y) - top) * t); } this.anim.wake();
        },
        end: (e, dx, dy) => { const g = grab; grab = null; if (!g?.dir || g.done) return; const f = flying.get(g.i), v = speed.v, yes = Curio.swiped(dy, v, L * .42, 320) === -g.dir; if (!f?.held) return; const push = clamp(-v / L * .8, -5, 5); if (yes) { if (g.dir > 0) top++; else top--; send(g.i, g.dir > 0 ? 1 : 0, push); tell(); near(); } else send(g.i, g.dir > 0 ? 0 : 1, clamp(push, -2, 2)); },
        cancel: () => { const g = grab; grab = null; if (g?.dir && flying.get(g.i)?.held) send(g.i, g.dir > 0 ? 0 : 1); },
        tap: e => { const r = grip.getBoundingClientRect(), a = (e.clientX - r.left) / u, b = (e.clientY - r.top) / u, m = K.tabs?.(a, b); if (m >= 0 && m < 12) { const y = on(top).getFullYear(); hop(no(T.at(y, m, 1))); } else if (r.right - e.clientX < 48 && r.bottom - e.clientY < 48) go(1); }
      });
      grip.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || grab) return; const w = e.offsetY > grip.offsetHeight * .55 ? .035 : 0; if (w !== want) { want = w; this.anim.wake(); } }); grip.addEventListener('pointerleave', () => { want = 0; this.anim.wake(); });
      this.$('.pv').onclick = () => go(-1); this.$('.nx').onclick = () => go(1); grip.onkeydown = e => { if (e.key === 'Home') { e.preventDefault(); hop(no(today())); return; } const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } };

      // 紙的顏色；深色的紙改用淺色的字。深色畫面裡的紙暗一點，不刺眼
      const tint = lite => { const c = Curio.tone(this.p('paper'), ''), b = board(1, 1).getContext('2d', { willReadFrequently: true }); b.fillStyle = c || (lite ? '#faf6ec' : '#ece5d7'); b.fillRect(0, 0, 1, 1); const [r, g, l] = b.getImageData(0, 0, 1, 1).data; return { c: `rgb(${r} ${g} ${l})`, dark: r * .299 + g * .587 + l * .114 < 128 }; };
      let over = 0; const fit = () => {
        const w = s.clientWidth; if (!w) return; const was = W && !ready() && { cx, oy, W, w: cv.width / dpr, h: cv.height / dpr, img: board(cv.width, cv.height) }; if (was && cv.width) was.img.getContext('2d').drawImage(cv, 0, 0); const lite = Curio.light(this), [pl, pr] = K.pad, wide = W0 + pl + pr; dpr = Math.min(3, devicePixelRatio || 1); const side = this.clientWidth > 500 ? 52 : 0, cw = w + side * 2; u = Math.min(w / wide, cw / 1.1 / W0); W = u * W0; L = u * L0; D = L * 9; cx = side + (w - wide * u) / 2 + pl * u + W / 2;
        // 掀到最高時會超出上緣，畫布往上多留那一段
        const head = K.head * u; oy = 0; let high = 0; for (let p = .1; p < .9; p += .04) for (const o of curve(p)) high = Math.min(high, o.b); over = Math.max(0, Math.ceil(-high - head) + 4); oy = over + head; const hh = Math.ceil(oy + L + K.foot * u) + 2; s.style.height = `${hh - over}px`; cv.style.cssText = `left:${-side}px;top:${-over}px;width:${cw}px;height:${hh}px`; cv.width = Math.round(cw * dpr); cv.height = Math.round(hh * dpr); paper = own ? tint(lite) : {}; chart();
        grip.style.cssText = `left:${cx - side - W / 2}px;top:${oy - over}px;width:${W}px;height:${L}px`; if (was) { const k = W / was.W; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(was.img, cx - was.cx * k, oy - was.oy * k, was.w * k, was.h * k); } draw(); clearTimeout(wait); this.jobs.delete(wait); if (cache.size) wait = this.later(renew, 120); else renew();
      };
      // 寬度還在變時先用原本的圖放大縮小，停下來再照新的大小重畫
      let wait = 0; const renew = () => { const [pl, pr] = K.pad, box = [-pl - 4, -K.head, W0 + pl + pr + 8, K.head + L0 + K.foot + 2]; const need = new Set([top - 1, top, top + 1, top + 2, below(), ...flying.keys()]); turn++; old = new Map([...old, ...cache].filter(([, c]) => c.ok && need.has(c.i) && c.t === +today())); cache.clear(); svg(K.stand(), box, dpr, img => { stand = { img, box }; }); svg(K.wire(), box, dpr, img => { wire = { img, box }; }); draw(); near(); };
      // 換到縮放比例不同的螢幕時也要重畫
      let screen = null; const moved = () => { fit(); sharp(); }, away = () => screen?.removeEventListener('change', moved), sharp = () => { away(); screen = matchMedia(`(resolution:${devicePixelRatio || 1}dppx)`); screen.addEventListener('change', moved); };
      sharp(); this.ends.push(away); this.hue = () => { if (!own) return; old.clear(); cache.clear(); fit(); }; const ro = new ResizeObserver(fit); ro.observe(s); this.ends.push(() => ro.disconnect()); settle(); this.was = this.p('value'); this.set = ['unit', 'start', 'paper', 'lunar', 'festival'].map(k => this.p(k)).join('|');
      this.jump = v => { const n = no(parse(v)); if (n === top) return; flying.clear(); under = null; top = n; settle(); near(); this.anim.wake(); };
    },
    update() { if (this.set === undefined) return; if (this.set !== ['unit', 'start', 'paper', 'lunar', 'festival'].map(k => this.p(k)).join('|')) return this.redraw(); if (this.was !== this.p('value')) { this.was = this.p('value'); this.jump(this.was); } }
  });
})();
