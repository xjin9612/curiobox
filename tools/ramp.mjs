// 色階：給一個主色，算出 11 階，標出哪幾階能當文字，以及淺色與深色頁面各把哪一階用在哪裡。用法：node tools/ramp.mjs '#2f6fe4' [名稱]
import { pathToFileURL } from 'node:url';

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950], LIGHT = [.975, .945, .895, .825, .735, .64, .55, .465, .385, .31, .235], WHITE = '#ffffff', BLACK = '#0b0d12';
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hexOf = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');

export const toOklch = hex => {
  const [r, g, b] = rgb(hex).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
};
const toRgb = ([L, C, h]) => {
  const A = C * Math.cos(h), B = C * Math.sin(h), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam);
};
// 螢幕顯示不出來時，降低彩度，明度和色相不變
const fit = ([L, C, h]) => { let c = C; while (c > 0 && toRgb([L, c, h]).some(v => v < -.0005 || v > 1.0005)) c -= .002; return hexOf(toRgb([L, Math.max(0, c), h])); };
export const contrast = (a, b) => { const y = h => { const [r, g, b_] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b_; }, [p, q] = [y(a), y(b)]; return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };

export const ramp = hex => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`色碼要寫成 #rrggbb，收到的是 ${hex}`);
  const [L, C, h] = toOklch(hex), near = LIGHT.reduce((n, v, i) => Math.abs(v - L) < Math.abs(LIGHT[n] - L) ? i : n, 0);
  return STEPS.map((step, i) => {
    // 主色放在明度最接近的那一階，原封不動；兩端的彩度收小，才不會太豔
    const color = i === near ? hex.toLowerCase() : fit([LIGHT[i], C * Math.min(1, .16 + 1.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (1 - LIGHT[i]) / .9)))), h]);
    return { step, color, base: i === near, white: contrast(color, WHITE), black: contrast(color, BLACK) };
  });
};

// 每一階的用途：頁底、元件底、滑過、選中、邊框、實色、文字。文字放在前四種底色上都有 4.5:1，實色上的字也是
export const ROLES = { page: '頁底', surface: '元件底', hover: '滑過', selected: '選中', line: '邊框', solid: '實色', text: '文字' };
export const roles = R => {
  const at = n => R.find(r => r.step === n), reads = (steps, ground) => steps.map(at).find(r => contrast(r.color, ground) >= 4.5), base = R.find(r => r.base);
  const light = { page: at(50), surface: at(100), hover: at(200), selected: at(300), line: at(400), solid: base.white >= 4.5 ? base : [600, 700, 800].map(at).find(r => r.white >= 4.5), text: reads([700, 800, 900, 950], at(300).color) };
  const dark = { page: at(950), surface: at(900), hover: at(800), selected: at(700), line: at(600), solid: [400, 300, 200].map(at).find(r => r.black >= 4.5), text: reads([300, 200, 100, 50], at(700).color) };
  return { light: { ...light, on: WHITE }, dark: { ...dark, on: BLACK } };
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [hex, name = 'brand'] = process.argv.slice(2);
  if (!hex) { console.error("用法：node tools/ramp.mjs '#2f6fe4' [名稱]"); process.exit(1); }
  let R; try { R = ramp(hex); } catch (e) { console.error(e.message); process.exit(1); }
  const can = r => [r.white >= 4.5 ? '白底文字' : r.white >= 3 ? '白底大字、圖示' : '', r.black >= 4.5 ? '深底文字' : r.black >= 3 ? '深底大字、圖示' : ''].filter(Boolean).join('、') || '只當底色';
  const use = roles(R), job = (r, k) => Object.keys(ROLES).filter(n => use[k][n] === r).map(n => ROLES[n]).join('、'), jobs = r => [['淺色頁', job(r, 'light')], ['深色頁', job(r, 'dark')]].filter(x => x[1]).map(x => x.join('：')).join('；') || '圖表與插圖的點綴';
  for (const r of R) { const [a, b, c] = rgb(r.color).map(v => Math.round(v * 255)); console.log(`${process.stdout.isTTY ? `\x1b[48;2;${a};${b};${c}m      \x1b[0m ` : ''}--${name}-${r.step}: ${r.color};`.padEnd(30) + `白底 ${r.white.toFixed(2).padStart(5)}  深底 ${r.black.toFixed(2).padStart(5)}  ${can(r)}${r.base ? '（主色）' : ''}｜${jobs(r)}`); }
  console.log(`\n實色上的字：淺色頁用 ${WHITE}，深色頁用 ${BLACK}。文字那一階放在頁底、元件底、滑過、選中上都讀得清楚。`);
}
