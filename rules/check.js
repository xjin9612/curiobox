// 自動檢查：量畫面上的實際結果，回報不符合規範的地方。數值來自 rules.js 的 check
// ruleCheck(從哪裡開始找, { only: ['touch'] }) → [{ rule, at, got, want, e }]；at 是元素的位置，got 是量到的，want 是該有的，e 是那個元素
// ruleSteady(從哪裡開始找) 會真的按下每一顆按鈕，看換字時寬度有沒有變
// 例外寫在 exempt.js，每一筆都要有理由
(() => {
  const spec = id => RULES.find(r => r.id === id).check, near = (a, b, off) => Math.abs(a - b) <= off;
  const up = e => e.assignedSlot || e.parentElement || (e.getRootNode() instanceof ShadowRoot ? e.getRootNode().host : null);
  const all = root => { const out = []; (function go(n) { for (const e of n.children || []) { if (e.localName === 'style' || e.localName === 'script') continue; out.push(e); if (e.shadowRoot) go(e.shadowRoot); go(e); } })(root); return out; };
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) && e.getClientRects().length > 0;
  const name = e => { const p = []; for (let n = e; n && p.length < 4; n = up(n)) { p.unshift(n.localName + (n.id ? '#' + n.id : typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\s+/).join('.') : '')); if (n.localName.startsWith('curio-')) break; } return p.join(' > '); };
  const clear = c => /^rgba?\(.*[,/]\s*0(\.0+)?\)$/.test(c) || c === 'transparent';
  // 看得到邊界的方塊：有底色、底圖、邊線、陰影，或本身是圖片
  const solid = (e, s = getComputedStyle(e)) => !clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || ['Top', 'Left', 'Right', 'Bottom'].every(k => parseFloat(s[`border${k}Width`]) && s[`border${k}Style`] !== 'none' && !clear(s[`border${k}Color`])) || /^(img|video)$/.test(e.localName) || e.localName === 'canvas' && painted(e);
  // 畫布四角是透明的就看不出邊界；讀不到像素時當成有畫
  const painted = c => { if (!c.width || !c.height) return false; try { const t = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d'); t.drawImage(c, 0, 0, 8, 8); return t.getImageData(0, 0, 1, 1).data[3] > 24; } catch { return true; } };
  // 四個角在畫面上的圓角：照瀏覽器的規則縮小，再乘上目前的縮放
  const CORNERS = [['TopLeft', 'left', 'top'], ['TopRight', 'right', 'top'], ['BottomRight', 'right', 'bottom'], ['BottomLeft', 'left', 'bottom']];
  const radii = (e, r, s) => { const w = e.offsetWidth || r.width, h = e.offsetHeight || r.height, R = CORNERS.map(([k]) => s[`border${k}Radius`].split(' ').map((v, i, a) => v.endsWith('%') ? parseFloat(v) / 100 * [w, h][i] : parseFloat(v))).map(a => a[0]), f = Math.min(1, w / (R[0] + R[1] || 1), w / (R[2] + R[3] || 1), h / (R[0] + R[3] || 1), h / (R[1] + R[2] || 1)); return R.map(v => v * f * r.width / w); };
  const round = (r, R) => Math.max(...R) >= Math.min(r.width, r.height) / 2 - 1;

  // 句子裡的連結跟著行高走，不算按鈕
  const sentence = e => [...e.parentNode.childNodes].some(n => n.nodeType === 3 && n.data.trim().length > 1) && getComputedStyle(e).display.startsWith('inline');

  const RULE = {
    concentric(list) {
      const { min, off } = spec('concentric'), out = [], box = new Map();
      const get = e => { if (!box.has(e)) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); box.set(e, { s, r, solid: solid(e, s) && r.width > 8 && r.height > 8, R: radii(e, r, s) }); } return box.get(e); };
      for (const e of list) {
        if (e.closest('svg') || getComputedStyle(e).display === 'inline' || !seen(e)) continue; const a = get(e); if (!a.solid || round(a.r, a.R)) continue;
        // 被外層裁掉的角，看到的是外層的圓角
        const R = [...a.R]; let o = up(e); for (; o && !(get(o).solid && get(o).r.width > a.r.width + .5); o = up(o)) if (get(o).s.overflowX !== 'visible') CORNERS.forEach(([, x, y], i) => { const g = Math.max(Math.abs(a.r[x] - get(o).r[x]), Math.abs(a.r[y] - get(o).r[y])); R[i] = Math.max(R[i], get(o).R[i] - g); }); if (!o || round(a.r, R)) continue;
        // 外圓角不到 4px 的方正風格，差一兩個像素看不出來
        const b = get(o); if (Math.max(...b.R) < min || round(b.r, b.R)) continue;
        const cut = b.s.overflowX !== 'visible';
        CORNERS.forEach(([k, x, y], i) => { const gx = Math.abs(a.r[x] - b.r[x]), gy = Math.abs(a.r[y] - b.r[y]), in_ = x === 'left' ? a.r.left >= b.r.left - .5 : a.r.right <= b.r.right + .5; if (!in_ || !near(gx, gy, 1.5) || gx > b.R[i] - 1) return; if (cut && gx < 2) return; const want = Math.max(min, b.R[i] - gx); if (want >= Math.min(a.r.width, a.r.height) / 2 - 1) return; if (!near(R[i], want, off)) out.push({ e, got: +R[i].toFixed(1), want: +want.toFixed(1), note: `${k} 外 ${+b.R[i].toFixed(1)} 距 ${+gx.toFixed(1)} ${name(o)}` }); });
      }
      return out;
    },
    four(list) {
      const { step } = spec('four'), out = [], px = v => parseFloat(v) || 0, ok = g => near(g, Math.round(g / step) * step, .6), want = g => Math.max(step, Math.round(g / step) * step);
      for (const e of list) {
        if (e.closest('svg') || e.localName === 'slot' || !seen(e)) continue; const s = getComputedStyle(e), box = e.getBoundingClientRect(), k = e.offsetWidth ? box.width / e.offsetWidth : 1; if (!near(k, 1, .01) || /matrix3d|matrix\((?!1, 0, 0, 1)/.test(s.transform)) continue;
        const kids = [...(e.shadowRoot || e).children].flatMap(n => n.localName === 'slot' ? n.assignedElements() : n).filter(n => n.localName !== 'style' && seen(n)).map(n => ({ n, c: getComputedStyle(n), r: n.getBoundingClientRect() })).filter(({ c }) => !/absolute|fixed/.test(c.position) && c.display !== 'inline' && c.transform === 'none');
        // 相鄰兩個的距離；平均分配、置中、撐開算出來的不是設計的間距，用樣式認出來後略過
        const flex = /flex|grid/.test(s.display); kids.forEach((b, i) => {
          const a = kids[i - 1], auto = side => b.n.computedStyleMap ? b.n.computedStyleMap().get(side)?.toString() === 'auto' : px(b.c[side === 'margin-left' ? 'marginLeft' : 'marginTop']) > 0; if (!a) return; const row = b.r.left >= a.r.right - .5 && b.r.top < a.r.bottom, g = row ? b.r.left - a.r.right : b.r.top - a.r.bottom, m = row ? [px(a.c.marginRight), px(b.c.marginLeft)] : [px(a.c.marginBottom), px(b.c.marginTop)], set = flex ? px(row ? s.columnGap : s.rowGap) + m[0] + m[1] : Math.max(...m);
          if (g > .5 && !auto(row ? 'margin-left' : 'margin-top') && set < 64 && near(g, set, .6) && !ok(g)) out.push({ e: b.n, got: +g.toFixed(1), want: want(g), note: row ? '跟左邊' : '跟上面' });
        });
        // 有邊界的方塊，內容離邊緣多遠；邊線算在內或不算在內都可以
        if (!solid(e, s) || !(kids.length || e.textContent.trim())) continue; for (const side of ['Left', 'Top', 'Right', 'Bottom']) { const p = px(s['padding' + side]), b = px(s[`border${side}Width`]); if (p > .5 && !ok(p) && !ok(p + b)) out.push({ e, got: +p.toFixed(1), want: want(p), note: '內距 ' + side }); }
      }
      return out;
    },
    touch(list) {
      const { size } = spec('touch'), out = [], can = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=switch],[role=slider],[role=tab],[role=radio],[role=checkbox],[role=option],[role=menuitem]';
      for (const e of list) {
        if (!e.matches(can) || e.disabled || e.closest('[inert],[aria-hidden=true]') || e.localName.startsWith('curio-') || !seen(e)) continue; e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, label = e.labels?.[0], rail = e.matches('[role=slider]') ? up(e) : null;
        const hit = (dx, dy) => { let n = document.elementFromPoint(x + dx, y + dy); while (n?.shadowRoot) { const d = n.shadowRoot.elementFromPoint(x + dx, y + dy); if (!d || d === n) break; n = d; } for (; n; n = up(n)) if (n === e || n === label || n === rail) return true; return false; };
        if (!hit(0, 0) || sentence(e)) continue;
        // 從中心往外走，直到點不到為止
        const far = (ax, ay) => { let d = 0; while (d < size && hit(ax * (d + 1), ay * (d + 1))) d++; return d; }, w = far(-1, 0) + far(1, 0) + 1, h = far(0, -1) + far(0, 1) + 1;
        if (w < size - 1 || h < size - 1) out.push({ e, got: `${w}×${h}`, want: size, note: (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 12) });
      }
      return out;
    },
    // 標籤要靠近自己的欄位，遠離上一欄
    group(list) {
      const { times } = spec('group'), out = [], can = 'input:not([type=hidden],[type=checkbox],[type=radio],[type=file]),select,textarea';
      // 欄位的外框可能是外層那一塊；不含任何標籤的最外層才算
      const frame = e => { let box = e; for (let o = up(e); o && !o.querySelector('label') && o.localName !== 'label' && !o.localName.startsWith('curio-'); o = up(o)) if (solid(o)) box = o; return box.getBoundingClientRect(); }, B = list.filter(e => e.matches(can) && seen(e)).map(e => [e, frame(e)]).filter(([, r]) => r.width > 24 && r.height > 16);
      for (const e of list) {
        if (e.localName !== 'label' || !seen(e) || !e.textContent.trim()) continue; const own = e.control || e.nextElementSibling?.querySelector?.(can); if (!own || own.matches('[type=checkbox],[type=radio],[type=file]') || !seen(own)) continue;
        // 包住欄位的標籤，量裡面那行字
        const range = document.createRange(), text = [...e.childNodes].find(n => n.nodeType === 3 && n.data.trim()) || [...e.children].find(n => !n.matches(can) && !n.querySelector(can) && n.textContent.trim()); if (!text) continue; range.selectNodeContents(text); const a = range.getBoundingClientRect(), r = frame(own), near = r.top - a.bottom; if (near < -1) continue;
        const up = B.filter(([n, b]) => n !== own && b.bottom <= a.top + 1 && b.left < a.right && b.right > a.left).map(([, b]) => a.top - b.bottom), far = Math.min(...up); if (far < 80 && near * times > far + 1) out.push({ e, got: `${near.toFixed(0)} 對 ${far.toFixed(0)}`, want: `組內不超過組間的 1/${times}`, note: (text.data || text.textContent).trim().slice(0, 12) });
      }
      return out;
    },
    tabular(list) {
      const { off } = spec('tabular'), out = [], done = new Set();
      for (const e of list) {
        if (e.closest('svg') && e.localName !== 'text' && e.localName !== 'tspan' || !seen(e)) continue; if (![...e.childNodes].some(n => n.nodeType === 3 && /\d/.test(n.data))) continue;
        const s = getComputedStyle(e), key = s.font + s.fontVariantNumeric + s.fontFeatureSettings; if (s.fontVariantNumeric.includes('tabular-nums')) continue; if (done.has(e)) continue; done.add(e);
        const p = document.createElement('span'); p.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${s.font};font-variant-numeric:${s.fontVariantNumeric};font-feature-settings:${s.fontFeatureSettings};letter-spacing:0`; document.body.append(p); p.textContent = '1111111111'; const a = p.getBoundingClientRect().width; p.textContent = '0000000000'; const b = p.getBoundingClientRect().width; p.remove(); if (!near(a, b, off)) out.push({ e, got: +(b - a).toFixed(1), want: 0, note: e.textContent.trim().slice(0, 16), key });
      }
      return out;
    }
  };
  // 正在打字或一段一段寫出來的地方：字一多就重排前面幾行的設定都不能用
  const writing = e => e.localName === 'textarea' || e.isContentEditable || !!e.closest('[data-live]');
  RULE.flow = list => list.filter(e => writing(e) && seen(e)).map(e => ({ e, got: `text-wrap-style: ${getComputedStyle(e).textWrapStyle}`, want: 'stable', note: (e.value || e.textContent).trim().slice(0, 16) })).filter(x => /balance|pretty/.test(x.got));
  // 中文：行首不放標點、沒有斜體、標點全形。程式碼與使用者自己打的字不算
  RULE.cjk = list => {
    const out = [], H = /[\u3400-\u9fff]/, half = spec('cjk').half, bad = new RegExp(`[\\u3400-\\u9fff]${half}|${half}[\\u3400-\\u9fff]`);
    for (const e of list) {
      const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(); if (!H.test(t) || !seen(e) || e.closest('code,pre,kbd,samp,textarea')) continue; const s = getComputedStyle(e), say = (got, want) => out.push({ e, got, want, note: t.slice(0, 16) });
      if (s.fontStyle !== 'normal') say('斜體', '正體'); if (s.lineBreak !== 'strict' && s.whiteSpace !== 'nowrap') say(`line-break: ${s.lineBreak}`, 'strict');
      const m = t.match(bad); if (m && !/mono/i.test(s.fontFamily)) say(`半形標點「${m[0]}」`, '全形');
      if (/^H[1-4]$/.test(e.nodeName) && s.textWrapStyle !== 'balance' && !writing(e)) say('標題沒有平均斷行', 'balance');
      if (/^H[1-6]$/.test(e.nodeName) && s.textAlign === 'center' && /[。．]$/.test(t)) say('置中的標題有句號', '拿掉');
    }
    return out;
  };
  const skip = (r, who) => (window.RULE_EXEMPT || []).find(x => x.rule === r && x.at.test(who));
  const report = (rule, who, { e, got, want, note }) => ({ rule, at: `${who} ${name(e)}`.trim(), got, want, note, e });
  // who 是這一塊的名字，用來比對例外名單；strict 時不套用例外
  window.ruleCheck = (root = document.body, { only = Object.keys(RULE), who = '', strict = false } = {}) => { const list = all(root); return only.flatMap(id => RULE[id](list).map(x => report(id, who, x))).filter(x => strict || !skip(x.rule, x.at)); };
  // 按鈕換字：把每顆按鈕按一次，過程中文字變了而寬度也變了就回報
  window.ruleSteady = async (root = document.body, { who = '', ms = 2400, strict = false } = {}) => {
    const { off } = spec('steady'), out = new Map(), B = all(root).filter(e => e instanceof HTMLElement && e.matches('button,[role=button]') && !e.disabled && seen(e)).slice(0, 12), was = new Map(B.map(b => [b, [b.offsetWidth, b.innerText]])); let live = true;
    const look = () => { for (const [b, [w, t]] of was) if (b.isConnected && seen(b) && b.innerText !== t && !near(b.offsetWidth, w, off)) out.set(b, { e: b, got: b.offsetWidth, want: w, note: `「${t.trim()}」變成「${b.innerText.trim()}」` }); if (live) requestAnimationFrame(look); }; look();
    for (const b of B) { if (b.isConnected) b.click(); await new Promise(r => setTimeout(r, 120)); } await new Promise(r => setTimeout(r, ms)); live = false;
    return [...out.values()].map(x => report('steady', who, x)).filter(x => strict || !skip('steady', x.at));
  };
})();
