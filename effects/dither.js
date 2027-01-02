// <curio-dither pixel="4" levels="4" speed="1">  點陣月相；左右移動改變陽光的方向，月亮從新月變成滿月
(() => {
  const { Effect, loop, shader, define } = Curio;
  const FRAG = `
uniform float px,levels,sun;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float b8(vec2 a){return ((b2(a*.25)*.25+b2(a*.5))*.25+b2(a));} // 8×8 Bayer 門檻
float rnd(vec2 a){return fract(sin(dot(a,vec2(41.7,289.3)))*4375.5);}
float pit(vec2 p,vec2 c,float r){float d=length(p-c)/r;return .2*smoothstep(1.,.7,d)-.12*smoothstep(.25,0.,abs(d-1.));}
void main(){
  vec2 cell=floor(gl_FragCoord.xy/px),u=(cell+.5)*px/res;float w=res.x/res.y;vec2 p=vec2((u.x-.5)*w,u.y);
  float R=.31;vec2 m=(p-vec2(0.,.57))/R;float d=length(m),lit;
  // 天空：越靠近受光的那一側越亮，星星偶爾閃
  float full=.5+.5*cos(sun);
  lit=.05+.2*full*exp(-max(d-1.,0.)*2.2)+step(.9962,rnd(cell))*(.45+.3*sin(t*2.+cell.x))*step(1.25,d)+(.16+.16*full)*smoothstep(.42,.08,u.y);
  if(d<1.){
    vec3 n=vec3(m,sqrt(1.-d*d)),L=normalize(vec3(sin(sun),.04,cos(sun)));
    float s=pit(m,vec2(-.32,.3),.27)+pit(m,vec2(.28,.42),.17)+pit(m,vec2(.12,-.08),.33)+pit(m,vec2(-.45,-.3),.19)+pit(m,vec2(.5,-.32),.16)+pit(m,vec2(-.06,-.58),.15)+pit(m,vec2(.62,.12),.1);
    lit=.07+.98*pow(max(0.,dot(n,L)),.75)*(1.-s);
  }
  // 薄雲橫過，最前面是一排針葉林
  float haze=smoothstep(.55,1.,sin(p.x*3.+t*.22)*.5+sin(p.x*7.-t*.13+u.y*9.)*.28+.42)*smoothstep(.1,0.,abs(u.y-.36));
  lit=mix(lit,.3+.2*full,haze*.6);
  float a=p.x*15.,tree=.1+.035*sin(p.x*2.3+.8)+(.05+.055*rnd(vec2(floor(a),3.)))*(1.-abs(fract(a)*2.-1.));
  if(u.y<tree)lit=0.;
  float v=clamp(floor(lit*levels+b8(cell))/levels,0.,1.);
  vec3 c0=vec3(.035,.055,.11),c1=vec3(.16,.23,.4),c2=vec3(.55,.65,.8),c3=vec3(.98,.95,.86);
  gl_FragColor=vec4(v<.34?mix(c0,c1,v/.34):v<.67?mix(c1,c2,(v-.34)/.33):mix(c2,c3,(v-.67)/.33),1.);
}`;
  define('curio-dither', class extends Effect {
    static observedAttributes = ['pixel', 'levels', 'speed'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#0b1020}canvas{display:block;width:100%;height:100%;border-radius:inherit;image-rendering:pixelated}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      const cv = this.root.querySelector('canvas'); this.fx = shader(cv, FRAG, 2); if (!this.fx) return;
      let time = 2, sun = -1.15, to = sun;
      this.onpointermove = e => { const b = this.getBoundingClientRect(); to = ((e.clientX - b.left) / b.width - .5) * 5; };
      this.onpointerleave = () => { to = -1.15; };
      this.anim = loop(this, (_, dt) => { time += dt * this.num('speed', 1); sun += (to - sun) * .06; this.fx.draw({ t: time, sun, px: Math.max(1, Math.round(this.num('pixel', 4) * Math.min(2, devicePixelRatio || 1))), levels: Math.max(2, this.num('levels', 4)) }); });
    }
    update() { this.anim?.wake(); }
  });
})();
