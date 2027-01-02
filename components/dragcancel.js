// <curio-dragcancel>  拖離取消按鈕；按住時若臨時反悔，直接拖離按鈕範圍放開即安全取消；props: label、done；事件 confirm、cancel
Curio.ui('dragcancel', {
  props: { label: '送出正式發布', done: '已送出發布' },
  css: `:host{--w:340px;text-align:center}.zone{position:relative;display:grid;justify-items:center;gap:16px;padding:12px 0}.ring{position:relative;display:inline-grid;place-items:center;padding:12px;border-radius:26px;border:1.5px dashed transparent;transition:border-color .18s,background .18s}.ring.arm{border-color:color-mix(in srgb,var(--ac) 55%,transparent);background:color-mix(in srgb,var(--ac) 8%,transparent)}.ring.out{border-color:var(--bad);background:rgb(255 123 114/.1)}
.btn{min-width:176px;min-height:52px;padding:0 24px;border:1px solid color-mix(in srgb,var(--tint) 55%,transparent);border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 92%,#fff),var(--ac));color:var(--on);font-weight:700;font-size:16px;box-shadow:var(--rim),var(--lift);touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .16s var(--ez),opacity .18s,background .18s}.btn.arm{transform:scale(.95)}.btn.out{background:var(--sf2);color:var(--bad);border-color:var(--bad);transform:scale(.92)}.btn.ok{background:#2d9d68;border-color:var(--ok);color:#fff}small{font-size:14px;color:var(--mu);min-height:1.5em}`,
  html: el => `<div class="zone"><div class="ring"><button class="btn" type="button">${Curio.esc(el.p('label'))}</button></div><small role="status">按住不放，拖出虛線框即可取消</small></div>`,
  mount() {
    const btn = this.$('.btn'), ring = this.$('.ring'), st = this.$('small');
    const lbl = this.p('label'), done = this.p('done');
    let armed = false, outside = false, resetT = 0;
    const clear = () => { armed = false; outside = false; btn.classList.remove('arm', 'out'); ring.classList.remove('arm', 'out'); };
    const drop = () => { clear(); st.textContent = '按住不放，拖出虛線框即可取消'; };
    const finish = () => {
      clear(); btn.classList.add('ok'); btn.textContent = done; st.textContent = '已在安全範圍內放開並完成';
      this.emit('confirm', { label: lbl });
      clearTimeout(resetT);
      resetT = this.later(() => { btn.classList.remove('ok'); btn.textContent = lbl; st.textContent = '按住不放，拖出虛線框即可取消'; }, 1800);
    };
    const cancel = () => {
      clear(); st.textContent = '已拖離取消，沒有送出';
      this.emit('cancel', { label: lbl });
      clearTimeout(resetT);
      resetT = this.later(() => { st.textContent = '按住不放，拖出虛線框即可取消'; }, 1800);
    };
    btn.onpointerdown = e => {
      if (e.button !== 0 || btn.classList.contains('ok')) return;
      btn.setPointerCapture(e.pointerId); Curio.grip(btn, e.pointerId, drop);
      armed = true; outside = false;
      btn.classList.add('arm'); ring.classList.add('arm');
      st.textContent = '放開即確認，拖出去可反悔';
    };
    btn.onpointermove = e => {
      if (!armed) return;
      const r = ring.getBoundingClientRect();
      const out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (out !== outside) {
        outside = out;
        btn.classList.toggle('out', out); ring.classList.toggle('out', out);
        st.textContent = out ? '現在放開就會取消' : '放開即確認，拖出去可反悔';
      }
    };
    btn.onpointerup = () => { if (!armed) return; outside ? cancel() : finish(); };
    btn.onpointercancel = () => { if (armed) cancel(); };
    btn.onkeydown = e => {
      if (e.key === 'Escape' && armed) { e.preventDefault(); cancel(); return; }
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !btn.classList.contains('ok')) {
        e.preventDefault(); Curio.grip(btn, null, drop); armed = true; btn.classList.add('arm'); ring.classList.add('arm');
        st.textContent = '放開確認，按 Esc 可取消';
      }
    };
    btn.onblur = () => { if (armed) cancel(); };
    // 輔助工具直接觸發的 click 沒有按住的過程
    btn.onclick = e => { if (!e.detail && !armed && !btn.classList.contains('ok')) finish(); };
    btn.onkeyup = e => { if ((e.key === ' ' || e.key === 'Enter') && armed) { e.preventDefault(); finish(); } };
  }
});
