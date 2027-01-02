// <curio-diff>  差異比對；沒改的段落摺起來；el.items = [原本的文字, 新的文字]
Curio.ui('diff', {
  solid: true,
  css: `:host{--w:560px}.card{overflow:hidden;max-height:214px;overflow:auto;font:14px/1.75 ui-monospace,Consolas,monospace}.l{display:grid;grid-template-columns:34px 18px 1fr;min-width:max-content;padding-inline-end:16px;white-space:pre}.l i{font-style:normal;color:var(--mu);text-align:end;padding-inline-end:8px;user-select:none;-webkit-user-select:none}.l b{user-select:none;-webkit-user-select:none}.add{background:rgb(95 235 170/.2);color:light-dark(#0b5c33,#c9ffe6)}.del{background:rgb(255 105 95/.24);color:light-dark(#8f1d16,#ffd9d5)}.add i,.del i{color:inherit}.f{display:block;width:100%;min-height:44px;padding:0 16px;border:0;background:var(--sf2);color:var(--ac);font:600 14px/1 system-ui,"Noto Sans TC",sans-serif}.f:focus-visible{outline-offset:-3px}`,
  html: `<div class="card" tabindex="0" role="region" aria-label="檔案差異"></div>`,
  mount() {
    const [was, now] = this.items || [], A = (was ?? '{\n  "host": "0.0.0.0",\n  "port": 8080,\n  "log": "info",\n  "cache": true,\n  "pool": 20,\n  "timeout": 5,\n  "retry": 2\n}').split('\n'), B = (now ?? '{\n  "host": "0.0.0.0",\n  "port": 8080,\n  "log": "info",\n  "cache": true,\n  "pool": 20,\n  "timeout": 15,\n  "retry": 2,\n  "retryDelay": 1\n}').split('\n');
    const m = Array.from({ length: A.length + 1 }, () => Array(B.length + 1).fill(0)); for (let x = A.length - 1; x >= 0; x--) for (let y = B.length - 1; y >= 0; y--) m[x][y] = A[x] === B[y] ? m[x + 1][y + 1] + 1 : Math.max(m[x + 1][y], m[x][y + 1]);
    const R = []; let x = 0, y = 0; while (x < A.length || y < B.length) { if (x < A.length && y < B.length && A[x] === B[y]) { R.push(['', y + 1, A[x]]); x++; y++; } else if (x < A.length && (y >= B.length || m[x + 1][y] >= m[x][y + 1])) R.push(['del', x + 1, A[x++]]); else R.push(['add', y + 1, B[y++]]); }
    // 離修改處超過兩行的內容收起來
    const near = R.map((_, i) => R.slice(Math.max(0, i - 2), i + 3).some(r => r[0])), html = ([k, n, t]) => `<div class="l ${k}"><i>${n}</i><b>${k === 'add' ? '+' : k === 'del' ? '−' : ' '}</b><span>${Curio.esc(t)}</span></div>`, box = this.$('.card');
    for (let i = 0; i < R.length;) { if (near[i]) { box.insertAdjacentHTML('beforeend', html(R[i++])); continue; } let j = i; while (j < R.length && !near[j]) j++; const part = R.slice(i, j), b = document.createElement('button'); b.className = 'f'; b.type = 'button'; b.textContent = `展開 ${part.length} 行沒有改的內容`; b.onclick = () => { b.insertAdjacentHTML('afterend', part.map(html).join('')); b.remove(); box.focus({ preventScroll: true }); }; box.append(b); i = j; }
  }
});
