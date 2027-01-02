// 檢查用元件組出來的整頁：pageCheck() → [{ rule, at, got, fix }]，只回報，不改頁面
// 看十五件事：沒換掉的示範內容、文字對比、橫向捲動、卡片包卡片、標題跳級、搶眼特效太多、停用沒說原因、自動存與按鈕存混用、看不出能按、字級太多、置中標題的句號、對話框裡又開對話框、同一層的間距不一樣、左緣差 1 到 3px、連續三段同一種排法（電腦寬度才看得出來）
// await pageFocus() 照 Tab 的順序走一遍，回報被貼住的頂列或底列整個蓋住的位置；await pageScroll() 用固定速度捲一次，回報哪一段掉格
// curiobox.py check 三支都跑：pageCheck() 用指定的寬度，連續排法與字級再用 1280px 看一次
(() => {
  // 一頁最多兩個；數的是會自己動或很搶眼的元件
  const LOUD = new Set('beam silk underwater prism dither sand contour weave rain paper inkdrop stars lens liquid magnet confetti halftone turntable planet earth festival cosmos town sunrise waterline showcase filmroll spotlight tilt globe marquee cloth jelly cord knob plug onoma dissolve locate'.split(' '));
  const SIZES = 6, CHART = new Set('series bars charts share donut funnel sankey gauge stackbar globe spark heatmap dayring rings ringrange'.split(' '));
  const kids = n => [...(n.shadowRoot || n).children].filter(e => !/^(style|script|template|noscript)$/.test(e.localName)), up = e => e.assignedSlot || e.parentElement || (e.getRootNode() instanceof ShadowRoot ? e.getRootNode().host : null);
  const all = root => { const out = []; (function go(n) { for (const e of kids(n)) { out.push(e); go(e); } if (n.shadowRoot) for (const e of n.children) if (!out.includes(e) && !/^(style|script|template)$/.test(e.localName)) { out.push(e); go(e); } })(root); return out; };
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) && e.getClientRects().length > 0;
  const name = e => { const p = []; for (let n = e; n && p.length < 5 && n !== document.body; n = up(n)) { p.unshift(n.localName + (n.id ? '#' + n.id : typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/)[0] : '')); } return p.join(' > '); };
  const words = (root, shown = false) => { const out = new Set(); (function go(n) { if (shown && n.nodeType === 1 && !n.localName.startsWith('curio-') && n.localName !== 'slot' && !seen(n)) return; if (n.localName === 'slot' && n.assignedNodes().length) return; for (const c of n.childNodes) { if (c.nodeType === 3) { const t = c.data.trim(); if (t.length > 1) out.add(t); } else if (c.nodeType === 1 && !/^(style|script|template)$/.test(c.localName)) go(c); } if (n.shadowRoot) go(n.shadowRoot); })(root.shadowRoot || root); return out; };
  const rgba = c => { const m = c.match(/[\d.]+%?/g)?.map(v => v.endsWith('%') ? parseFloat(v) / 100 : +v) || [0, 0, 0, 0]; if (/^color\(srgb/.test(c)) return [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1]; return [m[0], m[1], m[2], m[3] ?? 1]; };
  const lum = c => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);

  // 底色從自己往外疊；碰到圖片或漸層就算不出來，不猜
  // 選中的底色常是疊在字下面的另一塊，不是上層元素；蓋到這行字的都要算，用虛擬元素畫的讀不到大小就不猜
  const beneath = (n, from, x, y) => { const out = []; for (const c of kids(n)) { if (c === from || c.contains(from)) continue; const s = getComputedStyle(c); if (!/absolute|fixed/.test(s.position) || !seen(c)) continue; const r = c.getBoundingClientRect(); if (r.left > x || r.right < x || r.top > y || r.bottom < y) continue; if (s.backgroundImage !== 'none') return null; const k = rgba(s.backgroundColor); if (k[3] > 0) out.push(k); } for (const p of ['::before', '::after']) { const s = getComputedStyle(n, p); if (s.content !== 'none' && s.content !== 'normal' && /absolute|fixed/.test(s.position) && +s.opacity > 0 && (s.backgroundImage !== 'none' || rgba(s.backgroundColor)[3] > .05)) return null; } return out; };
  const under = e => { const layers = [], box = e.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2; let from = null; for (let n = e; n; n = up(n)) { const s = getComputedStyle(n), c = rgba(s.backgroundColor); if (s.backgroundImage !== 'none' || /^(img|video|canvas)$/.test(n.localName) || s.backdropFilter && s.backdropFilter !== 'none' && c[3] < .9) return null; const more = beneath(n, from || n, x, y); if (!more) return null; layers.push(...more.reverse()); if (more.some(k => k[3] >= 1)) break; if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; from = n; } let out = [255, 255, 255, 1]; if (matchMedia('(prefers-color-scheme: dark)').matches && getComputedStyle(document.documentElement).colorScheme.includes('dark')) out = [18, 18, 18, 1]; for (const c of layers.reverse()) out = over(c, out); return out; };
  // 元件不給資料時會顯示的字，扣掉給了空資料也還在的字，剩下的就是示範內容
  const DEMO = new Map(), demo = tag => {
    if (DEMO.has(tag)) return DEMO.get(tag); const out = new Set(), box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-9999px;top:0;width:360px;visibility:hidden'; document.body.append(box);
    try { const a = document.createElement(tag), b = document.createElement(tag); box.append(a); for (const k of customElements.get(tag).observedAttributes || []) if (!/^(look|value|min|max|step|kind|src|type|dir|side|mode)$/.test(k)) b.setAttribute(k, '§'); b.items = []; b.data = []; b.labels = []; box.append(b); const blank = words(b); for (const w of words(a)) if (!blank.has(w) && /[\u4e00-\u9fff]{2}|[A-Za-z]{4}|\d{3}/.test(w)) out.add(w); } catch {} box.remove(); DEMO.set(tag, out); return out;
  };

  const CHECK = {
    // 換過資料之後，剛好有一兩個詞相同不算；大半都還是示範的字才算
    demo(list) {
      const out = []; for (const e of list) if (e.localName.startsWith('curio-') && e.shadowRoot && seen(e)) { const D = demo(e.localName), hit = [...words(e, true)].filter(w => D.has(w)), given = e.items !== undefined || e.data !== undefined; if (hit.length && hit.length >= D.size * (given ? .6 : .3)) out.push({ e, got: `還在顯示示範內容：${hit.slice(0, 3).map(w => `「${w.slice(0, 16)}」`).join('、')}`, fix: '給 el.items、el.data 或對應的屬性換成真的資料；還沒有資料就給空陣列' }); }
      for (const e of list) for (const n of e.childNodes) if (n.nodeType === 3 && /lorem ipsum|dolor sit amet|\bTODO\b|待補|這裡放|標題文字|內文文字|假文/i.test(n.data) && seen(e)) out.push({ e, got: `沒寫完的字：「${n.data.trim().slice(0, 20)}」`, fix: '換成真的內容，還沒有就先拿掉這一段' }); return out;
    },
    contrast(list) {
      const out = [], done = new Set(); for (const e of list) { if (e.closest('svg,[aria-hidden=true],[disabled],[inert]') || e.disabled || !seen(e)) continue; const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(); if (!t || e.offsetWidth < 2) continue; const s = getComputedStyle(e); if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || s.color.endsWith(', 0)')) continue; const bg = under(e); if (!bg) continue; const fg = over(rgba(s.color), bg), px = parseFloat(s.fontSize), big = px >= 24 || px >= 18.66 && +s.fontWeight >= 700, k = ratio(fg, bg), need = big ? 3 : 4.5, key = s.color + bg; if (k + .02 < need && !done.has(key)) { done.add(key); out.push({ e, got: `對比 ${k.toFixed(1)}:1，「${t.slice(0, 14)}」`, fix: `至少 ${need}:1；把字調深或把底調淺` }); } } return out;
    },
    overflow(list) {
      const W = document.documentElement.clientWidth, over = document.documentElement.scrollWidth - W; if (over <= 1) return []; const bad = list.filter(e => seen(e) && e.getBoundingClientRect().right > W + 1 && getComputedStyle(e).position !== 'fixed'), root = bad.filter(e => !bad.some(p => p !== e && p.contains(e) && Math.abs(p.getBoundingClientRect().right - e.getBoundingClientRect().right) < 1)).slice(0, 3);
      return (root.length ? root : [document.body]).map(e => ({ e, got: `${W}px 寬時多出 ${Math.round(over)}px，要左右捲才看得完`, fix: '這一塊的固定寬度改成 max-width:100%，並排的改成會換行；元件寫 max-width:none 撐滿欄位' }));
    },
    nested(list) {
      const card = e => { if (/^(button|a|input|textarea|select|label|li|td|th|tr|img|svg|dialog)$/.test(e.localName) || e.matches('[role=button],[popover],[role=radiogroup],[role=tablist]')) return false; const r = e.getBoundingClientRect(); if (r.width < 140 || r.height < 90) return false; const s = getComputedStyle(e), glass = e.localName.startsWith('curio-') && e.classList.contains('pane'); return glass || parseFloat(s.borderTopLeftRadius) >= 6 && (s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 && !/, 0\)$/.test(s.borderTopColor)) && s.display !== 'inline'; };
      // 元件裡面自己怎麼排不管，只看頁面組出來的層次
      const out = []; for (const e of list) { if (e.getRootNode() !== document || !seen(e) || !card(e)) continue; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (card(p)) { const own = e.localName.startsWith('curio-'); out.push({ e, got: `卡片裡又包一層卡片（外層 ${name(p)}）`, fix: own ? '標籤加 plain，拿掉元件自己的玻璃底' : '拿掉裡面那層的框與陰影，用間距分組' }); break; } } return out;
    },
    heading() {
      const H = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].filter(seen).map(e => [e, +e.getAttribute('aria-level') || +e.localName[1] || 2]), out = []; if (H.length && H[0][1] !== 1) out.push({ e: H[0][0], got: `第一個標題是第 ${H[0][1]} 級`, fix: '整頁的標題用 h1' }); if (H.filter(h => h[1] === 1).length > 1) out.push({ e: H.filter(h => h[1] === 1)[1][0], got: '有兩個以上的 h1', fix: '只留一個，其他改成 h2' });
      H.forEach(([e, n], i) => { if (i && n > H[i - 1][1] + 1) out.push({ e, got: `從 h${H[i - 1][1]} 直接跳到 h${n}：「${e.textContent.trim().slice(0, 14)}」`, fix: `改成 h${H[i - 1][1] + 1}，大小用 CSS 調` }); }); return out;
    },
    loud(list) { const L = list.filter(e => e.getRootNode() === document && e.localName.startsWith('curio-') && LOUD.has(e.localName.slice(6))); return L.length > 2 ? [{ e: L[2], got: `有 ${L.length} 個搶眼的特效：${L.map(e => e.localName.slice(6)).join('、')}`, fix: '留一兩個當主角，其他拿掉或換成安靜的元件' }] : []; },
    // 正在處理而暫時不能按的不算
    mute(list) {
      const page = list.filter(e => e.getRootNode() === document && seen(e)), told = e => (e.getAttribute('aria-describedby') || '').split(/\s+/).some(id => { const n = id && document.getElementById(id); return n && seen(n) && n.textContent.trim(); }), busy = e => e.matches('[aria-busy=true],[busy]') || !!e.closest('[aria-busy=true]');
      return page.filter(e => !busy(e) && (e.localName.startsWith('curio-') ? e.hasAttribute('disabled') && !e.getAttribute('why')?.trim() : e.matches('button:disabled') && !told(e))).map(e => ({ e, got: `停用了，卻沒說為什麼：「${(e.getAttribute('label') || e.textContent).trim().slice(0, 14)}」`, fix: e.localName.startsWith('curio-') ? '加 why="原因和怎麼解除"；只是還沒填完就不要停用，按了再指出哪裡要改' : '旁邊寫原因並用 aria-describedby 連起來；只是還沒填完就不要停用；沒有權限就不要顯示' }));
    },
    // 一整排都只有字才算；單獨一顆次要的文字按鈕是常見做法
    flat(list) {
      const out = [], plain = b => { const s = getComputedStyle(b); return b.textContent.trim() && b.children.length < 2 && rgba(s.backgroundColor)[3] < .03 && s.backgroundImage === 'none' && (parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) === 0 || rgba(s.borderBottomColor)[3] < .03) && s.boxShadow === 'none' && !s.textDecorationLine.includes('underline'); };
      for (const p of new Set(list.filter(e => e.getRootNode() === document && e.matches('button,[role=button],[role=tab]') && seen(e)).map(e => e.parentElement))) { const B = [...p.children].filter(e => e.matches('button,[role=button],[role=tab]') && seen(e)), r = getComputedStyle(p); if (B.length < 3 || rgba(r.backgroundColor)[3] >= .03 || parseFloat(r.borderBottomWidth) > 0) continue; if (B.filter(plain).length >= B.length - 1) out.push({ e: p, got: `一排 ${B.length} 顆按鈕都只有字：${B.slice(0, 3).map(b => `「${b.textContent.trim().slice(0, 6)}」`).join('')}`, fix: '導覽放進一條有底色的凹槽，選中的浮起來；篩選做成有框的小牌' }); } return out;
    },
    save(list) {
      const out = []; for (const f of list.filter(e => e.getRootNode() === document && e.matches('form,[data-form]'))) { const has = s => [...f.querySelectorAll(s)].filter(seen), go = has('button[type=submit],button:not([type]),input[type=submit],curio-button[type=submit],curio-submit,curio-dirtybar')[0], now = has('curio-switch,curio-segment,curio-savestate,[role=switch]')[0]; if (go && now) out.push({ e: now, got: `「${(now.getAttribute('label') || now.textContent || now.localName).trim().slice(0, 14)}」看起來改了就存，這張表單卻要按「${(go.textContent || go.getAttribute('label') || '儲存').trim().slice(0, 10)}」`, fix: '要按鈕存就換成 curio-check 或 curio-radio；要自動存就移到這張表單外面，自成一區' }); } return out;
    },
    // 同一種區塊上下排在一起，間距要一樣；差到兩倍以上的是分組用的大小間距，不算
    even() {
      const out = [], main = p => /^(main|body)$/.test(p.localName), kind = (e, p) => main(p) && e.offsetHeight >= 80 && !/^(h\d|p)$/.test(e.localName) ? '段' : e.localName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\s+/)[0] : '');
      for (const p of new Set([...document.querySelectorAll('body *')].map(e => e.parentElement))) {
        if (p.closest('svg,table')) continue; const L = [...p.children].filter(e => !/^(script|style|template|br|option)$/.test(e.localName) && seen(e) && !/absolute|fixed/.test(getComputedStyle(e).position)); let run = [];
        const end = () => { if (run.length > 1) { const vote = run.map(a => run.filter(b => Math.abs(a.gap - b.gap) < 1).length), most = run[vote.indexOf(Math.max(...vote))].gap; for (const { e, gap } of run) { const big = Math.max(gap, most), small = Math.min(gap, most); if (big - small >= 1 && small > 0 && big / small < 2) out.push({ e, got: `這一段跟上一段隔 ${+gap.toFixed(1)}px，同一層的其他段是 ${+most.toFixed(1)}px，差 ${+(big - small).toFixed(1)}px`, fix: '同一層用同一個間距，寫在外層的 gap；真的要分組，組間至少是組內的兩倍' }); } } run = []; };
        for (let i = 1; i < L.length; i++) { const a = L[i - 1].getBoundingClientRect(), b = L[i].getBoundingClientRect(), gap = b.top - a.bottom; if (/^(h\d|p)$/.test(L[i].localName) || kind(L[i], p) !== kind(L[i - 1], p) || gap < -1) { end(); continue; } run.push({ e: L[i], gap }); }
        end();
      }
      return out.slice(0, 6);
    },
    // 上下排的幾塊，看得見的左緣差 1 到 3px 就是沒對準；差更多的是縮排或內距，不猜
    align() {
      const auto = e => e.computedStyleMap?.().get('margin-left')?.toString() === 'auto', mid = /center|end|right|around|evenly/;
      const frame = (e, s) => /^(img|video|canvas|svg|picture|iframe|input|textarea|select|hr)$/.test(e.localName) || rgba(s.backgroundColor)[3] >= .03 || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== 'none' && rgba(s.borderLeftColor)[3] >= .03;
      // 有外框的看外框，沒有的往裡找最左邊的字或圖；置中、靠右、另外定位的不算，元件裡面自己怎麼排也不管
      const edge = e => {
        const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!seen(e) || r.width < 2 || r.height < 2 || /absolute|fixed/.test(s.position) || s.transform !== 'none' || auto(e)) return null; if (frame(e, s)) return r.left; if (e.localName.startsWith('curio-')) return null;
        if (mid.test(s.textAlign) || /flex|grid/.test(s.display) && (mid.test(s.justifyContent) || mid.test(s.justifyItems))) return null; const out = [];
        for (const n of [...(e.shadowRoot || e).childNodes].flatMap(n => n.localName === 'slot' && n.assignedNodes().length ? n.assignedNodes() : n)) { if (n.nodeType === 3 && n.data.trim()) { const R = document.createRange(); R.selectNodeContents(n); out.push(...[...R.getClientRects()].filter(b => b.width > 1).map(b => b.left)); } else if (n.nodeType === 1 && !/^(style|script|template)$/.test(n.localName)) { const x = edge(n); if (x !== null) out.push(x); } }
        return out.length ? Math.min(...out) : null;
      };
      const out = []; for (const p of new Set([...document.querySelectorAll('body, body *')])) {
        if (p.closest('svg,table') || p.localName.startsWith('curio-') || !seen(p)) continue; const L = [...p.children].filter(e => !/^(script|style|template|br|option)$/.test(e.localName) && seen(e)).map(e => ({ e, r: e.getBoundingClientRect(), x: edge(e) })).filter(a => a.x !== null), S = L.filter((a, i) => (!i || a.r.top >= L[i - 1].r.bottom - 1) && (i === L.length - 1 || L[i + 1].r.top >= a.r.bottom - 1)); if (S.length < 2) continue;
        const vote = S.map(a => S.filter(b => Math.abs(a.x - b.x) < 1).length), most = S[vote.indexOf(Math.max(...vote))].x; for (const { e, x } of S) { const d = Math.abs(x - most); if (d >= 1 && d <= 3) out.push({ e, got: `左緣跟同一欄的其他塊差 ${+d.toFixed(1)}px`, fix: '看得見外框的，外框對齊；看不見外框的，字或圖示對齊，底色往外延伸' }); }
      }
      return out.slice(0, 6);
    },
    // 選單、提示小框是 popover，不算；自己在同一個框裡問的也不算
    stack(list) {
      const box = e => e.localName === 'dialog' || /^curio-(dialog|sheet|drawer)$/.test(e.localName), out = []; for (const e of list) { if (!box(e) || e.localName === 'dialog' && e.getRootNode() instanceof ShadowRoot && box(e.getRootNode().host)) continue; for (let p = up(e); p; p = up(p)) if (box(p)) { out.push({ e, got: `對話框裡又有一個對話框（外層 ${name(p)}）`, fix: '需要下一步時在同一個框裡換頁，左上角可以返回：每一頁寫 data-page="標題"，按鈕寫 data-go="標題"' }); break; } }
      return out;
    },
    stop(list) { return list.filter(e => e.matches('h1,h2,h3,h4,h5,h6,[role=heading]') && seen(e) && getComputedStyle(e).textAlign === 'center' && /[。．]$/.test(e.textContent.trim())).map(e => ({ e, got: `置中的標題結尾有句號：「${e.textContent.trim().slice(-14)}」`, fix: '拿掉句號，看起來才會在正中間；問號與驚嘆號可以留' })); },
    // 頁面的字與圖表裡的字分開算，各自最多六種；40px 以上的展示大字不算。圖裡的字會跟著圖縮放，量的是實際顯示的大小
    sizes(list) {
      const kinds = [new Map(), new Map()], within = e => { for (let n = e; n; n = up(n)) if (n.localName.startsWith('curio-') && CHART.has(n.localName.slice(6))) return true; return false; };
      for (const e of list) { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(); if (!t || !seen(e)) continue; const r = e.getBoundingClientRect(), svg = e.closest('svg'); if (r.width < 2 || r.height < 2) continue; const m = svg && e.getScreenCTM?.(), px = Math.round(parseFloat(getComputedStyle(e).fontSize) * (m ? Math.hypot(m.a, m.b) : 1) * 10) / 10; if (px >= 40) continue; const K = kinds[+(!!svg || within(e))]; if (!K.has(px)) K.set(px, { e, t, n: 0 }); K.get(px).n++; }
      return kinds.flatMap((K, i) => K.size <= SIZES ? [] : [{ e: [...K.values()].sort((a, b) => a.n - b.n)[0].e, got: `${i ? '圖表裡' : '頁面上'}有 ${K.size} 種字級：${[...K].sort((a, b) => a[0] - b[0]).map(([px, { e, t, n }]) => `${px}px 用在 ${name(e).split(' > ').slice(-2).join(' > ')}「${t.slice(0, 8)}」${n > 1 ? `等 ${n} 處` : ''}`).join('；')}`, fix: `收到 ${SIZES} 種以內，都用整數：只差一兩 px 的併成同一種，要分輕重就用粗細和深淺` }]);
    },
    // 只看宣傳頁那種「一段一個標題、左右各半」；後台、文件和同一份清單裡的項目本來就該長一樣
    repeat() {
      if (document.querySelector('curio-sidebar,curio-datatable,main table,main aside,body > article,main > article')) return [];
      const media = n => { const r = n.getBoundingClientRect(), a = r.width * r.height, big = e => { const b = e.getBoundingClientRect(); return b.width * b.height >= a * .5; }; return n.textContent.trim().length < 40 && [n, ...n.querySelectorAll('*')].some(e => (/^(img|video|canvas|svg|picture|iframe)$/.test(e.localName) || e.localName.startsWith('curio-') || getComputedStyle(e).backgroundImage.includes('url(')) && big(e)); };
      const shape = s => { const W = s.getBoundingClientRect(); if (W.width < innerWidth * .6 || W.height < 160 || !s.querySelector('h1,h2')) return ''; for (let n = s, k = 0; n && k < 5; k++) { const C = [...n.children].filter(e => seen(e) && !/absolute|fixed/.test(getComputedStyle(e).position)); if (C.length === 1) { n = C[0]; continue; } if (C.length !== 2) return ''; const [a, b] = C.map(e => e.getBoundingClientRect()), both = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (both < Math.min(a.height, b.height) * .5 || Math.min(a.width, b.width) < W.width * .2) return ''; const [x, y] = a.left <= b.left ? C : [C[1], C[0]], m = [media(x), media(y)]; return m[0] === m[1] ? '' : m[0] ? '左圖右字' : '左字右圖'; } return ''; };
      const out = []; for (const p of new Set([...document.querySelectorAll('section,main > *,body > div > *')].map(e => e.parentElement))) { let run = []; const end = () => { if (run.length > 2) out.push({ e: run[2][0], got: `連續 ${run.length} 段都是${run[0][1]}`, fix: '第三段換成整寬的畫面、清單或只有文字' }); run = []; }; for (const e of p.children) { if (!seen(e) || /^(script|style|template|li)$/.test(e.localName)) continue; const k = shape(e); if (!k || run.length && run[0][1] !== k) end(); if (k) run.push([e, k]); } end(); } return out;
    }
  };
  const NAME = { sizes: '字級太多', stop: '標題句號', stack: '對話框疊對話框', even: '同一層的間距', align: '左緣沒對準', repeat: '同一種排法', focus: '焦點被蓋住', scroll: '捲動順不順', demo: '示範內容', contrast: '文字對比', overflow: '橫向捲動', nested: '卡片包卡片', heading: '標題層級', loud: '搶眼特效', mute: '停用原因', save: '存檔方式', flat: '看不出能按' };
  window.pageCheck = (only = Object.keys(CHECK)) => { const list = all(document.body); return only.flatMap(k => CHECK[k](list).map(({ e, got, fix }) => ({ rule: NAME[k], at: name(e), got, fix }))); };
  const frame = () => new Promise(requestAnimationFrame), line = (k, { e, got, fix }) => ({ rule: NAME[k], at: name(e), got, fix });
  const hit = (x, y) => { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const n = e.shadowRoot.elementFromPoint(x, y); if (!n || n === e) break; e = n; } return e; };
  // 平滑捲動會讓「聚焦後在哪裡」晚一點才知道，量的時候先關掉
  const still = async run => { const S = document.createElement('style'); S.textContent = '*{scroll-behavior:auto!important}'; document.head.append(S); try { return await run(); } finally { S.remove(); } };
  window.pageFocus = () => still(async () => {
    const out = new Map(), stuck = e => { for (let n = e; n; n = up(n)) { if (n.matches('dialog,[popover],[aria-modal=true]')) return null; if (/fixed|sticky/.test(getComputedStyle(n).position)) return n; } return null; };
    const holds = (a, b) => { for (let n = b; n; n = up(n)) if (n === a) return true; return false; }, solid = n => { const s = getComputedStyle(n); return rgba(s.backgroundColor)[3] >= .5 || s.backgroundImage !== 'none' || !!s.backdropFilter && s.backdropFilter !== 'none'; };
    const stops = all(document.body).filter(e => e.tabIndex >= 0 && !e.shadowRoot?.delegatesFocus && !e.disabled && seen(e) && !e.closest('[inert]')).slice(0, 300);
    // 往下走會被底列蓋住，往回走會被頂列蓋住，兩個方向都要走
    for (const list of [stops, [...stops].reverse()]) for (const e of list) {
      e.focus(); await frame(); let on = document.activeElement; while (on?.shadowRoot?.activeElement) on = on.shadowRoot.activeElement; if (on !== e || out.has(e)) continue;
      const r = e.getBoundingClientRect(), l = Math.max(0, r.left), t = Math.max(0, r.top), w = Math.min(innerWidth, r.right) - l, h = Math.min(innerHeight, r.bottom) - t; if (r.width < 4 || r.height < 4 || w < 1 || h < 1) continue;
      let by = null, clear = false; for (const i of [.05, .5, .95]) for (const j of [.05, .5, .95]) { if (clear) break; const p = hit(l + w * i, t + h * j), n = p && stuck(p); if (!n || holds(e, p) || holds(n, e) || !solid(n)) clear = true; else by = n; }
      if (!clear && by) out.set(e, { e, got: `用 Tab 走到「${(e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.localName).trim().slice(0, 14)}」時，整個被 ${name(by)} 蓋住`, fix: `捲動的那一層加 scroll-padding-block，頁尾也加一樣高的內距，都要大於那一列（現在高 ${Math.round(by.getBoundingClientRect().height)}px）` });
    }
    document.activeElement?.blur?.(); return [...out.values()].slice(0, 5).map(x => line('focus', x));
  });
  // 每秒捲 1,200px；超過 50ms 的格子多於 2% 才算
  window.pageScroll = ({ speed = 1200, most = 15000 } = {}) => still(async () => {
    const big = e => { const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * .5 && e.scrollHeight - e.clientHeight > 40 && /auto|scroll/.test(getComputedStyle(e).overflowY); };
    const root = document.scrollingElement, box = root.scrollHeight - root.clientHeight > 40 ? root : all(document.body).find(big); if (!box) return [];
    const end = box.scrollHeight - box.clientHeight, slow = []; let count = 0, was, start; box.scrollTop = 0; await frame(); start = was = await frame();
    while (was - start < most) { const now = await frame(); count++; if (now - was > 50) slow.push([box.scrollTop, now - was]); was = now; const y = (now - start) / 1000 * speed; box.scrollTop = Math.min(end, y); if (y >= end) break; }
    if (slow.length / count <= .02 || slow.length < 2) { box.scrollTop = 0; return []; }
    // 掉格最多的那一段：每一個畫面高算一段
    const tall = box.clientHeight, part = new Map(); for (const [y, ms] of slow) { const k = Math.floor(y / tall); part.set(k, (part.get(k) || 0) + ms); } const worst = [...part].sort((a, b) => b[1] - a[1])[0][0]; box.scrollTop = Math.min(end, (worst + .5) * tall); await frame();
    let e = hit(innerWidth / 2, innerHeight / 2) || document.body; for (let n = e; n && n !== document.body; n = up(n)) if (n.localName.startsWith('curio-') || /^(section|article|main|header|footer)$/.test(n.localName)) { e = n; break; }
    box.scrollTop = 0; return [line('scroll', { e, got: `捲動時 ${count} 格裡有 ${slow.length} 格超過 50ms，最慢 ${Math.round(Math.max(...slow.map(x => x[1])))}ms，集中在離頂端 ${Math.round(worst * tall)}px 到 ${Math.round((worst + 1) * tall)}px`, fix: '這一段先拿掉大面積模糊、陰影和跟著捲動算位置的程式，一次拿一樣再量一次' })];
  });
})();
