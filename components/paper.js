// <curio-paper color="#e9e4d8" depth=".6">  紙張；有纖維和皺褶，光從游標的方向斜照過來
(() => {
  const { Effect, shader, loop, define, rgb } = Curio;
  define('curio-paper', class extends Effect {
    static observedAttributes = ['color', 'depth'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#e9e4d8;touch-action:pan-y}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      this.fx = shader(this.root.querySelector('canvas'), `uniform vec3 col;uniform float dp;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(234.34,435.35));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float cr(vec2 p){float v=0.,a=.6;for(int k=0;k<3;k++){vec2 i=floor(p);float d1=9.,d2=9.;vec2 c1;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=i+vec2(x,y);vec2 c=o+vec2(h(o),h(o+7.7));float d=length(p-c);if(d<d1){d2=d1;d1=d;c1=o;}else if(d<d2)d2=d;}vec2 g=vec2(h(c1+2.),h(c1+5.))-.5;v+=a*dot(p-c1,g)*smoothstep(0.,.35,d2-d1);p=p*1.9+3.1;a*=.5;}return v;}
float f(vec2 p){float w=n(p*vec2(9.,260.)+n(p*7.)*4.)*.5+n(vec2(p.y,p.x)*vec2(11.,230.))*.5;return cr(p*1.5+n(p*3.)*.12)*dp*.3+w*.0009+n(p*300.)*.0007;}
void main(){vec2 u=gl_FragCoord.xy/res.y;float e=1.3/res.y;float a=f(u);vec3 N=normalize(vec3((a-f(u+vec2(e,0)))/e,(a-f(u+vec2(0,e)))/e,1.75));vec2 l=m*res/res.y;vec3 L=normalize(vec3(l-u,.55));float d=max(0.,dot(N,L));float s=pow(max(0.,dot(reflect(-L,N),vec3(0,0,1))),18.);float fb=smoothstep(.93,1.,n(u*vec2(30.,190.)+n(u*5.)*22.))*.09;vec3 c=col*(.4+.6*d)+s*.02-fb;c*=1.-.18*smoothstep(.5,1.6,length(l-u));gl_FragColor=vec4(c,1.);}`, 1.25);
      if (!this.fx) return; let x = .2, y = .85, tx = .2, ty = .85, idle = 9, was = ''; this.onpointermove = e => { const r = this.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height; idle = 0; };
      this.anim = loop(this, (t, dt) => { idle += dt; if (idle > 3) { tx = .5 + Math.sin(t * .35) * .55; ty = .7 + Math.cos(t * .27) * .3; } const k = Math.min(1, dt * 5); x += (tx - x) * k; y += (ty - y) * k; this.fx.draw({ m: [x, y], col: rgb(this.str('color', '#e9e4d8')), dp: this.num('depth', .6) }); });
    }
    update() { this.anim?.wake(); }
  });
})();
