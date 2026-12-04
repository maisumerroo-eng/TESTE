// Mola no estilo Apple para site sem build (modos/fluido.md).
// Parâmetros de designer: amortecimento (1 = sem quicar, 0.8 = quica pouco) e resposta (s, menor = mais rápido).
// Interrompível: mudar o alvo mantém posição e velocidade atuais (sem tranco na reversão).
// Uso: const m = mola({ valor: 0, amortecimento: 1, resposta: 0.4, aoMudar: v => el.style.translate = `0 ${v}px` });
//      m.para(300, { velocidade: vSoltura });  m.parar();  m.valor  m.velocidade
export function mola({ valor = 0, amortecimento = 1, resposta = 0.4, aoMudar = () => {}, aoAssentar = () => {} } = {}) {
  const k = (2 * Math.PI / resposta) ** 2, c = 4 * Math.PI * amortecimento / resposta; // massa 1
  let x = valor, v = 0, alvo = valor, raf = 0, ultimo = 0;
  const passo = (t) => {
    let dt = Math.min((t - ultimo) / 1000, 1 / 30); ultimo = t;
    for (let i = 0; i < 4; i++) { const h = dt / 4; v += (-k * (x - alvo) - c * v) * h; x += v * h; }
    if (Math.abs(v) < 0.5 && Math.abs(x - alvo) < 0.5) { x = alvo; v = 0; raf = 0; aoMudar(x); aoAssentar(x); return; }
    aoMudar(x); raf = requestAnimationFrame(passo);
  };
  const api = {
    get valor() { return x; }, get velocidade() { return v; },
    para(novo, { velocidade } = {}) { alvo = novo; if (velocidade !== undefined) v = velocidade;
      if (!raf) { ultimo = performance.now(); raf = requestAnimationFrame(passo); } return api; },
    fixar(novo) { api.parar(); x = alvo = novo; v = 0; aoMudar(x); return api; }, // arraste 1:1 e movimento reduzido
    parar() { cancelAnimationFrame(raf); raf = 0; return api; },
  };
  return api;
}
// Onde o gesto vai parar (decaimento da rolagem; 0.998 normal, 0.99 mais curto). v em px/s.
export const projeta = (v, d = 0.998) => (v / 1000) * d / (1 - d);
// Borda elástica: quanto mais passa do limite, menos acompanha.
export const elastico = (passou, tamanho, c = 0.55) => (passou * tamanho * c) / (tamanho + c * Math.abs(passou));
// Velocidade de soltura pelas últimas ~100 ms de pointermove: hist = [{t, x}]
export function velocidadeDe(hist) {
  const fim = hist[hist.length - 1], ini = hist.find(p => fim.t - p.t <= 100) || hist[0];
  return fim.t > ini.t ? (fim.x - ini.x) / ((fim.t - ini.t) / 1000) : 0;
}
