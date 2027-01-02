// <curio-versions>  回答版本；左右切換，並標出和上一版差在哪；用 el.items = [文字, …] 換內容
Curio.ui('versions', {
  solid: true,
  css: `.card{padding:16px 16px 8px}.t{min-height:104px;line-height:1.8}ins{background:rgb(95 235 170/.2);color:light-dark(#0b5c33,#c9ffe6);text-decoration:none;border-radius:4px}del{color:light-dark(#8f1d16,#ffc4be);background:rgb(255 105 95/.24);border-radius:4px}.r{display:flex;align-items:center;gap:4px}.r label{margin-inline-start:auto;display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px;cursor:pointer}input{width:20px;height:20px;accent-color:var(--ac)}.x:disabled{opacity:.35;cursor:default}`,
  html: `<div class="card"><p class="t" aria-live="polite"></p><div class="r"><button class="x p" type="button" aria-label="上一版">${Curio.icon('m14 6-6 6 6 6')}</button><span class="num"></span><button class="x n" type="button" aria-label="下一版">${Curio.icon('m10 6 6 6-6 6')}</button><label><input type="checkbox" checked>標出差異</label></div></div>`,
  mount() {
    const V = this.items || ['建議把逾時改成 15 秒，再重新部署一次。', '建議先把逾時改成 15 秒，重新載入設定就會生效。', '建議先把逾時改成 10 秒，觀察一天，再決定要不要加長。']; let i = Math.max(0, Math.min(1, V.length - 1));
    // 逐字比對，用最長共同子序列找出增刪
    const diff = (a, b) => { const A = [...a], B = [...b], m = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1)); for (let x = A.length - 1; x >= 0; x--) for (let y = B.length - 1; y >= 0; y--) m[x][y] = A[x] === B[y] ? m[x + 1][y + 1] + 1 : Math.max(m[x + 1][y], m[x][y + 1]); const out = []; let x = 0, y = 0; const put = (k, c) => { const l = out.at(-1); l && l[0] === k ? l[1] += c : out.push([k, c]); }; while (x < A.length || y < B.length) { if (x < A.length && y < B.length && A[x] === B[y]) { put('', A[x]); x++; y++; } else if (x < A.length && (y >= B.length || m[x + 1][y] >= m[x][y + 1])) put('del', A[x++]); else put('ins', B[y++]); } return out.map(([k, c]) => k ? `<${k}>${Curio.esc(c)}</${k}>` : Curio.esc(c)).join(''); };
    const draw = () => { this.$('.t').innerHTML = this.$('input').checked && i ? diff(V[i - 1], V[i]) : Curio.esc(V[i] ?? '還沒有回答'); this.$('.num').textContent = `${V.length && i + 1} / ${V.length}`; this.$('.p').disabled = i === 0; this.$('.n').disabled = i >= V.length - 1; };
    this.$('.p').onclick = () => { i--; draw(); if (!i) this.$('.n').focus(); }; this.$('.n').onclick = () => { i++; draw(); if (i === V.length - 1) this.$('.p').focus(); }; this.$('input').onchange = draw; draw();
  }
});
