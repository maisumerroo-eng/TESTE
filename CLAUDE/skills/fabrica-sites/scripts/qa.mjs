// QA de site estático. Uso:
//   node qa.mjs <baseURL> <pagina1.html> [pagina2.html ...]
// Escreve docs/qa.md e docs/shots/*.png na pasta atual. Terminal: 1 linha por falha, ou "OK".
// Passadas: 1440 e 390 (completa), 320 e 768 (overflow, toque), 1280x720, 1024x768 e 820x1180 (CTA na dobra),
// JS desligado (nenhum conteúdo some) e movimento reduzido (nada some, nada infinito rodando).
// "aviso:" não reprova (peso, virtude, tira de números, img sem tamanho).
// docs/qa-renuncias.md (opcional): 1 linha por falso positivo, "- trecho da falha | motivo". Falha que contém o
// trecho vira RENÚNCIA no relatório, nunca some em silêncio. Sem motivo, não vale.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// require acha o Playwright global; import ESM não.
const { chromium } = createRequire(process.cwd() + '/')('playwright');

const [base, ...pages] = process.argv.slice(2);
if (!base || !pages.length) {
  console.error('uso: node qa.mjs <baseURL> <pagina.html> [...]');
  process.exit(2);
}

// modo: full = tudo; leve = overflow e toque; dobra = só o CTA na primeira tela
const VIEWPORTS = [
  { w: 1440, h: 900, modo: 'full' }, { w: 390, h: 844, modo: 'full' },
  { w: 320, h: 640, modo: 'leve' }, { w: 768, h: 1024, modo: 'leve' },
  { w: 1280, h: 720, modo: 'dobra' }, { w: 1024, h: 768, modo: 'dobra' }, { w: 820, h: 1180, modo: 'dobra' },
];
// Fonte única: ../cliches.txt (1 por linha, # = comentário).
const CLICHES = readFileSync(new URL('../cliches.txt', import.meta.url), 'utf8')
  .split('\n').map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith('#'));
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const VIRTUDE = /\b(honest[oa]s?|genu[ií]n[oa]s?|de verdade|sem enrola[cç][aã]o|com carinho)\b/giu;
const orcamentoKiB = { imagemAviso: 250, imagemFalha: 800, total: 2400, fontes: 4 };

mkdirSync('docs/shots', { recursive: true });
const falhas = [];
const avisos = [];
const url = (p) => `${base.replace(/\/$/, '')}/${p}`;
const browser = await chromium.launch();

// Executado no navegador. Elementos com texto que estão com opacity ~0 ou visibility hidden (sem display:none).
function escondidos() {
  const out = [];
  for (const el of document.body.querySelectorAll('h1,h2,h3,h4,p,li,a,button,span,figcaption,blockquote,label')) {
    if (!el.innerText || !el.innerText.trim()) continue;
    let op = 1, oculto = false, vis = true;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none') { oculto = true; break; }
      op *= parseFloat(s.opacity);
      if (n === el && s.visibility === 'hidden') vis = false;
    }
    if (oculto) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (op < 0.05 || !vis) out.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '') + ' "' + el.innerText.trim().slice(0, 24) + '"');
  }
  return out;
}
async function rolaTudo(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, hasTouch: vp.w < 800, isMobile: vp.w < 500 });
  for (const p of pages) {
    const page = await ctx.newPage();
    const erros = [];
    const imgs = []; const fontes = new Set();
    page.on('pageerror', (e) => erros.push(e.message));
    page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    if (vp.modo === 'full' && vp.w > 800) {
      page.on('response', async (res) => {
        try {
          const t = res.headers()['content-type'] || '';
          if (t.startsWith('image/')) imgs.push([res.url(), (await res.body()).length]);
          else if (/font|woff/.test(t)) fontes.add(res.url());
        } catch { /* resposta já descartada */ }
      });
    }
    const tag = `${p}@${vp.w}`;
    try {
      await page.goto(url(p), { waitUntil: 'networkidle', timeout: 30000 });
    } catch (e) {
      falhas.push(`${tag}: não carregou (${e.message.split('\n')[0]})`);
      await page.close();
      continue;
    }

    if (vp.modo === 'dobra') {
      const f = await page.evaluate(() => {
        const cta = [...document.querySelectorAll('[data-cta], .cta, a[href*="wa.me"], a[href*="whatsapp"], main a.btn, header ~ * a.btn')]
          .find((e) => e.getBoundingClientRect().width > 0);
        if (!cta) return null;
        const r = cta.getBoundingClientRect();
        return { baixo: Math.round(r.bottom), h: window.innerHeight, escondido: getComputedStyle(cta).visibility === 'hidden' };
      });
      if (!f) avisos.push(`${tag}: sem CTA identificável (marque o principal com data-cta)`);
      else if (f.baixo > f.h) falhas.push(`${tag}: CTA principal fora da primeira tela (termina em ${f.baixo}px, tela ${f.h}px)`);
      await page.close();
      continue;
    }

    await rolaTudo(page);
    const r = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const largos = overflow > 0
        ? [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
            .slice(0, 3).map((el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''))
        : [];
      const quebradas = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !i.src.endsWith('.svg')).map((i) => i.getAttribute('src')).slice(0, 5);
      const semAlt = [...document.images].filter((i) => !i.hasAttribute('alt')).length;
      // alvo de toque: controles visíveis menores que 44 px; link solto no meio de texto corrido não conta
      const pequenos = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button]')]
        .filter((el) => {
          const rc = el.getBoundingClientRect(); const s = getComputedStyle(el);
          if (rc.width < 1 || rc.height < 1 || s.visibility === 'hidden' || s.display === 'none') return false;
          if (el.tagName === 'A' && s.display === 'inline' && el.closest('p,li,dd,blockquote,figcaption')) return false;
          return rc.width < 44 || rc.height < 44;
        })
        .slice(0, 40).map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '') + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height));
      const meta = {
        title: (document.title || '').trim(),
        desc: !!document.querySelector('meta[name=description][content]:not([content=""])'),
        ogImg: !!document.querySelector('meta[property="og:image"][content]'),
        ogTitle: !!document.querySelector('meta[property="og:title"][content]'),
      };
      const wa = [...document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]')].filter((a) => !/[?&]text=/.test(a.href)).length;
      const larg = [...document.images].filter((i) => i.currentSrc && i.naturalWidth && i.clientWidth && i.naturalWidth > i.clientWidth * 2.2 + 1).length;
      const semTam = [...document.images].filter((i) => !(i.getAttribute('width') && i.getAttribute('height')) && !getComputedStyle(i).aspectRatio.match(/\d/) && i.getBoundingClientRect().top > window.innerHeight * 1.5 + window.scrollY && i.loading !== 'lazy').length;
      return { overflow, largos, quebradas, semAlt, pequenos, meta, wa, larg, semTam, canvas: document.querySelectorAll('canvas').length, texto: document.body.innerText };
    });

    if (r.overflow > 0) falhas.push(`${tag}: overflow horizontal ${r.overflow}px em ${r.largos.join(', ')}`);
    if (vp.modo === 'full' || vp.w === 320) {
      if (r.quebradas.length) falhas.push(`${tag}: imagens quebradas ${r.quebradas.join(', ')}`);
      if (r.semAlt) falhas.push(`${tag}: ${r.semAlt} <img> sem alt`);
      for (const e of [...new Set(erros)].slice(0, 3)) falhas.push(`${tag}: erro JS ${e.slice(0, 160)}`);
    }
    if (vp.w <= 768 && r.pequenos.length) falhas.push(`${tag}: ${r.pequenos.length} alvos de toque abaixo de 44px (${r.pequenos.slice(0, 3).join(', ')})`);

    if (vp.modo === 'full' && vp.w > 800) {
      if (EMOJI.test(r.texto)) falhas.push(`${p}: emoji no texto visível`);
      // traço sozinho na linha = placeholder de dado vazio (ok); no meio de frase = travessão proibido
      if (r.texto.split('\n').some((l) => l.includes('—') && l.trim() !== '—')) falhas.push(`${p}: travessão (—) no texto visível`);
      const low = r.texto.toLowerCase();
      // palavra inteira (com acento); "*" no fim = radical. Evita "elevar" casar "elevador".
      const esc = (t) => t.replace(/[.?+^$()[\]{}|\\]/g, '\\$&');
      const achou = CLICHES.filter((c) => {
        const radical = c.endsWith('*');
        const corpo = esc(radical ? c.slice(0, -1) : c).replace(/\*/g, '\\p{L}*');
        return new RegExp(`(?<!\\p{L})${corpo}${radical ? '' : '(?!\\p{L})'}`, 'u').test(low);
      });
      if (achou.length) falhas.push(`${p}: clichê: ${achou.join(', ')}`);
      // sinais de cópia (aviso): virtude sobre si mesmo; tira de 3 números seguidos
      const virt = [...new Set((r.texto.match(VIRTUDE) || []).map((v) => v.toLowerCase()))];
      if (virt.length) avisos.push(`${p}: palavra de virtude sobre si (${virt.join(', ')}); troque por fato ou decisão`);
      const linhas = r.texto.split('\n').map((l) => l.trim()).filter(Boolean);
      const num = (l) => /^[\d.,+%\sxkR$mM²]{1,12}$/.test(l) && /\d/.test(l);
      for (let i = 0; i + 2 < linhas.length; i++) if (num(linhas[i]) && num(linhas[i + 1]) && num(linhas[i + 2])) { avisos.push(`${p}: tira de 3 números seguidos (sinal de cópia; só se o dado for real)`); break; }
      // meta
      if (!r.meta.title) falhas.push(`${p}: sem <title>`);
      if (!r.meta.desc) falhas.push(`${p}: sem meta description`);
      if (!r.meta.ogImg || !r.meta.ogTitle) avisos.push(`${p}: faltam og:title/og:image (ok antes da publicação, ajuste no deploy)`);
      if (r.wa) falhas.push(`${p}: ${r.wa} link(s) de WhatsApp sem mensagem pronta (?text=)`);
      // peso
      const total = imgs.reduce((s, [, b]) => s + b, 0) / 1024;
      for (const [u, b] of imgs) {
        const kib = b / 1024;
        if (kib > orcamentoKiB.imagemFalha) falhas.push(`${p}: imagem pesada ${Math.round(kib)} KiB (${u.split('/').pop()}); limite ${orcamentoKiB.imagemFalha}`);
        else if (kib > orcamentoKiB.imagemAviso) avisos.push(`${p}: imagem ${Math.round(kib)} KiB (${u.split('/').pop()}); alvo até ${orcamentoKiB.imagemAviso}, hero até 400`);
      }
      if (total > orcamentoKiB.total) falhas.push(`${p}: imagens somam ${Math.round(total)} KiB; limite ${orcamentoKiB.total}`);
      if (fontes.size > orcamentoKiB.fontes) avisos.push(`${p}: ${fontes.size} arquivos de fonte; máximo ${orcamentoKiB.fontes}`);
      if (r.larg) avisos.push(`${p}: ${r.larg} imagem(ns) com largura natural acima de 2,2x a exibida`);
      if (r.semTam) avisos.push(`${p}: ${r.semTam} <img> abaixo da dobra sem width/height e sem lazy`);
      if (r.canvas > 4) avisos.push(`${p}: ${r.canvas} canvas (WebGL: máximo 4 contextos vivos)`);
    }
    if (vp.modo === 'full') await page.screenshot({ path: `docs/shots/${p.replace(/\W+/g, '-')}-${vp.w}.png`, fullPage: false });
    await page.close();
  }
  await ctx.close();
}

// JS desligado e movimento reduzido: nada de conteúdo invisível; reduzido sem animação infinita.
for (const modo of ['semjs', 'reduzido']) {
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 1,
      javaScriptEnabled: modo !== 'semjs', reducedMotion: modo === 'reduzido' ? 'reduce' : 'no-preference',
    });
    for (const p of pages) {
      const page = await ctx.newPage();
      const tag = `${p}@${w} ${modo === 'semjs' ? 'sem JS' : 'movimento reduzido'}`;
      try { await page.goto(url(p), { waitUntil: 'networkidle', timeout: 30000 }); } catch (e) { falhas.push(`${tag}: não carregou`); await page.close(); continue; }
      if (modo === 'reduzido') await rolaTudo(page);
      const esc = await page.evaluate(escondidos);
      if (esc.length) falhas.push(`${tag}: ${esc.length} elemento(s) com texto invisível (${esc.slice(0, 3).join(', ')})`);
      if (modo === 'reduzido') {
        const inf = await page.evaluate(() => document.getAnimations().filter((a) => { const t = a.effect && a.effect.getComputedTiming(); return t && t.iterations === Infinity && !(a.effect.target && a.effect.target.closest('[aria-hidden=true]')); }).length);
        if (inf) avisos.push(`${tag}: ${inf} animação(ões) infinita(s) rodando; pare ou deixe só fade/cor`);
      }
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();

// renúncias: "- trecho | motivo"
const renuncias = existsSync('docs/qa-renuncias.md')
  ? readFileSync('docs/qa-renuncias.md', 'utf8').split('\n').map((l) => l.replace(/^-\s*/, '').split('|').map((s) => s.trim())).filter((x) => x[0] && x[1])
  : [];
const abertas = []; const renunciadas = [];
for (const f of falhas) {
  const m = renuncias.find(([t]) => f.includes(t));
  (m ? renunciadas : abertas).push(m ? `${f} (renúncia: ${m[1]})` : f);
}
const status = abertas.length ? 'ABERTO' : renunciadas.length ? 'RENÚNCIA' : 'OK';
const corpo = [...abertas.map((f) => `- ${f}`), ...renunciadas.map((f) => `- renúncia: ${f}`), ...avisos.map((a) => `- aviso: ${a}`)].join('\n');
writeFileSync('docs/qa.md', `# QA ${new Date().toISOString().slice(0, 16)}\n\n**${status}**\n\n${corpo || 'sem falhas'}\n`);
console.log(status === 'OK' && !avisos.length ? 'OK' : `${status}\n${corpo}`);
process.exit(abertas.length ? 1 : 0);
