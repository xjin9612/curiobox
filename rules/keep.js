// 列出一頁的內容，給改版前後比對用：pageFacts() → { texts, links, fields, charts }，只讀不改
// texts 一段一筆：text 是整段字，不同標籤之間隔兩個空白；near 是旁邊的字（看得出數字是誰的），cell 是表格的 [列名, 欄名]
// state 是 seen（看得到）、shut（要點開才看得到）、said（只有報讀文字或滑過的提示）
(() => {
  const SKIP = /^(style|script|template|noscript|head)$/, kids = n => [...(n.shadowRoot || n).childNodes].flatMap(c => c.localName === 'slot' && c.assignedNodes().length ? c.assignedNodes() : c);
  const up = n => n.assignedSlot || n.parentNode || n.host, clean = t => t.replace(/\s+/g, ' ').trim();
  const state = e => { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return 'shut'; const r = e.getBoundingClientRect(); return r.width < 2 || r.height < 2 ? 'said' : 'seen'; };
  window.pageFacts = () => {
    const B = new Map(), texts = [], links = [], fields = []; let charts = 0;
    // 同一個區塊裡的行內文字接成一段，數字和單位拆成兩個標籤也算同一段
    const flow = e => { let n = e; while (n.parentNode && !(n.parentNode instanceof ShadowRoot) && /^(inline|contents)$/.test(getComputedStyle(n).display)) n = up(n); return n; };
    const add = (block, e, text) => { const k = state(e), list = B.get(block) || B.set(block, []).get(block), last = list.at(-1); if (last?.state === k) last.text += '  ' + text; else list.push({ text, state: k }); };
    const say = (e, text) => { if (text && /[\p{L}\p{N}]/u.test(text)) texts.push({ text: clean(text), near: [clean(e.parentElement?.textContent || '').slice(0, 80)], cell: null, state: 'said' }); };
    (function go(n) {
      for (const c of kids(n)) {
        if (c.nodeType === 3) { const t = clean(c.data), e = c.parentElement || c.parentNode.host; if (t) add(flow(e), e, t); continue; }
        if (c.nodeType !== 1 || SKIP.test(c.localName)) continue;
        const r = c.getBoundingClientRect(); if (c.localName === 'canvas' && r.width > 60 || c.localName === 'svg' && r.width > 60 && c.querySelectorAll('path,rect,circle,line,polyline,polygon').length > 2) charts++;
        if (c.matches('a[href]') && !/^(#|javascript:)/.test(c.getAttribute('href'))) links.push({ href: c.getAttribute('href'), text: clean(c.textContent).slice(0, 40), state: state(c) });
        const own = c.localName.startsWith('curio-'); if (c.matches('input:not([type=hidden],[type=submit],[type=button]),select,textarea') && !c.getRootNode().host || own && c.hasAttribute('name')) {
          const label = clean([...(c.labels || [])].map(l => l.textContent).join(' ') || c.getAttribute('label') || c.getAttribute('aria-label') || c.getAttribute('placeholder') || ''); fields.push({ name: c.getAttribute('name') || '', label: label.slice(0, 40), type: own ? c.localName : c.type, value: /^(radio|checkbox)$/.test(c.type) ? c.value : '', state: state(c) });
        }
        for (const k of ['aria-label', 'title', 'alt']) say(c, c.getAttribute(k)); if (c.localName === 'title' && c.namespaceURI.endsWith('svg')) { say(c, c.textContent); continue; }
        go(c);
      }
    })(document.body);
    const blocks = [...B], holds = (a, b) => { for (let n = b; n; n = up(n)) if (n === a) return true; return false; }, word = t => /\p{L}{2,}|\p{Script=Han}/u.test(t);
    for (const [e, list] of blocks) {
      const td = e.closest?.('td,th'), tr = td?.parentElement, table = td?.closest('table'), head = table?.tHead?.rows[0] || table?.rows[0];
      const cell = td && head && tr !== head ? [clean(tr.cells[0].textContent), clean(head.cells[td.cellIndex]?.textContent || '')] : null, near = [];
      // 往外找，直到旁邊有字為止；一大塊就不算「旁邊」
      for (let n = e, k = 0; n && n !== document.body && k < 5 && !near.length; n = up(n), k++) { const L = blocks.filter(([b]) => b !== e && holds(n, b)); if (L.length > 12) break; near.push(...L.flatMap(([, x]) => x.map(y => y.text)).filter(word)); }
      for (const { text, state } of list) texts.push({ text, near: near.slice(0, 12).map(t => t.slice(0, 60)), cell, state });
    }
    return { texts, links, fields, charts };
  };
})();
