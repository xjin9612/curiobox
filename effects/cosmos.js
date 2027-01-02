// <curio-cosmos label="深空模式">  宇宙開關；一顆恆星，按下去塌縮成黑洞，再按變回來；事件 change，detail.checked
(() => {
  const { Effect, loop, shader, define, calm } = Curio;
  // k 是 0 恆星、1 黑洞；背景的星光會被黑洞彎折
  const FRAG = `uniform float k,flash;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.1+7.;a*=.5;}return v;}
vec3 stars(vec2 p){vec3 c=vec3(0);for(int i=0;i<2;i++){float s=i==0?16.:29.;vec2 g=floor(p*s),f=fract(p*s)-.5,o=vec2(hash(g),hash(g+9.))-.5;float b=hash(g+3.);float d=length(f-o*.7);c+=step(.72,b)*smoothstep(.09,.0,d)*mix(vec3(.62,.76,1.),vec3(1.,.86,.7),hash(g+5.))*(.35+.65*b);}return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*res)/res.y;float r=length(p),hole=.17*smoothstep(.35,1.,k),bend=hole*hole*1.7;
vec2 q=p*(1.-bend/max(r*r,.0005));vec3 c=stars(q+vec2(t*.004,0.))+vec3(.05,.06,.14)*fbm(q*2.+3.)+vec3(.012,.014,.03);
float R=mix(.31,.0,smoothstep(0.,.62,k));
if(R>.002){float e=r/R;vec2 s=p/R;float z=sqrt(max(0.,1.-e*e));float n=fbm(s*(2.2+z)+vec2(t*.09,-t*.05))+.5*fbm(s*6.-t*.12);vec3 sun=mix(vec3(1.,.42,.1),vec3(1.,.93,.7),smoothstep(.35,1.1,n*.7+z*.55));c=mix(c,sun*(.72+.5*z),smoothstep(1.02,.97,e));c+=vec3(1.,.55,.2)*(.12/max(.02,e*e*e-.86))*smoothstep(1.,1.04,e)*.6*smoothstep(2.6,1.,e);}
if(hole>.002){float h=r/hole;vec2 d=vec2(p.x,p.y*3.6)/hole;float dr=length(d),a=atan(d.y,d.x);float band=smoothstep(1.35,1.8,dr)*smoothstep(4.1,2.2,dr);float sw=fbm(vec2(a*2.+t*1.1-6./dr,dr*3.));float dop=1.+.75*(-p.x/max(r,.001));vec3 hot=mix(vec3(1.,.36,.08),vec3(1.,.92,.78),smoothstep(3.2,1.5,dr));vec3 disk=hot*band*(.45+1.1*sw)*dop;
float ring=smoothstep(.13,.0,abs(h-1.16))*1.1+smoothstep(.5,.0,abs(h-1.5))*.28;vec3 halo=vec3(1.,.72,.42)*ring*(.7+.45*dop);c=mix(c,vec3(0),smoothstep(1.04,.98,h));c+=halo;float front=step(p.y,0.);c=c*(1.-band*.55*max(front,step(1.02,h)))+disk*max(front,step(1.02,h));}
c+=vec3(1.,.9,.75)*flash*exp(-r*r*18.);c=pow(clamp(c,0.,1.),vec3(.88));gl_FragColor=vec4(c,1.);}`;
  define('curio-cosmos', class extends Effect {
    static form = el => el.hasAttribute('checked') ? el.str('value', 'on') : null;
    static observedAttributes = ['checked', 'label'];
    static html = `<style>
:host{display:inline-block;-webkit-tap-highlight-color:transparent}
button{position:relative;display:block;width:216px;height:104px;padding:0;border:0;border-radius:52px;overflow:hidden;background:#04050c;cursor:pointer;touch-action:manipulation;box-shadow:inset 0 0 0 1px rgb(255 255 255/.22),0 1px 2px rgb(0 0 0/.3),0 12px 26px -8px rgb(0 0 0/.55);transition:scale .16s}button:active{scale:.97}
canvas{display:block;width:100%;height:100%}button:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:4px}:host{color-scheme:var(--curio-scheme,dark)}
.off{background:radial-gradient(circle at 50% 50%,#fff2c4 0 12%,#ff9a3c 28%,rgb(255 120 40/.3) 34%,transparent 52%),#04050c}[aria-checked=true] .off{background:radial-gradient(circle at 50% 50%,#000 0 16%,#ffcf8a 18%,rgb(255 130 50/.5) 24%,transparent 42%),#04050c}.off{position:absolute;inset:0}
</style><button type="button" role="switch"><canvas aria-hidden="true"></canvas></button>`;
    fill(v) { this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false'); }
    mount() {
      const b = this.root.querySelector('button'), cv = b.firstElementChild; this.btn = b; b.onclick = () => { this.toggleAttribute('checked'); this.emit('change', { checked: this.hasAttribute('checked') }); };
      let fx = null; try { fx = this.fx = shader(cv, FRAG, 2); } catch {} if (!fx) { const d = document.createElement('div'); d.className = 'off'; cv.replaceWith(d); this.update(); return; }
      let k = this.hasAttribute('checked') ? 1 : 0, near = false, rest = 0, flash = 0; const wake = () => { rest = 0; this.anim.wake(); };
      // 沒有在切換、也沒有被指到時，過一秒就停在那一格
      this.anim = loop(this, (t, dt) => {
        const to = this.hasAttribute('checked') ? 1 : 0; if (calm.matches || !dt && k === to) k = to; else { const was = k; k += Math.sign(to - k) * Math.min(Math.abs(to - k), dt / .9); if ((was - .6) * (k - .6) < 0) flash = 1; }
        flash = Math.max(0, flash - dt * 3); fx.draw({ t: t % 600, k: k * k * (3 - 2 * k), flash }); rest = k !== to || near || flash ? 0 : rest + dt; return rest < 1;
      });
      for (const [e, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) b.addEventListener(e, () => { near = on; wake(); }); this.stir = wake; this.update();
    }
    update() { if (!this.btn) return; this.btn.setAttribute('aria-checked', this.hasAttribute('checked')); this.btn.setAttribute('aria-label', this.str('label', '深空模式')); this.stir?.(); }
  });
})();
