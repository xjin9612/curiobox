// <curio-cloth heading="河岸電影夜" text="週六晚上七點" color="#8f3b34">  布料質感的內容；抓住任何一點拖，布會跟著起皺，放手彈回去；方向鍵可以把布往四邊推；事件 release
(() => {
  const { Effect, loop, define, calm, rgb } = Curio;
  // g 是抓的點、d 是拉了多少；皺褶從抓的點往外散，拉得越遠越深
  const FRAG = `precision highp float;uniform sampler2D pic;uniform vec2 res,g,d;uniform float amp;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float R;vec2 pull(vec2 p){vec2 q=p-g-d*.72;return d*exp(-dot(q,q)/(R*R));}
float fold(vec2 p){vec2 q=p-g-d;float r=length(q)+1.,l=length(d);if(l<.5)return 0.;vec2 n=d/l;float along=dot(q,n),side=dot(q,vec2(-n.y,n.x)),a=atan(side,-along);float ray=sin(a*11.+noise(q*.018)*5.)*smoothstep(8.,46.,r)*exp(-r/(R*1.15))*smoothstep(1.9,.2,abs(a));float bunch=sin(along*.17+noise(q*.03)*3.4)*exp(-pow((along-R*.32)/(R*.42),2.))*exp(-pow(side/(R*.8),2.));return (ray*1.25+bunch)*min(1.,l/(R*.55))*amp;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);R=min(res.x,res.y)*.62;float e=2.,h=fold(p);vec2 s=vec2(fold(p+vec2(e,0.))-h,fold(p+vec2(0.,e))-h)/e;vec2 u=p-pull(p)-s*18.;vec2 v=u/res;vec3 c=texture2D(pic,clamp(v,0.,1.)).rgb;
float soft=(noise(p*.011+3.)-.5)*.5+(noise(p*.027+9.)-.5)*.24;vec2 bend=s*5.2+vec2(dFdx(soft),-dFdy(soft))*14.;vec3 n=normalize(vec3(-bend,1.));float li=dot(n,normalize(vec3(-.5,-.62,.74)));c*=.42+.82*li;c+=pow(max(0.,li),16.)*.05;float w=.965+.035*sin(p.x*2.1)*sin(p.y*2.1);gl_FragColor=vec4(c*w,1.);}`;
  define('curio-cloth', class extends Effect {
    static observedAttributes = ['heading', 'text', 'color'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:block;width:100%;max-width:380px;-webkit-tap-highlight-color:transparent}.o{position:relative;aspect-ratio:1.5;border-radius:12px;overflow:hidden;cursor:grab;touch-action:pan-y;box-shadow:0 2px 4px rgb(0 0 0/.24),0 14px 28px -8px rgb(0 0 0/.5)}.o:active{cursor:grabbing}.o:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:4px}canvas{display:block;width:100%;height:100%}
</style><div class="o" tabindex="0" role="img"><canvas></canvas></div>`;
    mount() {
      const o = this.root.querySelector('.o'), tex = document.createElement('canvas'), x = tex.getContext('2d'); this.o = o; let cv = o.firstElementChild, gl = null, W = 0, H = 0, dirty = true; const g = [0, 0], d = [0, 0], v = [0, 0], to = [0, 0]; let held = null, U = {};
      try { gl = cv.getContext('webgl', { antialias: false }); gl?.getExtension('OES_standard_derivatives'); } catch {}
      if (gl) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives:enable\n' + FRAG]]) { const e = gl.createShader(k); gl.shaderSource(e, s); gl.compileShader(e); gl.attachShader(p, e); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; const n = cv.cloneNode(); cv.replaceWith(n); cv = n; } else { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, n] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, n); for (const n of ['res', 'g', 'd', 'amp']) U[n] = gl.getUniformLocation(p, n); } }
      const out = gl ? null : cv.getContext('2d'); this.gl = gl;
      // 布面：格紋加上印上去的字
      const print = () => {
        const [r, a, b] = rgb(this.str('color', '#8f3b34')).map(n => n * 255), dark = r * .3 + a * .59 + b * .11 < 150, k = tex.width / 380; x.fillStyle = `rgb(${r} ${a} ${b})`; x.fillRect(0, 0, tex.width, tex.height); const line = (c, step, w, off) => { x.fillStyle = c; for (let i = off; i < Math.max(tex.width, tex.height); i += step) { x.fillRect(i * 1, 0, w, tex.height); x.fillRect(0, i * 1, tex.width, w); } }; line(dark ? 'rgb(255 255 255/.09)' : 'rgb(0 0 0/.08)', 46 * k, 14 * k, 10 * k); line(dark ? 'rgb(255 236 200/.24)' : 'rgb(40 20 10/.16)', 46 * k, 1.6 * k, 32 * k);
        x.fillStyle = dark ? '#fff4e2' : '#2a1a14'; x.textBaseline = 'alphabetic'; const font = (s, z) => { x.font = `${z} ${s * k}px system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif`; }, fit = (t, s, z, y) => { font(s, z); while (x.measureText(t).width > tex.width - 56 * k && s > 14) font(--s, z); x.fillText(t, 28 * k, y); }; fit(this.str('heading', '河岸電影夜'), 38, 800, tex.height - 66 * k); fit(this.str('text', '週六晚上七點，自備野餐墊'), 18, 500, tex.height - 32 * k);
        // 邊緣的車縫線
        x.strokeStyle = dark ? 'rgb(255 244 226/.6)' : 'rgb(42 26 20/.5)'; x.lineWidth = 1.6 * k; x.setLineDash([7 * k, 5 * k]); x.strokeRect(10 * k, 10 * k, tex.width - 20 * k, tex.height - 20 * k); x.setLineDash([]);
      };
      this.anim = loop(this, (t, dt) => {
        const s = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * s), h = Math.round(cv.clientHeight * s); if (!w) return false; if (w !== W || h !== H) { [W, H] = [w, h]; cv.width = tex.width = w; cv.height = tex.height = h; dirty = true; } if (dirty) { print(); if (gl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex); dirty = false; } if (!gl) { out.drawImage(tex, 0, 0); return false; }
        for (let i = 0; i < 2; i++) { if (calm.matches) { d[i] = held ? to[i] : 0; v[i] = 0; } else for (let n = 0; n < 4; n++) { v[i] += (((held || this.nudge ? to[i] : 0) - d[i]) * (held ? 620 : 150) - v[i] * (held ? 44 : 8.5)) * dt / 4; d[i] += v[i] * dt / 4; } }
        const moving = !!held || !!this.nudge || Math.hypot(...d) > .15 || Math.hypot(...v) > 2; if (!moving) d[0] = d[1] = v[0] = v[1] = 0;
        gl.viewport(0, 0, w, h); gl.uniform2f(U.res, w, h); gl.uniform2f(U.g, g[0] * s, g[1] * s); gl.uniform2f(U.d, d[0] * s, d[1] * s); gl.uniform1f(U.amp, s); gl.drawArrays(gl.TRIANGLES, 0, 3); return moving;
      });
      const at = e => { const r = o.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, far = 96, lim = (a, b) => { const l = Math.hypot(a, b), k = l > 0 ? far * (1 - Math.exp(-l / far)) / l : 0; return [a * k, b * k]; };
      o.onpointerdown = e => { if (e.button) return; o.setPointerCapture(e.pointerId); Curio.grip(o, e.pointerId, () => { held = null; this.anim.wake(); }); held = at(e); [g[0], g[1]] = held; to[0] = to[1] = 0; this.nudge = null; this.anim.wake(); }; o.onpointermove = e => { if (!held) return; const [a, b] = at(e); [to[0], to[1]] = lim(a - held[0], b - held[1]); this.anim.wake(); }; o.onpointerup = o.onpointercancel = () => { if (!held) return; held = null; navigator.vibrate?.(4); this.emit('release', { x: Math.round(d[0]), y: Math.round(d[1]) }); this.anim.wake(); };
      o.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); if (calm.matches) return; g[0] = o.clientWidth / 2; g[1] = o.clientHeight / 2; to[0] = k[0] * 60; to[1] = k[1] * 46; clearTimeout(this.nudge); this.nudge = setTimeout(() => { this.nudge = null; this.anim?.wake(); }, 260); this.anim.wake(); }; this.fresh = () => { dirty = true; this.anim.wake(); }; this.update();
    }
    update() { if (!this.o) return; this.o.setAttribute('aria-label', `${this.str('heading', '河岸電影夜')}。${this.str('text', '週六晚上七點，自備野餐墊')}`); this.fresh?.(); }
    clean() { clearTimeout(this.nudge); this.nudge = null; this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); super.clean(); }
  });
})();
