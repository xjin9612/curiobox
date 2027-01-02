// <curio-feedback label="這個回答有幫助嗎？">  有沒有幫助；選「有」就收下，選「沒有」才展開原因；el.items = [原因, …]
// 可把 el.save 設成非同步函式，收到 { helpful, reasons, note }，丟出錯誤就退回並說明原因；事件 change（detail.helpful）、send
Curio.ui('feedback', {
  props: { label: '這個回答有幫助嗎？', placeholder: '想補充什麼都可以寫（選填）' },
  css: `.t{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}.t p{flex:1;min-width:120px;font-weight:600}.p{display:flex;gap:8px}.p button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);white-space:nowrap;transition:background-color .16s,border-color .16s,color .16s}@media(hover:hover){.p button:hover:not([aria-pressed=true]){background:var(--sf2)}}.p svg.i{transition:rotate .18s var(--ez),fill .16s}.p [aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on)}.p [aria-pressed=true] svg.i{fill:color-mix(in srgb,currentColor 24%,transparent)}.p .y[aria-pressed=true] svg.i{rotate:-10deg}.p .n[aria-pressed=true] svg.i{rotate:10deg}
.m{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .26s var(--ez),visibility .26s}.on .m{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .26s var(--ez);margin-bottom:-20px}.m>div{overflow:hidden;min-height:0;margin:0 -12px;padding:0 12px}.c{display:flex;flex-wrap:wrap;gap:8px;min-width:0;margin:0;padding:16px 0 12px;border:0}.c label{position:relative;max-width:100%}.c input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.c span{display:flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid var(--ln);border-radius:22px;background:var(--sf);font-size:15px;line-height:1.3;transition:background-color .16s,border-color .16s}.c input:checked+span{background:color-mix(in srgb,var(--tint) 26%,transparent);border-color:var(--ed)}.c input:focus-visible+span{outline:2px solid var(--ac);outline-offset:1px}
textarea{display:block;width:100%;min-height:72px;padding:12px;border:1px solid var(--ln);border-radius:12px;background:color-mix(in srgb,var(--well) 20%,transparent);resize:vertical}textarea:focus-visible{outline-offset:-2px}.r{display:flex;align-items:center;gap:12px;padding:12px 0 20px}.r small{flex:1}.r .b{flex:none}.s{display:block}.s:not(:empty){margin-top:12px}.s.bad{color:var(--bad)}.s .b{min-height:44px;margin-inline-start:8px;padding:0 12px;font-size:14px}`,
  html: `<div class="w"><div class="t"><p id="q"></p><div class="p" role="group" aria-labelledby="q"><button class="y" type="button" aria-pressed="false">${Curio.icon('M7 11v9H4v-9zM7 11l4-7c1.700 0 2.600 1 2.600 2.500V10H18a2 2 0 0 1 2 2.300l-1.100 6A2 2 0 0 1 17 20H7')}有</button><button class="n" type="button" aria-pressed="false" aria-expanded="false" aria-controls="m">${Curio.icon('M7 13V4H4v9zM7 13l4 7c1.700 0 2.600-1 2.600-2.500V14H18a2 2 0 0 0 2-2.300l-1.100-6A2 2 0 0 0 17 4H7')}沒有</button></div></div><div class="m" id="m"><div><fieldset class="c" aria-label="哪裡不好，可以選好幾個"></fieldset><textarea aria-label="補充說明"></textarea><div class="r"><small>可以選好幾個</small><button class="b send" type="button">送出</button></div></div></div><small class="s" role="status"></small></div>`,
  mount() {
    const w = this.$('.w'), y = this.$('.y'), n = this.$('.n'), s = this.$('.s'), send = this.$('.send'), t = this.$('textarea'), box = this.$('.c'), R = this.items || ['內容不正確', '沒有回答到問題', '太長了', '語氣不對']; let now = null, turn = 0;
    box.innerHTML = R.map(r => `<label><input type="checkbox" value="${Curio.esc(r)}"><span>${Curio.esc(r)}</span></label>`).join(''); box.hidden = !R.length; Curio.steady(send, '正在送出');
    const show = (v, open) => { now = v; y.setAttribute('aria-pressed', v === true); n.setAttribute('aria-pressed', v === false); w.classList.toggle('on', open); n.setAttribute('aria-expanded', open); };
    const tell = (text, bad = false) => { s.textContent = text; s.classList.toggle('bad', bad); }, more = (text, fn) => { const b = document.createElement('button'); b.className = 'b q'; b.type = 'button'; b.textContent = text; b.onclick = fn; s.append(b); return b; };
    const ready = () => { send.disabled = false; send.textContent = '送出'; }, clear = () => { turn++; ready(); show(null, false); tell(''); this.emit('change', { helpful: null }); };
    // 先改畫面再送出；連按時只認最後一次的結果
    const put = async detail => {
      const id = ++turn, yes = detail.helpful; tell(''); this.emit('send', detail);
      if (this.save) {
        if (!yes) { send.disabled = true; send.textContent = '正在送出'; }
        try { await this.save(detail); } catch (error) {
          if (id !== turn) return; ready(); show(yes ? null : false, !yes); tell(/[\u4e00-\u9fff]/.test(error?.message) ? error.message : '沒有送出去，網路好像斷了', true); more('再試一次', () => { if (yes) show(true, false); put(detail); }); return;
        }
        if (id !== turn) return;
      }
      ready(); const here = this.root.activeElement === send; show(yes, false); if (yes) return tell('謝謝，已經記下來了');
      tell(detail.reasons.length ? `已記下：${detail.reasons.join('、')}` : '已經記下來了'); const b = more('改一下', () => { show(false, true); tell(''); (box.querySelector('input') || t).focus({ preventScroll: true }); }); if (here) b.focus({ preventScroll: true });
    };
    y.onclick = () => { if (now === true) return clear(); show(true, false); this.emit('change', { helpful: true }); put({ helpful: true, reasons: [], note: '' }); };
    // 展開中再按一次就是反悔；已經送出的，再按一次是打開來改
    n.onclick = () => { if (now === false && w.classList.contains('on')) return clear(); turn++; ready(); show(false, true); tell(''); this.emit('change', { helpful: false }); };
    send.onclick = () => put({ helpful: false, reasons: [...box.querySelectorAll('input:checked')].map(i => i.value), note: t.value.trim() });
    t.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !Curio.typing(e)) send.click(); };
    w.onkeydown = e => { if (e.key === 'Escape' && w.classList.contains('on')) { e.stopPropagation(); clear(); n.focus({ preventScroll: true }); } };
  },
  update() { this.$('p').textContent = this.p('label'); this.$('textarea').placeholder = this.p('placeholder'); }
});
