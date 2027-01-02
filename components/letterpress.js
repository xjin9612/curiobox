// <curio-letterpress text="河岸電影夜" color="#8c2f24">  活字排版；字盤裡的活字靠近就抬起，按一下印到紙上，也能整排重印；事件 print，detail.text；el.text 換文字（最多 8 個字）
Curio.ui('letterpress', {
  props: { text: '河岸電影夜', color: '#8c2f24' },
  css: `:host{--w:460px;container-type:inline-size}.p{position:relative;display:flex;justify-content:center;gap:4px;min-height:104px;padding:16px 16px;border-radius:12px;background:radial-gradient(120% 140% at 20% 0,#fbf6ea,#e9dfca);box-shadow:inset 0 0 26px rgb(120 90 50/.2),var(--lift)}.p span{flex:0 1 72px;display:grid;place-items:center;font:900 clamp(12px,calc((100cqi - 28px)/var(--n,5) - 4px),60px)/1 "Noto Serif TC","Songti TC","PMingLiU",Georgia,serif;color:var(--c);opacity:0;text-shadow:0 1px 0 rgb(255 255 255/.8),0 -1px 0 rgb(60 20 10/.3)}.p .on{opacity:var(--o);transform:rotate(var(--r)) translateY(var(--y))}
.t{display:flex;justify-content:center;gap:4px;margin-top:16px;padding:16px 12px 12px;border-radius:12px;background:linear-gradient(180deg,#2c211a,#46362a);box-shadow:inset 0 4px 12px rgb(0 0 0/.65),0 1px 0 rgb(255 255 255/.16)}
.t button{--h:0;position:relative;flex:0 1 54px;min-width:0;height:60px;padding:0;border:0;border-radius:4px;color:#23262b;font:900 clamp(12px,calc((100cqi - 24px)/var(--n,5) - 7px),32px)/1 "Noto Serif TC","Songti TC","PMingLiU",Georgia,serif;background:linear-gradient(150deg,#eef1f5,#aab1bc 55%,#8c94a1);transform:translateY(calc(var(--h)*-13px));box-shadow:inset 0 1px 0 #fff,inset 0 0 0 2px rgb(60 66 78/.24),0 2px 0 #6f7784,0 calc(2px + var(--h)*5px) 0 #646c79,0 calc(3px + var(--h)*11px) 0 #565d69,0 calc(6px + var(--h)*18px) 12px rgb(0 0 0/.55);transition:transform .16s var(--ez),box-shadow .16s var(--ez)}.t button i{display:block;font-style:normal;transform:scaleX(-1);text-shadow:0 1px 0 rgb(255 255 255/.7)}.t button:focus-visible{--h:1;outline-offset:4px}.t button:active{--h:0;transition-duration:.05s}
.f{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px}`,
  html: `<div class="p" role="img"></div><div class="t" role="group" aria-label="字盤"></div><div class="f"><small>按一個字，印一個字</small><button class="b q" type="button">整排重印</button></div>`,
  mount() {
    const T = [...String(this.text ?? this.p('text')).trim()].slice(0, 8), paper = this.$('.p'), tray = this.$('.t'), esc = Curio.esc, near = (n, f) => (Math.abs(Math.sin(n * 12.9)) * f);
    for (const e of [paper, tray]) e.style.setProperty('--n', Math.max(1, T.length)); paper.setAttribute('aria-label', T.join('') || '空白的紙'); paper.innerHTML = T.map(c => `<span aria-hidden="true">${esc(c)}</span>`).join(''); tray.innerHTML = T.map((c, i) => `<button type="button" data-i="${i}" aria-label="印「${esc(c)}」"><i aria-hidden="true">${esc(c)}</i></button>`).join('');
    const ink = [...paper.children], type = [...tray.children]; let round = 0;
    const stamp = i => {
      const s = ink[i]; if (!s) return; round++; s.style.setProperty('--o', .84 + near(round, .16)); s.style.setProperty('--r', `${near(round + i, 3) - 1.5}deg`); s.style.setProperty('--y', `${near(round * 3 + i, 4) - 2}px`); s.classList.add('on');
      Curio.move(s, [{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 160 }); Curio.move(paper, [{ transform: 'none' }, { transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 150 });
    };
    this.all = () => { ink.forEach(s => s.classList.remove('on')); T.forEach((_, i) => this.later(() => stamp(i), Curio.calm.matches ? 0 : 90 + i * 130)); };
    tray.onclick = e => { const b = e.target.closest('button'); if (!b) return; stamp(+b.dataset.i); navigator.vibrate?.(8); this.emit('print', { text: T[b.dataset.i] }); };
    tray.onpointermove = e => { if (e.pointerType === 'touch') return; type.forEach(b => { const r = b.getBoundingClientRect(); b.style.setProperty('--h', Math.exp(-(((e.clientX - r.left - r.width / 2) / 58) ** 2)).toFixed(2)); }); };
    tray.onpointerleave = () => type.forEach(b => b.style.removeProperty('--h'));
    this.$('.b').disabled = !T.length; this.$('.b').onclick = () => { this.all(); this.emit('print', { text: T.join('') }); }; this.all();
  },
  update() { if (this.shown !== undefined && this.shown !== this.p('text')) { this.shown = this.p('text'); this.redraw(); } this.shown = this.p('text'); this.$('.p').style.setProperty('--c', this.p('color')); }
});
