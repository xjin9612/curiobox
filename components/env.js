// <curio-env value="dev">  環境切換；切到正式環境時，整個外框變紅；事件 change，detail.value；el.items = [[值, 標籤, ''|'warn'|'danger', 說明], …]，danger 會變紅框並要按兩次；el.labels = { title, sql, run }；按執行發 run
(() => {
const DEF = [['dev', '開發', '', '隨便試，不影響任何人'], ['stage', '測試', 'warn', '測試資料，同事看得到'], ['prod', '正式', 'danger', '真的資料，改了就回不去']], now = el => { const L = el.items || DEF; return L.find(x => String(x[0]) === el.p('value')) || L[0] || []; };
Curio.ui('env', {
  solid: true,
  props: { value: 'dev' },
  css: `:host{--w:560px}.c{position:relative;min-height:214px;overflow:hidden;--e:var(--ed);padding:16px 16px}.c::after{content:"";position:absolute;inset:0;border:0 solid var(--e);border-radius:inherit;pointer-events:none;transition:border-width .25s var(--ez)}.stage{--e:#ffcf6b}.prod{--e:#ff5d52}.stage::after{border-width:4px}.prod::after{border-width:9px}
.h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}.h b{font-size:18px}.seg{display:flex;flex-wrap:wrap;max-width:100%;padding:4px;border-radius:12px;background:var(--sf2)}.seg button{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-height:44px;padding:0 12px;border:0;border-radius:8px;background:none}.seg [aria-checked=true]{background:var(--ink);color:var(--on)}.prod .seg [aria-checked=true]{background:var(--bad);color:#2b0705}.q{margin:16px 0 12px;padding:12px;border-radius:10px;background:var(--sf2);font:14px/1.5 ui-monospace,Consolas,monospace}.f .b{flex:none;max-width:60%;white-space:normal;padding-block:8px}.f{display:flex;align-items:center;justify-content:space-between;gap:12px}.prod .f .b{--ac:var(--bad)}.prod::after{box-shadow:inset 0 0 46px rgb(255 60 48/.5)}`,
  html: el => { const T = { title: '資料庫', sql: 'UPDATE orders SET paid = true', run: '執行', ...el.labels }, e = Curio.esc; return `<div class="card c"><div class="h"><b>${e(T.title)}</b><div class="seg" role="radiogroup" aria-label="環境">${(el.items || DEF).map(([v, t]) => `<button type="button" role="radio" data-v="${e(v)}">${e(t)}</button>`).join('')}</div></div><div class="q">${e(T.sql)}</div><div class="f"><small role="status"></small><button class="b" type="button"></button></div></div>`; },
  mount() {
    const all = this.$$('[role=radio]'), pick = i => { const b = all[(i + all.length) % all.length]; this.setAttribute('value', b.dataset.v); b.focus({ preventScroll: true }); this.emit('change', { value: b.dataset.v }); };
    all.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(i + d); } }; });
    // 正式環境要連按兩次，中間停太久就取消
    let armed = false; this.disarm = () => { armed = false; this.$('.b').textContent = this.labels?.run || '執行'; };
    Curio.steady(this.$('.b'), '再按一次確認'); this.$('.b').onclick = () => { if (now(this)[2] === 'danger' && !armed) { armed = true; this.$('.b').textContent = '再按一次確認'; return this.later(() => this.disarm(), 3000); } this.disarm(); if (!this.items) this.$('small').textContent = '示範而已，沒有真的執行'; this.emit('run', { value: now(this)[0] }); };
  },
  update() { const [v0, , tone, note] = now(this), v = String(v0); this.$('.c').className = 'card c ' + ({ warn: 'stage', danger: 'prod' }[tone] || ''); this.$$('[role=radio]').forEach(b => { const on = b.dataset.v === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); this.disarm(); this.$('small').textContent = note || ''; }
});
})();
