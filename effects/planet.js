// <curio-planet value="22" min="10" max="34" label="室溫">  星球溫控；左右轉動星球調溫度，由冰原、海洋、草原變到熔岩；事件 change，detail.value
(() => {
  const { Effect, loop, shader, define, calm, clamp } = Curio;
  const FRAG = `uniform float spin,h;
float hash(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),b=mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y);return mix(a,b,f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+3.1;a*=.5;}return v;}
void main(){vec2 p=(gl_FragCoord.xy-.5*res)/min(res.x,res.y)*2.35;float r=length(p);vec3 bg=vec3(.018,.022,.045);vec2 g=floor(gl_FragCoord.xy/3.);float st=step(.9965,hash(vec3(g*.0137,1.7)));bg+=st*.55*hash(vec3(g*.0091,4.3));
vec3 air=mix(mix(vec3(.5,.78,1.),vec3(.4,.72,1.),smoothstep(0.,.45,h)),vec3(1.,.42,.16),smoothstep(.62,1.,h));vec3 c=bg+air*.5*exp(-max(0.,r-1.)*9.)*smoothstep(-1.1,.7,dot(normalize(p),vec2(-.6,.6)));
if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));float s=sin(spin),k=cos(spin);vec3 q=vec3(n.x*k+n.z*s,n.y,-n.x*s+n.z*k);float land=fbm(q*2.1+4.),fine=fbm(q*7.+11.),e=land+fine*.22-.62,cap=abs(q.y);vec3 L=normalize(vec3(-.62,.55,.62));float dif=clamp(dot(n,L),0.,1.);
vec3 sea=mix(vec3(.02,.13,.3),vec3(.05,.34,.5),smoothstep(-.3,.02,e)),grass=mix(vec3(.2,.42,.16),vec3(.52,.46,.24),smoothstep(.02,.2,e+fine*.1)),sand=vec3(.72,.55,.33);
vec3 mild=e<0.?sea:mix(grass,sand,smoothstep(.45,.72,h));float ice=smoothstep(.0,.16,(cap+fine*.35-.2)-(h*2.7-.25));vec3 snow=mix(vec3(.62,.78,.92),vec3(.97,.99,1.),fine*1.2+.15);vec3 col=mix(mild,snow,clamp(ice,0.,1.));float spec=e<0.?pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.)*.65*(1.-clamp(ice,0.,1.)):0.;
float hot=smoothstep(.62,1.,h),crack=smoothstep(.09,.0,abs(fbm(q*3.2+20.)-.5))*(.55+.6*fine),rock=.05+.16*fine;col=mix(col,vec3(rock*1.5,rock,rock*.9),hot);vec3 lava=mix(vec3(1.,.2,.03),vec3(1.,.82,.32),crack)*max(crack,smoothstep(.06,-.12,e))*hot*1.3;
float cl=smoothstep(.52,.72,fbm(q*2.6+vec3(t*.012,9.,0.)))*(1.-hot);col=mix(col,vec3(1.),cl*.62);c=col*(.07+1.08*dif)+spec*dif*(1.-hot)+lava*(.72+.4*sin(t*1.3+fine*8.));float rim=pow(1.-n.z,3.);c+=air*rim*(.25+.9*dif)*.8;c=mix(bg,c,smoothstep(1.,.985,r));}
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.9)),1.);}`;
  define('curio-planet', class extends Effect {
    static form = el => el.read();
    static observedAttributes = ['value', 'min', 'max', 'label'];
    static html = `<style>
:host{display:flex;flex-direction:column;width:100%;max-width:340px;color:#fff;font:16px/1.4 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;-webkit-tap-highlight-color:transparent}
.o{position:relative;flex:1 0 auto;aspect-ratio:1;border-radius:28px;overflow:hidden;background:#04050b;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;box-shadow:0 10px 24px -8px rgb(0 0 0/.5)}.o:active{cursor:grabbing}.o:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:4px}:host{color-scheme:var(--curio-scheme,dark)}canvas,.no{display:block;width:100%;height:100%;object-fit:contain}.no{background:radial-gradient(circle at 38% 34%,color-mix(in oklab,var(--b) 70%,#fff),var(--b) 26%,color-mix(in oklab,var(--b) 40%,#000) 42%,transparent 43%)}
.t{position:absolute;left:0;right:0;bottom:16px;display:flex;align-items:baseline;justify-content:center;gap:8px;pointer-events:none;text-shadow:0 1px 8px #000}.t b{font-size:34px;line-height:1.1;font-variant-numeric:tabular-nums}
</style><div class="o" role="slider" tabindex="0"><canvas aria-hidden="true"></canvas><div class="t" aria-hidden="true"><b></b><span></span></div></div>`;
    get lo() { return this.num('min', 10); } get hi() { return Math.max(this.lo + 1, this.num('max', 34)); } read() { return clamp(Math.round(this.num('value', 22)), this.lo, this.hi); }
    mount() {
      const o = this.root.querySelector('.o'), cv = o.firstElementChild; this.o = o; let fx = null; try { fx = this.fx = shader(cv, FRAG, 1.5); } catch {} if (!fx) { const d = document.createElement('div'); d.className = 'no'; cv.replaceWith(d); }
      const part = () => (this.read() - this.lo) / (this.hi - this.lo); let h = part(), spin = this.read() * .22, v = 0, held = null, raw = this.read(), hot = false, rest = 0; const wake = () => { rest = 0; this.anim?.wake(); };
      if (fx) this.anim = loop(this, (t, dt) => { const to = part(), a = this.read() * .22; h += (to - h) * (calm.matches ? 1 : 1 - Math.exp(-dt * 5)); if (held === null) { if (calm.matches) spin = a; else { v += ((a - spin) * 60 - v * 12) * dt; spin += v * dt; } } fx.draw({ t: t % 900, spin, h }); rest = held !== null || hot || Math.abs(to - h) > .002 || Math.abs(a - spin) > .003 ? 0 : rest + dt; return rest < .6; });
      const set = n => { n = clamp(Math.round(n), this.lo, this.hi); if (n === this.read()) return; navigator.vibrate?.(3); this.setAttribute('value', n); this.emit('change', { value: n }); };
      // 轉動的距離就是溫度：往右轉升溫；沒轉就放開時，點右半邊加一度、左半邊減一度
      let x0 = 0, n0 = 0, far = 0; o.onpointerdown = e => { if (e.button) return; o.setPointerCapture(e.pointerId); Curio.grip(o, e.pointerId, () => { held = null; wake(); }); held = e.pointerId; x0 = e.clientX; far = 0; raw = n0 = this.read(); wake(); }; o.onpointermove = e => { if (held !== e.pointerId) return; raw += (e.clientX - x0) / (o.clientWidth * .055); far += Math.abs(e.clientX - x0); x0 = e.clientX; raw = clamp(raw, this.lo - .4, this.hi + .4); spin = raw * .22; set(raw); wake(); }; o.onpointerup = o.onpointercancel = e => { if (held !== null && e.type === 'pointercancel') set(n0); else if (held !== null && far < 4) { const b = o.getBoundingClientRect(); set(this.read() + (e.clientX > b.left + b.width / 2 ? 1 : -1)); } held = null; wake(); };
      o.onkeydown = e => { const n = this.read(), to = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, PageUp: n + 5, PageDown: n - 5, Home: this.lo, End: this.hi }[e.key]; if (to !== undefined) { e.preventDefault(); set(to); } }; o.addEventListener('pointerenter', () => { hot = true; wake(); }); o.addEventListener('pointerleave', () => { hot = false; wake(); }); this.stir = wake; this.update();
    }
    update() { if (!this.o) return; const n = this.read(), k = (n - this.lo) / (this.hi - this.lo), w = k < .2 ? '冰原' : k < .42 ? '涼爽' : k < .62 ? '舒服' : k < .82 ? '偏熱' : '熔岩', [b, s] = this.o.querySelectorAll('.t *'), set = (a, v) => this.o.setAttribute('aria-' + a, v); b.textContent = n + '°'; s.textContent = w; set('valuemin', this.lo); set('valuemax', this.hi); set('valuenow', n); set('valuetext', `${n} 度，${w}`); set('label', this.str('label', '室溫')); this.o.style.setProperty('--b', k < .3 ? '#8fc4e8' : k < .65 ? '#3f7f6a' : '#c2481f'); this.stir?.(); }
  });
})();
