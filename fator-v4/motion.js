/* motion.js: mini motor de keyframes para anuncios em HTML (sem dependencias).
   Cada elemento recebe keyframes por tempo; seek(t) desenha o quadro exato.
   API:
     M.k(sel, [[t, {props}, ease?], ...])   props: o (opacity), x, y, s (scale), r (rot),
                                          blur, w (width px), clip (0..1 revelar da esquerda)
     M.words(sel, t0, step)                 revela palavra por palavra (sobe + desfoca)
     M.count(sel, t0, t1, from, to, fmt)    contador numerico
     M.type(sel, t0, cps)                   digitacao com caret
     props extras: h, rad (morph de forma: largura/altura/raio), sx/sy (escala por eixo),
                   draw (0..1 desenha path SVG). M.on(fn) roda fn(t) a cada quadro (loops continuos).
     M.DURATION = segundos;  window.seek = M.seek
*/
const E = {
  lin: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  expo: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inout: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  // elastica fina: passa ~6% e assenta rapido (estilo PicPay). snap: in-out agressivo p/ camera
  el: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t) * Math.cos(t * Math.PI * 2.5)),
  elS: t => (t === 1 ? 1 : 1 - Math.pow(2, -12 * t) * Math.cos(t * Math.PI * 1.6)),
  snap: t => (t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2),
  spring: t => 1 - Math.cos(t * 4.5 * Math.PI) * Math.exp(-t * 6),
};
const DEF = { o: 1, x: 0, y: 0, s: 1, r: 0, blur: 0, w: null, h: null, rad: null, clip: 1, draw: 1, sx: 1, sy: 1 };
const M = {
  DURATION: 10, tracks: [], hooks: [],
  k(sel, keys) { document.querySelectorAll(sel).forEach(el => this.k_el(el, keys)); return this; },
  on(fn) { this.hooks.push(fn); return this; },
  words(sel, t0, step = .08, dur = .45) {
    document.querySelectorAll(sel).forEach(el => {
      const parts = el.innerHTML.trim().split(/\s+(?![^<]*>)/);
      el.innerHTML = parts.map(w => `<span class="w" style="display:inline-block">${w}</span>`).join(' ');
      el.querySelectorAll('.w').forEach((w, i) => this.k_el(w, [[t0 + i * step, { o: 0, y: 30, blur: 8 }], [t0 + i * step + dur, { o: 1, y: 0, blur: 0 }, 'expo']]));
    });
    return this;
  },
  // varias chamadas no mesmo elemento se SOMAM (keys mescladas e ordenadas por tempo)
  k_el(el, keys) { const tr = this.tracks.find(x => x.el === el);
    if (tr) { tr.keys = tr.keys.concat(keys).sort((a, b) => a[0] - b[0]); } else this.tracks.push({ el, keys: [...keys].sort((a, b) => a[0] - b[0]) }); },
  count(sel, t0, t1, a, b, fmt = v => Math.round(v).toLocaleString('pt-BR')) {
    const el = document.querySelector(sel);
    this.on(t => { const p = E.expo(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))); el.textContent = fmt(a + (b - a) * p); });
    return this;
  },
  type(sel, t0, cps = 28) {
    const el = document.querySelector(sel), full = el.textContent; el.textContent = '';
    this.on(t => { const n = Math.max(0, Math.floor((t - t0) * cps)); el.textContent = full.slice(0, n) + (t > t0 && n < full.length && Math.floor(t * 3) % 2 ? '|' : ''); });
    return this;
  },
  val(keys, t, prop) {
    let prev = null;
    for (const [kt, props, ease] of keys) {
      if (!(prop in props)) continue;
      if (t < kt) {
        if (!prev) return props[prop];
        const p = (E[ease] || E.out)((t - prev[0]) / (kt - prev[0]));
        return prev[1] + (props[prop] - prev[1]) * p;
      }
      prev = [kt, props[prop]];
    }
    return prev ? prev[1] : DEF[prop];
  },
  seek(t) {
    for (const { el, keys } of M.tracks) {
      const v = p => M.val(keys, t, p);
      const has = p => keys.some(k => p in k[1]);
      el.style.opacity = v('o');
      el.style.transform = `translate(${v('x')}px,${v('y')}px) scale(${v('s') * v('sx')},${v('s') * v('sy')}) rotate(${v('r')}deg)`;
      if (has('blur')) el.style.filter = `blur(${v('blur')}px)`;
      if (has('w')) el.style.width = v('w') + 'px';
      if (has('clip')) el.style.clipPath = `inset(0 ${(1 - v('clip')) * 100}% 0 0)`;
      if (has('h')) el.style.height = v('h') + 'px';
      if (has('rad')) el.style.borderRadius = v('rad') + 'px';
      if (has('draw')) { // SVG path: desenha o traco (0..1)
        if (!el._len) { el._len = el.getTotalLength(); el.style.strokeDasharray = el._len; }
        el.style.strokeDashoffset = (1 - v('draw')) * el._len;
      }
    }
    M.hooks.forEach(f => f(t));
  },
};
window.M = M; window.E = E;
window.seek = t => M.seek(t);
Object.defineProperty(window, 'DURATION', { get: () => M.DURATION });
// preview ao vivo no navegador: abrir o .html com #play
if (location.hash === '#play') { const s = performance.now(); const loop = () => { M.seek(((performance.now() - s) / 1000) % M.DURATION); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
