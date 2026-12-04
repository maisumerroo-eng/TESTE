// Hero da Dra. Camila: profundidade por camadas + dentinho vivo (modo Fluido: molas interrompíveis).
// Ação na hero: o dentinho acena (laço de convite), olha para o cursor/dedo, pisca, pula ao toque e pode ser arrastado.
import { mola, velocidadeDe } from './mola.js';

const WHATSAPP = ''; // PENDENTE: número da Dra. com DDI e DDD, ex.: '5562999999999' (não inventar)
const FALAS = ['oi!', 'tudo bem?', 'bora escovar?', 'me arrasta!', 'vem me visitar!'];

const hero = document.querySelector('[data-hero]');
const palco = hero.querySelector('[data-palco]');
const dente = hero.querySelector('[data-dente]');
const toque = dente.querySelector('.dente-toque');
const corpo = dente.querySelector('[data-dente-mola]');
const braco = dente.querySelector('[data-braco]');
const olhos = [...dente.querySelectorAll('[data-palpebra]')];
const balao = hero.querySelector('[data-balao]');
const fala = hero.querySelector('[data-fala]');
const cta = hero.querySelector('[data-cta]');
const acao = hero.querySelector('.acao');
const camadas = [...hero.querySelectorAll('.camada')];
const mqReduz = matchMedia('(prefers-reduced-motion: reduce)');
let reduz = mqReduz.matches;

// ---------- link do WhatsApp (só com número real) ----------
if (WHATSAPP) cta.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(cta.dataset.waTexto)}`;

// ---------- entrada ----------
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('entrou')));

// ---------- profundidade por camadas (mouse e giroscópio) ----------
camadas.forEach(c => c.style.setProperty('--k', (parseFloat(c.dataset.prof || 0) * 40).toFixed(2)));
const px = mola({ amortecimento: 1, resposta: 0.9, aoMudar: v => hero.style.setProperty('--px', v.toFixed(4)) });
const py = mola({ amortecimento: 1, resposta: 0.9, aoMudar: v => hero.style.setProperty('--py', v.toFixed(4)) });
function inclina(nx, ny) { if (reduz) return; px.para(nx); py.para(ny); }
hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const r = hero.getBoundingClientRect();
  inclina(((e.clientX - r.left) / r.width - 0.5) * -2, ((e.clientY - r.top) / r.height - 0.5) * -2);
}, { passive: true });
hero.addEventListener('pointerleave', () => inclina(0, 0));
let giroPedido = false;
function ouveGiro() {
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    inclina(Math.max(-1, Math.min(1, e.gamma / 25)) * -1, Math.max(-1, Math.min(1, (e.beta - 40) / 25)) * -1);
  }, { passive: true });
}
hero.addEventListener('pointerdown', () => {
  if (giroPedido || reduz) return; giroPedido = true;
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') D.requestPermission().then(s => s === 'granted' && ouveGiro()).catch(() => {});
  else if (D) ouveGiro();
}, { once: false });

// ---------- dentinho: molas ----------
const est = { x: 0, y: 0, r: 0, sx: 1, sy: 1, braco: 0, bob: 0 };
const pinta = () => {
  corpo.style.setProperty('--dx', `${est.x}px`);
  corpo.style.setProperty('--dy', `${est.y + est.bob}px`);
  corpo.style.setProperty('--dr', `${est.r}deg`);
  corpo.style.setProperty('--sx', est.sx.toFixed(3));
  corpo.style.setProperty('--sy', est.sy.toFixed(3));
  braco.style.setProperty('--braco', `${est.braco}deg`);
};
const mx = mola({ amortecimento: 0.62, resposta: 0.42, aoMudar: v => { est.x = v; pinta(); } });
const my = mola({ amortecimento: 0.55, resposta: 0.42, aoMudar: v => { est.y = v; pinta(); } });
const mr = mola({ amortecimento: 0.5, resposta: 0.5, aoMudar: v => { est.r = v; pinta(); } });
const msx = mola({ valor: 1, amortecimento: 0.4, resposta: 0.32, aoMudar: v => { est.sx = v; est.sy = 2 - v; pinta(); } });
const mb = mola({ amortecimento: 0.45, resposta: 0.3, aoMudar: v => { est.braco = v; pinta(); } });
const tam = () => dente.getBoundingClientRect().width;

// aceno: função pura do tempo (acao-na-hero.md §1), um relógio só
let acenando = 0;
function acena(vezes = 3, rapido = false) {
  if (reduz) return;
  const ini = performance.now(), dur = (rapido ? 260 : 360) * vezes;
  const id = ++acenando; dente.classList.add('acenando');
  const passo = t => {
    if (id !== acenando) return;
    const k = Math.min(1, (t - ini) / dur);
    const env = Math.sin(Math.PI * Math.min(1, k * 1.15)); // entra e sai suave
    est.braco = -24 * Math.sin(k * vezes * 2 * Math.PI) * env - 4 * env;
    pinta();
    if (k < 1) requestAnimationFrame(passo); else { dente.classList.remove('acenando'); mb.fixar(est.braco); mb.para(0); }
  };
  requestAnimationFrame(passo);
}

// balanço parado (respira) e laço de convite
let ultimaInteracao = performance.now(), visivel = true, arrastando = false;
const respira = t => {
  if (!reduz && visivel && !arrastando) { est.bob = Math.sin(t / 620) * tam() * 0.008; pinta(); }
  requestAnimationFrame(respira);
};
requestAnimationFrame(respira);
setInterval(() => {
  if (reduz || !visivel || arrastando) return;
  if (performance.now() - ultimaInteracao > 2500) acena(2);
}, 6000);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(hero);

// olhos que seguem o cursor ou o alvo
let alvoOlhar = null; // elemento a olhar (o botão no hover)
function olhaPara(cx, cy) {
  if (reduz) return;
  olhos.forEach(o => {
    const r = o.getBoundingClientRect();
    const ex = r.left + r.width / 2, ey = r.top + r.height / 2;
    const a = Math.atan2(cy - ey, cx - ex), d = Math.min(1, Math.hypot(cx - ex, cy - ey) / 300);
    o.style.setProperty('--ox', `${(Math.cos(a) * 0.9 * d).toFixed(2)}px`);
    o.style.setProperty('--oy', `${(Math.sin(a) * 0.7 * d).toFixed(2)}px`);
  });
}
addEventListener('pointermove', e => { if (!alvoOlhar) olhaPara(e.clientX, e.clientY); }, { passive: true });
function pisca() {
  if (!reduz) { olhos.forEach(o => o.style.setProperty('--pisca', '.12')); setTimeout(() => olhos.forEach(o => o.style.setProperty('--pisca', '1')), 110); }
  setTimeout(pisca, 2400 + Math.random() * 2600);
}
setTimeout(pisca, 1800);

// fala
let iFala = 0;
function fala_(texto) {
  balao.classList.remove('board');
  fala.textContent = texto ?? FALAS[iFala = (iFala + 1) % FALAS.length];
  balao.classList.remove('troca'); void balao.offsetWidth; balao.classList.add('troca');
}

// toque = pulo com mola; arraste 1:1 com volta de mola (modo Fluido §2 e §3)
let ini = null, hist = [], passouLimiar = false;
toque.addEventListener('pointerdown', e => {
  ultimaInteracao = performance.now();
  toque.setPointerCapture(e.pointerId);
  ini = { x: e.clientX - est.x, y: e.clientY - est.y, cx: e.clientX, cy: e.clientY };
  hist = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }]; passouLimiar = false;
  if (!reduz) msx.para(1.06, { velocidade: 2 });
});
toque.addEventListener('pointermove', e => {
  if (!ini) return;
  hist.push({ t: e.timeStamp, x: e.clientX, y: e.clientY }); if (hist.length > 12) hist.shift();
  if (!passouLimiar && Math.hypot(e.clientX - ini.cx, e.clientY - ini.cy) > 10) { passouLimiar = true; arrastando = true; }
  if (passouLimiar && !reduz) {
    const lim = tam() * 0.9;
    mx.fixar(Math.max(-lim, Math.min(lim, e.clientX - ini.x)));
    my.fixar(Math.max(-lim, Math.min(lim * 0.5, e.clientY - ini.y)));
    mr.para(Math.max(-14, Math.min(14, (e.clientX - hist[0].x) * 0.25)));
  }
});
const solta = e => {
  if (!ini) return;
  const vx = velocidadeDe(hist.map(h => ({ t: h.t, x: h.x })));
  const vy = velocidadeDe(hist.map(h => ({ t: h.t, x: h.y })));
  if (passouLimiar) {
    mx.para(0, { velocidade: vx }); my.para(0, { velocidade: vy }); mr.para(0);
    msx.para(1); fala_('uiii!'); acena(2, true);
  } else if (e.type === 'pointerup') {
    if (!reduz) { my.para(0, { velocidade: -tam() * 4.2 }); msx.fixar(0.86); msx.para(1, { velocidade: 4 }); mr.para(0, { velocidade: 60 }); }
    fala_(); acena(1, true);
  }
  ini = null; arrastando = false; ultimaInteracao = performance.now();
};
toque.addEventListener('pointerup', solta);
toque.addEventListener('pointercancel', solta);
toque.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); solta({ type: 'pointerup' }); ini = { x: 0, y: 0, cx: 0, cy: 0 }; hist = [{ t: 0, x: 0, y: 0 }]; passouLimiar = false; solta({ type: 'pointerup' }); } });

// botão: o dentinho olha para ele e acena rápido; a escova escova
const focaCta = on => {
  acao.classList.toggle('ativa', on); palco.classList.toggle('cta-ativa', on);
  alvoOlhar = on ? cta : null;
  if (on) { const r = cta.getBoundingClientRect(); olhaPara(r.left + r.width / 2, r.top + r.height / 2); acena(2, true); ultimaInteracao = performance.now(); }
};
cta.addEventListener('pointerenter', () => focaCta(true));
cta.addEventListener('pointerleave', () => focaCta(false));
cta.addEventListener('focus', () => focaCta(true));
cta.addEventListener('blur', () => focaCta(false));

// entrada do dentinho: sai de trás do ombro dela, balão aparece, acena
function entra() {
  if (reduz) { balao.classList.add('on'); return; }
  const w = tam();
  mx.fixar(w * 0.28); my.fixar(w * 0.18); msx.fixar(0.9);
  setTimeout(() => { mx.para(0); my.para(0); msx.para(1, { velocidade: 2 }); }, 850);
  setTimeout(() => { balao.classList.add('on'); acena(3); }, 1250);
}
entra();

// movimento reduzido ao vivo (qualidade.md)
mqReduz.addEventListener('change', e => {
  reduz = e.matches;
  if (reduz) { [px, py].forEach(m => m.fixar(0)); [mx, my, mr].forEach(m => m.fixar(0)); msx.fixar(1); est.bob = 0; est.braco = 0; pinta(); balao.classList.add('on'); }
});

// QA: congelar estado (acao-na-hero.md §5)
window.__ready = true;
