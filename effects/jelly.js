// <curio-jelly checked label="夜間模式" bounce="1">  果凍開關；事件 change，detail.checked
(() => {
  const { Effect, define, calm } = Curio;
  define('curio-jelly', class extends Effect {
    static form = el => el.checked ? el.getAttribute('value') ?? 'on' : null;
    static observedAttributes = ['checked', 'label', 'bounce'];
    static html = `<style>
:host{display:inline-block;-webkit-tap-highlight-color:transparent}
button{position:relative;display:block;width:148px;height:80px;padding:0;border:0;border-radius:40px;background:linear-gradient(180deg,rgb(0 0 0/.3),rgb(255 255 255/.16)),rgb(30 31 38/.5);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);cursor:pointer;transition:background-color .16s;box-shadow:inset 0 5px 12px rgb(0 0 0/.45),inset 0 -1px 1px rgb(255 255 255/.55),0 0 0 1px rgb(255 255 255/.16)}
button[aria-checked=true]{background:linear-gradient(180deg,rgb(50 48 150/.75),rgb(150 160 255/.6));box-shadow:inset 0 5px 14px rgb(5 5 40/.6),inset 0 -2px 3px rgb(255 255 255/.22)}
button:focus-visible{outline:3px solid currentColor;outline-offset:4px}
i{position:absolute;left:8px;top:8px;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 34% 26%,#fff 0 7%,rgb(255 255 255/.55) 15%,transparent 36%),radial-gradient(circle at 60% 78%,#fff2a8,transparent 55%),#ff7a3c;box-shadow:0 7px 12px rgb(80 20 0/.35),inset 0 -5px 9px rgb(150 30 0/.35)}
[aria-checked=true] i{translate:68px 0;background:radial-gradient(circle at 34% 26%,#fff 0 7%,rgb(255 255 255/.6) 15%,transparent 36%),radial-gradient(circle at 60% 78%,#fff,transparent 55%),#a9b8ff;box-shadow:0 7px 12px rgb(0 0 40/.45),inset 0 -5px 9px rgb(50 50 150/.4)}
@media(forced-colors:active){button{border:1px solid}i{background:ButtonText}}
</style><button type="button" role="switch"><i></i></button>`;
    get checked() { return this.hasAttribute('checked'); }
    set checked(v) { this.toggleAttribute('checked', !!v); }
    mount() {
      this.fill = v => this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false');
      this.btn = this.root.querySelector('button'); this.ready = false; this.update(); this.ready = true;
      this.btn.onclick = () => { this.checked = !this.checked; this.emit('change', { checked: this.checked }); };
    }
    update() {
      if (!this.btn) return;
      const on = this.checked, was = this.btn.getAttribute('aria-checked') === 'true';
      this.btn.setAttribute('aria-checked', on); this.btn.setAttribute('aria-label', this.str('label', '開關'));
      if (!this.ready || on === was || calm.matches) return;
      // 先拉長再壓扁，最後晃兩下停住
      const b = this.num('bounce', 1), A = on ? 0 : 68, B = on ? 68 : 0, at = p => `${A + (B - A) * p}px 0`;
      this.btn.firstElementChild.animate([
        { translate: at(0), scale: '1 1' },
        { translate: at(.45), scale: `${1 + .38 * b} ${1 - .24 * b}`, offset: .24 },
        { translate: at(1 + .03 * b), scale: `${1 - .22 * b} ${1 + .16 * b}`, offset: .46 },
        { translate: at(1 - .02 * b), scale: `${1 + .12 * b} ${1 - .09 * b}`, offset: .64 },
        { translate: at(1), scale: `${1 - .05 * b} ${1 + .04 * b}`, offset: .82 },
        { translate: at(1), scale: '1 1' }], { duration: 620, easing: 'ease-out' });
    }
  });
})();
