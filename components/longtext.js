// <curio-longtext limit="120">  多行文字；高度跟著內容長，快到上限才出現計數；事件 change
Curio.ui('longtext', {
  form: el => el.$('textarea').value,
  props: { limit: 120, label: '自我介紹', value: '平常在河邊教陶藝，週末帶孩子捏碗。最近學著燒柴窯，希望每個杯子都拿得順手。' },
  css: `label{display:block;font-weight:600;margin-bottom:8px}textarea{display:block;width:100%;min-height:56px;max-height:150px;padding:16px 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);resize:none;overflow:auto;line-height:1.6}textarea:focus{outline:3px solid var(--ac);outline-offset:1px}small{display:flex;justify-content:flex-end;min-height:26px;padding-top:4px}.no{color:var(--bad);font-weight:600}`,
  html: `<label for="i"></label><textarea id="i" rows="1"></textarea><small class="num" role="status"></small>`,
  mount() { const t = this.$('textarea'); t.value = this.p('value'); this.fill = v => { t.value = v ?? ''; this.fit(); }; this.flaw = () => { const over = [...t.value].length - this.p('limit'); return over > 0 ? `超過 ${over} 個字` : ''; }; this.fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px'; const n = [...t.value].length, l = this.p('limit'), left = l - n; this.$('small').textContent = left < 0 ? `超過 ${-left} 個字` : left <= l * .2 ? `還能寫 ${left} 個字` : ''; this.$('small').classList.toggle('no', left < 0); t.setAttribute('aria-invalid', left < 0); }; t.oninput = () => { this.fit(); this.emit('change', { value: t.value }); }; const ro = new ResizeObserver(() => { if (this.clientWidth !== this.wide) { this.wide = this.clientWidth; this.fit(); } }); ro.observe(this); this.ends.push(() => ro.disconnect()); },
  update() { this.$('label').textContent = this.p('label'); this.fit(); }
});
