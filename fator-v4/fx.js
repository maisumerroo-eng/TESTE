/* fx.js: receitas do PicPay/Pinguim prontas para reuso (requer motion.js antes).
   Cada funcao monta keyframes/hooks no motor M. Medidas tiradas quadro a quadro (10 fps) do comercial PicPay.

   FX.ticker(sel, events, opts)    numero que SALTA a cada evento (clique) com rolagem + pulo de escala
   FX.letters(sel, t0, step)       texto/wordmark montado letra a letra (P-i-c-P-a-y)
   FX.burst(host, cx, cy, t0, o)   estilhacos triangulares saindo do centro (sucesso)
   FX.check(host, cx, cy, t0, o)   circulo cresce -> check se desenha -> halo pulsa (+ burst)
   FX.ribbon(pathSel, t0, o)       faixa grossa da marca varre a tela (troca de fundo)
   FX.ghostLogo(pathSel, t0, o)    simbolo da marca em traco tom-sobre-tom no fundo, desenhando e girando devagar
   FX.wipeUp(sel, t0, dur)         cor solida sobe de baixo cobrindo tudo (fecha a historia)
   FX.slider(knob, label, t0, o)   "deslize para pagar": botao segura, anel de progresso, desliza, texto some
   FX.cursor(id, host, o)          cursor com avatar redondo (foto) + sombra; o.path = [[t,x,y,click?],...]
   FX.chips(sel, t0, o)            carrossel de valores que desliza; o chip escolhido acende
*/
const FX = {
  ticker(sel, events, o = {}) {
    const el = document.querySelector(sel), fmt = o.fmt || (v => 'R$ ' + Math.round(v).toLocaleString('pt-BR'));
    const roll = o.roll || .18, base = o.from || 0; // cada evento [t, valor]: rola do valor anterior ate o novo
    M.on(t => { let v = base;
      for (let i = 0; i < events.length; i++) { const [te, val] = events[i]; if (t < te) break;
        const prev = i ? events[i - 1][1] : base, p = Math.min(1, (t - te) / roll); v = prev + (val - prev) * (1 - Math.pow(1 - p, 3)); }
      el.textContent = fmt(v); });
    M.k(sel, events.flatMap(([te]) => [[te, { s: 1 }], [te + .06, { s: 1.12 }], [te + .22, { s: 1 }, 'back']]));
  },
  letters(sel, t0, step = .07, o = {}) {
    document.querySelectorAll(sel).forEach(el => {
      const txt = el.textContent; el.innerHTML = [...txt].map(c => `<span class="lt" style="display:inline-block;white-space:pre">${c}</span>`).join('');
      el.querySelectorAll('.lt').forEach((s, i) => M.k_el(s, [[t0 + i * step, { o: 0, y: o.y ?? 40, s: o.s ?? .6, blur: 6 }], [t0 + i * step + .35, { o: 1, y: 0, s: 1, blur: 0 }, 'back']]));
    });
  },
  burst(host, cx, cy, t0, o = {}) {
    const n = o.n || 26, cols = o.colors || ['#fff'], dur = o.dur || .9, h = document.querySelector(host), els = [];
    for (let i = 0; i < n; i++) { const d = document.createElement('div'); const sz = 10 + (i * 7) % 14;
      d.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:0;height:0;border-left:${sz/2}px solid transparent;border-right:${sz/2}px solid transparent;border-bottom:${sz}px solid ${cols[i % cols.length]};opacity:0`;
      h.appendChild(d); els.push(d); }
    M.on(t => els.forEach((d, i) => { const p = (t - t0) / dur; if (p < 0 || p > 1) { d.style.opacity = 0; return; }
      const a = i / n * 6.283 + (i % 3) * .21, dist = (o.r || 300) * (.55 + ((i * 37) % 45) / 100) * (1 - Math.pow(1 - p, 3));
      d.style.opacity = 1 - p * p; d.style.transform = `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist + p * p * 90}px) rotate(${a * 57 + p * 420}deg)`; }));
  },
  check(host, cx, cy, t0, o = {}) {
    const r = o.r || 110, col = o.color || '#21c25e', h = document.querySelector(host), id = 'ck' + Math.round(t0 * 100);
    h.insertAdjacentHTML('beforeend', `<div id="${id}h" style="position:absolute;left:${cx - r * 1.6}px;top:${cy - r * 1.6}px;width:${r * 3.2}px;height:${r * 3.2}px;border-radius:50%;background:${col};opacity:0"></div>
      <svg id="${id}" style="position:absolute;left:${cx - r}px;top:${cy - r}px;overflow:visible" width="${r * 2}" height="${r * 2}" viewBox="0 0 100 100">
      <circle id="${id}c" cx="50" cy="50" r="50" fill="${col}"/><path id="${id}p" d="M29 52 L44 66 L72 36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    M.k('#' + id + 'c', [[t0, { s: 0 }], [t0 + .35, { s: 1 }, 'back']]);
    document.querySelector('#' + id + 'c').style.transformOrigin = '50px 50px';
    M.k('#' + id + 'p', [[t0 + .25, { draw: 0 }], [t0 + .55, { draw: 1 }, 'expo']]);
    M.k('#' + id + 'h', [[0, { o: 0 }], [t0 + .29, { o: 0 }], [t0 + .3, { o: .35, s: .4 }], [t0 + 1.0, { o: 0, s: 1.1 }, 'out']]); // halo pulsa
    if (o.burst !== false) FX.burst(host, cx, cy, t0 + .2, { colors: o.burstColors || [col, '#fff'], r: r * 2.6 });
    return id;
  },
  ribbon(pathSel, t0, o = {}) { M.k(pathSel, [[t0, { draw: 0, o: 1 }], [t0 + (o.dur || .55), { draw: 1 }, 'inout'], [t0 + (o.hold || .9), { o: 1 }], [t0 + (o.hold || .9) + .25, { o: 0 }]]); },
  ghostLogo(pathSel, t0, o = {}) {
    M.k(pathSel, [[t0, { draw: 0, o: o.op || .35 }], [t0 + (o.dur || 1.6), { draw: 1 }, 'out']]);
    const el = document.querySelector(pathSel); M.on(t => { if (t > t0) el.style.rotate = `${(t - t0) * (o.spin ?? 4)}deg`; });
  },
  wipeUp(sel, t0, dur = .45) { M.k(sel, [[0, { y: 2000 }], [t0, { y: 2000 }], [t0 + dur, { y: 0 }, 'inout']]); },
  slider(knob, label, t0, o = {}) {
    const dist = o.dist || 520, hold = o.hold || .5;
    M.k(knob, [[t0, { s: 1, x: 0 }], [t0 + .08, { s: .9 }], [t0 + hold, { s: .9, x: 0 }], [t0 + hold + .45, { s: 1, x: dist }, 'inout']]);
    M.k(label, [[t0 + hold, { o: 1, x: 0 }], [t0 + hold + .35, { o: 0, x: 80 }, 'inout']]);
  },
  cursor(id, host, o = {}) {
    document.querySelector(host).insertAdjacentHTML('beforeend', `<div id="${id}" style="position:absolute;left:0;top:0;z-index:60">
      <svg width="${o.size || 80}" height="${o.size || 80}" viewBox="0 0 24 24" style="filter:drop-shadow(0 6px 10px #0006)"><path d="M3 2l7 19 2.6-7.4L20 11z" fill="#111" stroke="#fff" stroke-width="1.3"/></svg>
      ${o.img ? `<img src="${o.img}" style="position:absolute;left:${(o.size || 80) * .55}px;top:${(o.size || 80) * .75}px;width:${o.av || 74}px;height:${o.av || 74}px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 6px 16px #0005">` :
      o.label ? `<div style="position:absolute;left:${(o.size || 80) * .6}px;top:${(o.size || 80) * .85}px;padding:8px 18px;border-radius:20px;background:${o.color || '#111'};color:#fff;font:700 26px Inter;white-space:nowrap">${o.label}</div>` : ''}</div>`);
    const keys = [[0, { o: 0 }]];
    o.path.forEach(([t, x, y, click], i) => { if (i === 0) keys.push([t - .01, { o: 0, x, y }], [t + .12, { o: 1 }]);
      keys.push([t, { x, y }, 'expo']); if (click) keys.push([t + .02, { s: 1 }], [t + .1, { s: .8 }], [t + .24, { s: 1 }, 'back']); });
    if (o.out) keys.push([o.out, { o: 1 }], [o.out + .2, { o: 0 }]);
    M.k('#' + id, keys);
  },
  chips(sel, t0, o = {}) { // container com filhos .chip; desliza e acende o indice o.pick
    const c = document.querySelector(sel), kids = [...c.children], w = o.step || 240;
    M.k(sel, [[t0, { x: 0 }], [t0 + .5, { x: -(o.pick || 0) * w }, 'inout'], [t0 + (o.after || 1.4), { x: -(o.pick || 0) * w }], [t0 + (o.after || 1.4) + .6, { x: -(o.pick || 0) * w - (o.drift || 2) * w }, 'inout']]);
    M.k_el(kids[o.pick || 0], [[t0 + .45, { s: 1 }], [t0 + .55, { s: 1.12 }], [t0 + .75, { s: 1 }, 'back']]);
    M.on(t => kids.forEach((k, i) => k.classList.toggle('on', i === (o.pick || 0) && t >= t0 + .5)));
  },
};
window.FX = FX;
