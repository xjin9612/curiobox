// <curio-watermark text="內部文件&#10;僅供檢閱" angle="-24" opacity="0.2" gap="150" size="15">  水印層；支援多行文字斜向平鋪，不擋點擊與選字，內容改變即重畫；僅供標示與提醒，無法防止截圖；el.text 或 el.items（多行陣列）
Curio.ui('watermark', {
  props: { text: '內部文件\n僅供檢閱', angle: -24, opacity: 0.2, gap: 150, size: 15 },
  css: `:host{--w:400px}
.box{position:relative;border:1px solid var(--ln);border-radius:12px;background:var(--sf);overflow:hidden;min-height:184px;padding:20px}
.content{position:relative;z-index:1;display:grid;gap:12px}
.content h3{font-size:18px;font-weight:700;color:var(--ink)}
.content p{font-size:15px;line-height:1.65;color:var(--ink);user-select:text}
.content .b{justify-self:start;min-height:44px;padding:0 16px}
.wm{position:absolute;inset:0;z-index:2;pointer-events:none;user-select:none;-webkit-user-select:none;background-repeat:repeat;background-position:0 0}
.note{display:block;margin-top:8px;font-size:13px;color:var(--mu);line-height:1.5}
.st{display:block;min-height:21px;font-size:13px;color:var(--mu)}`,
  html: () => `<div class="box">
    <div class="content">
      <slot>
        <h3>季度專案摘要</h3>
        <p>這段文字可以正常反白選取，水印覆蓋層不會攔截滑鼠點擊與觸控操作。</p>
        <button type="button" class="b q act">測試點擊</button>
      </slot>
    </div>
    <div class="wm" aria-hidden="true"></div>
  </div>
  <span class="sr" id="wm-sr"></span>
  <small class="note">水印僅供標示與提醒，無法防止截圖。</small>
  <small class="st" role="status" aria-live="polite"></small>`,
  mount() {
    const wm = this.$('.wm'), sr = this.$('#wm-sr'), st = this.$('.st');
    const act = this.$('.act');
    let clicks = 0;
    if (act) {
      act.onclick = () => {
        clicks += 1;
        st.textContent = `已點擊 ${clicks} 次，水印沒有擋住操作`;
        this.emit('action', { count: clicks });
      };
    }

    const linesOf = () => {
      if (Array.isArray(this.items)) return this.items.map(s => String(s ?? '').trim()).filter(Boolean);
      const raw = this.text !== undefined ? String(this.text) : String(this.p('text'));
      return raw.split(/\\n|\n/).map(s => s.trim()).filter(Boolean);
    };

    const draw = () => {
      const lines = linesOf();
      sr.textContent = lines.join(' ');
      if (!lines.length) {
        wm.style.backgroundImage = 'none';
        return;
      }
      const angle = this.p('angle');
      const alpha = Curio.clamp(this.p('opacity'), 0.04, 0.8);
      const gap = Curio.clamp(this.p('gap'), 90, 320);
      const size = Curio.clamp(this.p('size'), 11, 28);
      const dpr = Math.min(2, devicePixelRatio || 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(gap * dpr);
      canvas.height = Math.round(gap * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.translate(gap / 2, gap / 2);
      ctx.rotate(angle * Math.PI / 180);
      ctx.font = `600 ${size}px system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif`;
      ctx.fillStyle = Curio.light(this) ? `rgba(18, 28, 56, ${alpha})` : `rgba(243, 247, 253, ${alpha})`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lh = size * 1.38;
      const startY = -((lines.length - 1) * lh) / 2;
      lines.forEach((line, i) => ctx.fillText(line, 0, startY + i * lh));
      wm.style.backgroundImage = `url("${canvas.toDataURL('image/png')}")`;
      wm.style.backgroundSize = `${gap}px ${gap}px`;
    };

    // 說明只在示範內容時顯示
    this.$('.note').hidden = this.$('slot').assignedNodes().some(n => n.nodeType === 1 || n.data.trim());
    this.sync = this.hue = draw;
  },
  update() { this.sync(); }
});
