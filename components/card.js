// <curio-card heading="秋季陶藝展" note="10 月 18 日・二樓展廳" image="" href="">內文<button slot="actions">收藏</button></curio-card>  內容卡片；look 選款式（looks/card/），支援 media/image、badge、num、href（覆蓋整張卡片的連結，不巢狀互動元素）、selectable/selected（aria-pressed）、busy（骨架屏不跳動）、disabled；事件 change（detail: { selected, heading }）
(() => {
  const PLAIN = `.k{border:1px solid var(--ln);border-radius:12px;background:var(--pane);padding:16px;display:grid;gap:12px;box-shadow:var(--rim),var(--lift);transition:border-color .2s,transform .2s var(--ez)}
.k.on{border-color:var(--ac)}.k.off{color:var(--mu)}.med{border-radius:12px;overflow:hidden;aspect-ratio:16/9}.med img{width:100%;height:100%;object-fit:cover;display:block}
.hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:var(--mu)}.bd{padding:4px 8px;border-radius:99px;border:1px solid var(--ln);font-size:12px;line-height:1.25}
.tt{font-size:17px;font-weight:650;line-height:1.3}.hit{color:inherit;text-decoration:none;background:none;border:0;padding:0;text-align:start;font:inherit}.nt{font-size:13.5px;color:var(--mu)}.tx{font-size:14px;line-height:1.5}
.acts ::slotted(button){min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--ln);background:var(--sf2);color:var(--ink);font:inherit;cursor:pointer}
.k:has(.hit:focus-visible){outline:2px solid var(--ac);outline-offset:3px}
.sk i{border-radius:10px;background:linear-gradient(90deg,light-dark(rgb(18 28 56/.05),rgb(255 255 255/.06)),light-dark(rgb(18 28 56/.12),rgb(255 255 255/.14)),light-dark(rgb(18 28 56/.05),rgb(255 255 255/.06)));background-size:200% 100%;animation:curio-cd-sk 1.4s ease-in-out infinite}`;
  const CHECK = 'm5 12 5 5L20 7';

  Curio.ui('card', {
    props: { heading: '秋季陶藝展', note: '10 月 18 日・本館二樓展廳', image: '', media: '', badge: '', num: '', href: '', selectable: false, selected: false, busy: false, disabled: false },
    css: `:host([look]){display:inline-block;width:100%;max-width:var(--w,320px);vertical-align:top}
:where(.k){--mx:0;--my:0;--px:50%;--py:50%;position:relative;display:grid;gap:12px;overflow:visible}
:where(.k) .deco,:where(.k) .deco2{position:absolute;inset:0;pointer-events:none}
:where(.k) .hd{position:relative;display:flex;align-items:center;justify-content:flex-end;gap:8px;min-height:24px;font-size:13px;line-height:1.3}
:where(.k) .num{margin-inline-end:auto;font-variant-numeric:tabular-nums}
:where(.k) .bd{display:inline-flex;align-items:center;padding:4px 8px;font-size:12px;line-height:1.4;white-space:nowrap}
:where(.k) .sel{display:inline-grid;place-items:center;width:22px;height:22px;flex:none}
:where(.k) .sel svg.i{width:14px;height:14px}
:where(.k) .med{position:relative;overflow:hidden;aspect-ratio:16/9}
:where(.k) .med img{width:100%;height:100%;object-fit:cover;display:block}
:where(.k) .bd-w{display:grid;gap:4px;min-width:0}
:where(.k) .tt{font-size:18px;line-height:1.3;font-weight:700;margin:0}
:where(.k) .hit{color:inherit;text-decoration:none;background:none;border:0;padding:0;font:inherit;text-align:start;cursor:pointer;display:inline;min-height:0}
:where(.k) .hit:focus{outline:0}
:where(.k.has-href) .hit::after,:where(.k.is-sel) .hit::after{content:"";position:absolute;inset:0;z-index:1}
:where(.k.off) .hit{cursor:not-allowed}
:where(.k) .nt{font-size:13.5px;line-height:1.45;margin:0}
:where(.k) .tx{font-size:14.5px;line-height:1.55;min-width:0}
:where(.k) .acts{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
:where(.k) .acts:empty{display:none}
:where(.k) .acts ::slotted(button),:where(.k) .acts ::slotted(a){min-height:44px;min-width:44px;padding:0 16px;font:inherit;font-size:14.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
:where(.k.busy) .hd,:where(.k.busy) .med,:where(.k.busy) .bd-w,:where(.k.busy) .acts{visibility:hidden}
:where(.k) .sk{position:absolute;inset:16px;display:grid;align-content:start;gap:12px;pointer-events:none}
:where(.k) .sk i{display:block;height:14px;border-radius:4px}
:where(.k) .sk i:first-child{height:38%;min-height:44px}
:where(.k) .sk i:nth-child(2){width:62%}
:where(.k) .sk i:nth-child(3){width:88%}
@keyframes curio-cd-sk{0%{background-position:200% 0}100%{background-position:-200% 0}}`,
    html: el => `${el.skin ? '' : `<style>${PLAIN}</style>`}<article class="k"><span class="deco" aria-hidden="true"></span><span class="deco2" aria-hidden="true"></span><div class="hd"><span class="num"></span><span class="bd" hidden></span><span class="sel" aria-hidden="true" hidden>${Curio.icon(CHECK)}</span></div><div class="med" hidden><img alt="" draggable="false"></div><div class="bd-w"><div class="tt"><span class="hit"></span></div><p class="nt" hidden></p><div class="tx"><slot></slot></div></div><div class="acts"><slot name="actions"></slot></div><div class="sk" aria-hidden="true" hidden><i></i><i></i><i></i></div></article>`,
    mount() {
      const k = this.$('.k');
      const actsSlot = this.$('slot[name=actions]');
      const syncActs = () => { this.$('.acts').hidden = actsSlot.assignedNodes().length === 0; };
      actsSlot.addEventListener('slotchange', syncActs);
      syncActs();
      k.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const r = k.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const rx = Curio.clamp((e.clientX - r.left) / r.width, 0, 1);
        const ry = Curio.clamp((e.clientY - r.top) / r.height, 0, 1);
        k.style.setProperty('--mx', (rx * 2 - 1).toFixed(3));
        k.style.setProperty('--my', (ry * 2 - 1).toFixed(3));
        k.style.setProperty('--px', (rx * 100).toFixed(1) + '%');
        k.style.setProperty('--py', (ry * 100).toFixed(1) + '%');
      }, { passive: true });
      k.addEventListener('pointerleave', () => {
        k.style.setProperty('--mx', '0'); k.style.setProperty('--my', '0');
        k.style.setProperty('--px', '50%'); k.style.setProperty('--py', '50%');
      });
      k.addEventListener('click', e => {
        const hit = e.target.closest('.hit');
        if (!hit || !this.p('selectable') || this.p('href')) return;
        if (this.p('disabled') || this.p('busy')) return;
        const next = !this.p('selected');
        if (next) this.setAttribute('selected', ''); else this.removeAttribute('selected');
        this.emit('change', { selected: next, heading: this.p('heading') });
      });
    },
    update() {
      const k = this.$('.k'), heading = this.p('heading'), note = this.p('note');
      const imgSrc = this.p('image') || this.p('media'), badge = this.p('badge'), num = this.p('num');
      const href = Curio.link(this.p('href')), selectable = this.p('selectable'), selected = this.p('selected');
      const busy = this.p('busy'), disabled = this.p('disabled');
      const mode = href ? 'href' : selectable ? 'sel' : 'plain';
      const wantTag = mode === 'href' ? 'A' : mode === 'sel' ? 'BUTTON' : 'SPAN';
      let hit = this.$('.hit');
      if (hit.tagName !== wantTag) {
        const focused = this.root.activeElement === hit;
        const next = document.createElement(wantTag.toLowerCase());
        next.className = 'hit';
        if (wantTag === 'BUTTON') next.type = 'button';
        hit.replaceWith(next); hit = next;
        if (focused && wantTag !== 'SPAN') hit.focus({ preventScroll: true });
      }
      hit.textContent = heading;
      if (mode === 'href') {
        if (disabled || busy) { hit.removeAttribute('href'); hit.setAttribute('aria-disabled', 'true'); hit.tabIndex = -1; }
        else { hit.setAttribute('href', href); hit.removeAttribute('aria-disabled'); hit.removeAttribute('tabindex'); }
        hit.removeAttribute('aria-pressed');
      } else if (mode === 'sel') {
        hit.disabled = disabled || busy;
        hit.setAttribute('aria-pressed', String(selected));
      }
      const numEl = this.$('.num'), bdEl = this.$('.bd'), selEl = this.$('.sel');
      numEl.textContent = num; numEl.hidden = !num;
      bdEl.textContent = badge; bdEl.hidden = !badge;
      selEl.hidden = !selectable;
      this.$('.hd').hidden = !num && !badge && !selectable;
      const med = this.$('.med'), img = this.$('.med img');
      med.hidden = !imgSrc;
      if (imgSrc) { if (img.getAttribute('src') !== imgSrc) { img.onerror = () => { med.hidden = true; }; img.setAttribute('src', imgSrc); } else if (img.complete && !img.naturalWidth) med.hidden = true; img.alt = heading; }
      else img.removeAttribute('src');
      const ntEl = this.$('.nt'); ntEl.textContent = note; ntEl.hidden = !note;
      const sk = this.$('.sk'); sk.hidden = !busy;
      for (const sec of [this.$('.hd'), med, this.$('.bd-w'), this.$('.acts')]) sec.inert = busy || disabled;
      k.setAttribute('aria-busy', String(busy));
      k.classList.toggle('has-href', mode === 'href');
      k.classList.toggle('is-sel', mode === 'sel');
      k.classList.toggle('on', selectable && selected);
      k.classList.toggle('busy', busy);
      k.classList.toggle('off', disabled);
      k.classList.toggle('no-med', !imgSrc);
    }
  });
})();
