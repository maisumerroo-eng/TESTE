// Seções: chips de idade (S2 e S7), mensagem pronta do WhatsApp, saudação por período, frase que acende (S3), FAQ de uma aberta por vez.
const WHATSAPP = ''; // PENDENTE: número da Dra. (DDI+DDD+número). Sem número, os botões levam para #agendar.
const reduz = matchMedia('(prefers-reduced-motion: reduce)');

// saudação pelo relógio do aparelho (nada sai dele)
const h = new Date().getHours();
const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
document.querySelectorAll('[data-saudacao]').forEach(el => { el.textContent = h < 5 ? 'Oi!' : saud + '!'; });

// idade escolhida (S2 e S7 compartilham; fica só na página)
let idade = 'até 3 anos';
function marca(grupo, botao) {
  grupo.querySelectorAll('.chip').forEach(c => { const on = c === botao; c.classList.toggle('on', on); c.setAttribute('aria-checked', on); });
}
document.querySelectorAll('[data-chips]').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  idade = b.dataset.idade;
  document.querySelectorAll('[data-chips]').forEach(gr => marca(gr, [...gr.querySelectorAll('.chip')].find(c => c.dataset.idade === idade)));
  atualizaLinks();
}));
// setas no radiogroup
document.querySelectorAll('[data-chips]').forEach(g => g.addEventListener('keydown', e => {
  if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
  const cs = [...g.querySelectorAll('.chip')], i = cs.findIndex(c => c.classList.contains('on'));
  const n = cs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : cs.length - 1)) % cs.length];
  n.focus(); n.click(); e.preventDefault();
}));

function texto(el) {
  if (el.dataset.waTexto) return el.dataset.waTexto;
  return `${saud}, Dra. Camila! Quero agendar a primeira consulta do meu filho. Ele tem ${idade}.`;
}
function atualizaLinks() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    if (WHATSAPP) a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto(a))}`;
    a.dataset.mensagem = texto(a);
  });
}
atualizaLinks();

// FAQ: uma aberta por vez
document.querySelectorAll('[data-faq]').forEach(f => f.addEventListener('toggle', e => {
  if (e.target.open) f.querySelectorAll('details[open]').forEach(d => { if (d !== e.target) d.open = false; });
}, true));

// S3: a frase acende quando entra na tela (estado final visível sem JS e com movimento reduzido)
const frase = document.querySelector('[data-acende]');
if (frase) {
  if (reduz.matches || !('IntersectionObserver' in window)) frase.classList.add('acesa');
  else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { frase.classList.add('acesa'); o.disconnect(); } }, { threshold: .6 }).observe(frase);
}

// barra de agendar (celular): aparece depois da hero e some no bloco final, que já tem o botão grande
const heroEl = document.querySelector('[data-hero]'), fimEl = document.querySelector('.s7');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => document.body.classList.toggle('passou-hero', !e.isIntersecting), { threshold: .15 }).observe(heroEl);
  if (fimEl) new IntersectionObserver(([e]) => document.body.classList.toggle('no-fim', e.isIntersecting), { threshold: .25 }).observe(fimEl);
}
