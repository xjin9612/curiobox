// 從元件庫產生 skill：node tools/build-skill.mjs [輸出資料夾]，預設輸出到 dist/curiobox；環境變數 CURIOBOX_VERSION 是寫進 skill 的版本，發布時由 pack-skill.sh 帶入
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..'), out = path.resolve(process.argv[2] || path.join(root, 'dist/curiobox')), version = process.env.CURIOBOX_VERSION || '未發布';
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const box = { HTMLElement: class {}, customElements: { define() {} } };
box.window = box;
vm.createContext(box);
for (const f of ['catalog.js', 'styles/styles.js', 'styles/palettes.js', 'looks/index.js', 'rules/rules.js', 'rules/picks.js']) vm.runInContext(read(f), box);

// 從運算式開頭讀到結尾，略過字串，括號要成對
function literal(s) {
  let depth = 0, quote = '', i = 0;
  for (; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if ('\'"`'.includes(c)) quote = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) { if (!depth) break; depth--; }
    else if (!depth && (c === ',' || c === ';')) break;
  }
  return i > 320 ? s.slice(0, 320) + '…（完整內容看檔案）' : s.slice(0, i);
}

// 順序和收藏頁相同，搜尋結果才會一致
const order = box.KINDS.flatMap(([, ids]) => ids.split(' ')).map(id => box.CATALOG.find(c => c.id === id));
const components = order.map(c => {
  const file = `${c.dir || 'effects'}/${c.id}.js`, src = read(file), data = {};
  // 預設值就是最準的格式說明，直接從原始碼取出那一段
  for (const m of src.matchAll(/(?:this|el)\.(data|items|labels|rows|texts|steps|files|text|from|to|first)(?:\?\.length)? ?(?:\|\||\?\?|\? .{0,140}? :) (?=[[{'])/g)) data[m[1]] ??= literal(src.slice(m.index + m[0].length));
  return { id: c.id, name: c.name, kind: c.kind, aka: c.aka, file, with: [...(c.demo ? [c.demo.split(' ')[0]] : []), ...(c.with || [])].map(n => `components/${n}.js`), note: c.note, usage: src.match(/^(?:\/\/ .*\n)+/)[0].trim().replace(/^\/\/ /gm, ''), params: c.params.map(([name, label, , def, min, max]) => ({ name, label, default: def, range: min === undefined || max === undefined ? '' : `${min}～${max}` })), data, prompt: c.prompt };
});
const styles = box.STYLES.map(s => ({ id: s.id, name: s.name, line: s.line, fit: s.fit, css: s.css, design: box.styleToDesign(s) }));
const palettes = box.PALETTES.map(p => ({ id: p.id, name: p.name, note: p.note, css: box.paletteCss(p) }));
// 款式檔只呼叫 Curio.look，用它收集資料
const looks = [];
box.Curio = { look: (id, name, skin) => looks.push({ component: id, id: name, name: skin.name, note: skin.note, bg: skin.bg, prompt: skin.prompt, file: `looks/${id}/${name}.js` }) };
for (const z of box.ZONES) for (const l of z.looks) vm.runInContext(read(`looks/${z.id}/${l}.js`), box);
const motion = read('motion/index.txt').trim().split('\n').map(l => { const [p, name, what, have] = l.split('|'); return { path: p, name, what, have }; });

// 只清掉自己產生過的資料夾：預設的位置，或裡面有上次留下的記號
const mark = path.join(out, '.built');
if (!path.relative(out, root).startsWith('..') || (process.argv[2] && fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(mark))) throw new Error(`${out} 裡面有其他檔案，請換一個空的資料夾`);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'skill'), out, { recursive: true, filter: f => path.basename(f) !== '__pycache__' });
fs.writeFileSync(mark, '這個資料夾由 tools/build-skill.mjs 產生，重跑時會整個換掉\n');
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ version, components, looks, styles, palettes, motion, rules: box.RULES, picks: box.PICKS, fits: box.FITS, purposes: box.PURPOSES, tells: box.TELLS, symptoms: box.SYMPTOMS, terms: box.TERMS }));
const doc = path.join(out, 'SKILL.md');
fs.writeFileSync(doc, fs.readFileSync(doc, 'utf8').replace('{{版本}}', version).replace('{{規範}}', () => box.rulesText(box.RULES)).replace('{{情境}}', () => box.picksText()).replace('{{資料量}}', () => box.fitsText()).replace('{{用途}}', () => box.purposesText()).replace('{{訊息}}', () => box.tellsText()).replace('{{症狀}}', () => box.symptomsText()));

fs.copyFileSync(path.join(root, 'tools/ramp.mjs'), path.join(out, 'scripts/ramp.mjs'));
const lib = path.join(out, 'library');
for (const f of ['README.md', 'README.zh-TW.md', 'CONTRIBUTING.md', 'catalog.js', 'wall.js', 'wall-sizes.js', 'index.html', 'brand/icon.svg', 'styles', 'looks', 'examples', 'rules']) fs.cpSync(path.join(root, f), path.join(lib, f), { recursive: true });
for (const f of ['effects/core.js', 'components/ui.js']) {
  fs.mkdirSync(path.dirname(path.join(lib, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(lib, f));
}

// 元件依分類合併成 packs/*.js，讓上傳的 skill 遠低於 200 個檔案上限
const packs = path.join(lib, 'packs');
fs.mkdirSync(packs, { recursive: true });
const groups = new Map();
for (const c of box.CATALOG) {
  const key = c.kind;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(`${c.dir || 'effects'}/${c.id}.js`);
}
let idx = 1;
for (const files of groups.values()) {
  const name = `${String(idx++).padStart(2, '0')}.js`;
  const body = files.map(f => `// === curiobox: ${f} ===\n${read(f).trimEnd()}\n`).join('\n');
  fs.writeFileSync(path.join(packs, name), body);
}

// README 連到沒有帶上的檔案時，改連 GitHub
for (const f of ['README.md', 'README.zh-TW.md']) {
  const at = path.join(lib, f);
  fs.writeFileSync(at, fs.readFileSync(at, 'utf8').replace(/(\]\(|href=")([\w./-]+)(?=[)"])/g, (all, head, to) => fs.existsSync(path.join(lib, to)) ? all : `${head}https://github.com/xjin9612/curiobox/${to.endsWith('.png') ? 'raw' : 'blob'}/main/${to}`));
}

// 動效配方合併成單一 recipes.md，保留標記供 curiobox.py 切出單份
const mOut = path.join(lib, 'motion');
fs.mkdirSync(mOut, { recursive: true });
for (const f of ['README.md', 'index.txt', 'principles.md']) fs.copyFileSync(path.join(root, 'motion', f), path.join(mOut, f));
const mergedRecipes = motion.map(m => `<!-- 配方：${m.path} -->\n${read(`motion/recipes/${m.path}.md`).trim()}\n`).join('\n');
fs.writeFileSync(path.join(mOut, 'recipes.md'), mergedRecipes);

const count = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).length;
if (count > 200) throw new Error(`skill 有 ${count} 個檔案，超過 200 的上限`);
console.log(`${components.length} 個元件、${looks.length} 種款式、${styles.length} 種風格、${palettes.length} 套配色、${motion.length} 份動效與版面配方、${box.RULES.length} 條規範，共 ${count} 檔 → ${out}`);
