// <curio-mentions label="留言內容" placeholder="輸入 @ 提及成員，或 # 標記主題" value="">  提及輸入；打 @ 或 # 在游標位置展開候選清單，方向鍵選取、中文組字期不觸發、退格整段刪除；事件 mention、change；el.items 換 @ 清單，el.data = { '@': […], '#': […] }
Curio.ui('mentions', {
  form: el => el.p('value'),
  props: { label: '留言內容', placeholder: '輸入 @ 提及成員，或 # 標記主題', value: '' },
  css: `:host{--w:380px}
.w{display:grid;gap:8px;position:relative}
.lbl{color:var(--mu);font-size:14px}
.box{position:relative}
textarea{width:100%;min-height:112px;padding:12px 16px;border:1px solid var(--ed);border-radius:12px;background:var(--sf);color:var(--ink);font:inherit;line-height:1.6;resize:vertical}
textarea:focus-visible{border-color:var(--ac);outline-offset:1px}
.mirror{position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:break-word;box-sizing:border-box}
.pop{padding:8px;min-width:190px;max-width:min(260px,calc(100vw - 16px));max-height:220px;overflow-y:auto}
.opt{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--ink);text-align:start}
.opt .sy{color:var(--ac);font-weight:700}
.opt.at,.opt:hover{background:var(--sf2)}
.empty{padding:12px 12px;color:var(--mu);font-size:14px}
.tags{display:flex;flex-wrap:wrap;gap:8px;min-height:24px}
.tag{display:inline-flex;align-items:center;padding:4px 8px;border-radius:99px;background:var(--sf2);border:1px solid var(--ln);font-size:13px;color:var(--ink);line-height:1.25}
.st{display:block;min-height:21px;font-size:14px;color:var(--mu)}`,
  html: () => `<div class="w">
    <label class="lbl" for="mt-ta"></label>
    <div class="box">
      <textarea id="mt-ta" autocomplete="off" aria-autocomplete="list"></textarea>
    </div>
    <div class="tags" role="group" aria-label="已提及項目"></div>
    <small class="st" role="status" aria-live="polite"></small>
  </div>
  <div class="mirror" aria-hidden="true"></div>
  <div class="pop" popover="manual" role="listbox" aria-label="提及候選清單"></div>`,
  mount() {
    const dataMap = () => {
      if (this.data && typeof this.data === 'object') {
        return {
          '@': Array.isArray(this.data['@']) ? this.data['@'].map(String) : [],
          '#': Array.isArray(this.data['#']) ? this.data['#'].map(String) : []
        };
      }
      return {
        '@': Array.isArray(this.items) ? this.items.map(String) : ['林小安', '陳柏宇', '張語晨', '黃子謙', '吳品妤'],
        '#': ['介面規範', '無障礙', '效能改善', '版本規劃', '問題回報']
      };
    };

    const lbl = this.$('.lbl'), ta = this.$('textarea'), mirror = this.$('.mirror');
    const pop = this.$('.pop'), tagsEl = this.$('.tags'), st = this.$('.st');
    const esc = Curio.esc;

    let composing = false, active = null, hi = 0, filtered = [], editing = false;

    const allKnown = () => {
      const d = dataMap();
      const out = [];
      for (const trig of ['@', '#']) {
        for (const name of d[trig]) out.push(`${trig}${name}`);
      }
      return out.sort((a, b) => b.length - a.length);
    };

    const parseMentions = text => {
      const found = [];
      for (const token of allKnown()) {
        if (text.includes(token)) found.push(token);
      }
      return found;
    };

    const renderTags = () => {
      const found = parseMentions(ta.value);
      tagsEl.innerHTML = found.map(t => `<span class="tag">${esc(t)}</span>`).join('');
    };

    const caretCoords = pos => {
      const cs = getComputedStyle(ta);
      mirror.style.width = ta.clientWidth + 'px';
      mirror.style.font = cs.font;
      mirror.style.lineHeight = cs.lineHeight;
      mirror.style.padding = cs.padding;
      mirror.style.border = cs.border;
      mirror.textContent = ta.value.slice(0, pos);
      const span = document.createElement('span');
      span.textContent = ta.value.slice(pos) || '.';
      mirror.append(span);
      const r = ta.getBoundingClientRect();
      const left = r.left + span.offsetLeft - ta.scrollLeft;
      const top = r.top + span.offsetTop - ta.scrollTop + parseFloat(cs.lineHeight || 22);
      return { left, top };
    };

    const hidePop = () => {
      active = null;
      if (pop.matches(':popover-open')) pop.hidePopover();
    };

    const placePop = pos => {
      if (!pop.matches(':popover-open')) pop.showPopover();
      const c = caretCoords(pos);
      const w = pop.offsetWidth || 200;
      const h = pop.offsetHeight || 120;
      const left = Curio.clamp(c.left, 8, innerWidth - w - 8);
      const top = c.top + h + 8 < innerHeight ? c.top + 4 : Math.max(8, c.top - h - 28);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      Curio.grow(pop, c.left, top >= c.top);
    };

    const renderPop = () => {
      if (!active) return;
      const pool = dataMap()[active.trig] || [];
      const q = active.query.toLowerCase();
      filtered = pool.filter(x => !q || x.toLowerCase().includes(q));
      hi = Curio.clamp(hi, 0, Math.max(0, filtered.length - 1));
      pop.innerHTML = filtered.length
        ? filtered.map((name, i) => `<button type="button" role="option" class="opt${i === hi ? ' at' : ''}" aria-selected="${i === hi}" data-i="${i}"><span class="sy">${esc(active.trig)}</span><span>${esc(name)}</span></button>`).join('')
        : `<div class="empty">沒有符合的項目</div>`;
      placePop(active.start);
    };

    const detect = () => {
      if (composing) return;
      const pos = ta.selectionStart ?? 0;
      const before = ta.value.slice(0, pos);
      // 前面是英數字就當成電子郵件或網址；中文字後面可以直接接 @
      const match = before.match(/(^|[^\w@#])([@#])([^\s@#]*)$/);
      if (!match) { hidePop(); return; }
      active = { trig: match[2], start: pos - match[2].length - match[3].length, end: pos, query: match[3] };
      hi = 0;
      renderPop();
    };

    const insertItem = name => {
      if (!active) return;
      const token = `${active.trig}${name} `;
      const head = ta.value.slice(0, active.start);
      const tail = ta.value.slice(active.end);
      ta.value = head + token + tail;
      const nextPos = head.length + token.length;
      ta.setSelectionRange(nextPos, nextPos);
      this.setAttribute('value', ta.value);
      const trig = active.trig;
      hidePop();
      renderTags();
      st.textContent = `已加入 ${trig}${name}`;
      ta.focus({ preventScroll: true });
      this.emit('mention', { trigger: trig, item: name, value: ta.value });
      this.emit('change', { value: ta.value, mentions: parseMentions(ta.value) });
    };

    const deleteWholeMention = e => {
      if (ta.selectionStart !== ta.selectionEnd) return false;
      const pos = ta.selectionStart;
      const val = ta.value;
      const tokens = allKnown();
      if (e.key === 'Backspace') {
        const left = val.slice(0, pos);
        for (const tok of tokens) {
          for (const end of [tok + ' ', tok]) {
            if (left.endsWith(end)) {
              e.preventDefault();
              const next = left.slice(0, left.length - end.length) + val.slice(pos);
              ta.value = next;
              const p = left.length - end.length;
              ta.setSelectionRange(p, p);
              this.setAttribute('value', next);
              renderTags();
              hidePop();
              st.textContent = `已移除 ${tok}`;
              this.emit('change', { value: next, mentions: parseMentions(next) });
              return true;
            }
          }
        }
      } else if (e.key === 'Delete') {
        const right = val.slice(pos);
        for (const tok of tokens) {
          for (const start of [tok + ' ', tok]) {
            if (right.startsWith(start)) {
              e.preventDefault();
              const next = val.slice(0, pos) + right.slice(start.length);
              ta.value = next;
              ta.setSelectionRange(pos, pos);
              this.setAttribute('value', next);
              renderTags();
              hidePop();
              st.textContent = `已移除 ${tok}`;
              this.emit('change', { value: next, mentions: parseMentions(next) });
              return true;
            }
          }
        }
      }
      return false;
    };

    ta.addEventListener('compositionstart', () => { composing = true; hidePop(); });
    ta.addEventListener('compositionend', () => { composing = false; detect(); renderTags(); });
    this.listen(ta, 'focusin', () => { editing = true; });
    this.listen(ta, 'focusout', e => {
      if (!pop.contains(e.relatedTarget)) { editing = false; hidePop(); }
    });
    ta.oninput = () => {
      editing = true;
      this.setAttribute('value', ta.value);
      renderTags();
      if (!composing) detect();
      this.emit('change', { value: ta.value, mentions: parseMentions(ta.value) });
    };
    ta.onkeydown = e => {
      if (Curio.typing(e) || composing) return;
      if (pop.matches(':popover-open') && active) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (filtered.length) {
            hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
            renderPop();
          }
          return;
        }
        if ((e.key === 'Enter' || e.key === 'Tab') && filtered.length) {
          e.preventDefault();
          insertItem(filtered[hi]);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          hidePop();
          return;
        }
      }
      if (e.key === 'Backspace' || e.key === 'Delete') deleteWholeMention(e);
    };

    pop.onpointerdown = e => e.preventDefault();
    pop.onclick = e => {
      const btn = e.target.closest('.opt');
      if (btn) insertItem(filtered[+btn.dataset.i]);
    };

    this.listen(window, 'scroll', () => { if (active) placePop(active.start); }, { capture: true, passive: true });
    this.listen(window, 'resize', () => { if (active) placePop(active.start); }, { passive: true });

    const renderIdlePop = () => {
      const pool = dataMap()['@'] || [];
      pop.innerHTML = pool.length
        ? pool.map((name, i) => `<button type="button" role="option" class="opt${i === 0 ? ' at' : ''}" aria-selected="${i === 0}" data-i="${i}"><span class="sy">@</span><span>${esc(name)}</span></button>`).join('')
        : `<div class="empty">沒有符合的項目</div>`;
    };

    this.fill = v => { ta.value = v ?? ''; this.setAttribute('value', ta.value); this.sync(); };
    this.sync = () => {
      lbl.textContent = this.p('label');
      ta.placeholder = this.p('placeholder');
      if (!editing && this.root.activeElement !== ta) {
        ta.value = this.p('value');
      }
      renderTags();
      if (!pop.matches(':popover-open')) renderIdlePop();
    };
  },
  update() { this.sync(); }
});
