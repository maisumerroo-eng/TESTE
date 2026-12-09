<script type="module">
const W = 1080, H = 1920, TOTAL = 30.8, END = 26.45;
const WORDS = await (await fetch('orto2_words.json')).json();
await document.fonts.load('800 40px Inter'); await document.fonts.load('600 40px Inter');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const $ = id => document.getElementById(id);
// ---------- afim 2D ----------
const mul = (m, n) => [m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
const T = (x, y) => [1, 0, 0, 1, x, y];
const R = a => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
const Rp = (a, x, y) => mul(T(x, y), mul(R(a), T(-x, -y)));
const S_ = s => [s, 0, 0, s, 0, 0];
const ap = (m, p) => [m[0]*p[0]+m[2]*p[1]+m[4], m[1]*p[0]+m[3]*p[1]+m[5]];
const ms = m => `matrix(${m.map(v => v.toFixed(4)).join(',')})`;
const NS = 'http://www.w3.org/2000/svg';
function el(tag, at, par) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || SV).appendChild(e); return e; }
const SV = $('sv');
// ---------- defs ----------
const defs = el('defs', {});
defs.innerHTML = `
<linearGradient id="gLeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b38e" stop-opacity="0"/><stop offset=".42" stop-color="#e8b38e" stop-opacity="1"/></linearGradient>
<linearGradient id="gBoneL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8f6ff" stop-opacity="0"/><stop offset=".45" stop-color="#d8f6ff" stop-opacity="1"/></linearGradient>
<radialGradient id="gSw"><stop offset="0" stop-color="#ff3b30" stop-opacity=".75"/><stop offset=".6" stop-color="#ff5a4a" stop-opacity=".35"/><stop offset="1" stop-color="#ff5a4a" stop-opacity="0"/></radialGradient>
<radialGradient id="gCold"><stop offset="0" stop-color="#4fb6ff" stop-opacity=".8"/><stop offset="1" stop-color="#4fb6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="gHeal"><stop offset="0" stop-color="#3fd27a" stop-opacity=".55"/><stop offset="1" stop-color="#3fd27a" stop-opacity="0"/></radialGradient>
<linearGradient id="gIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f7ff"/><stop offset="1" stop-color="#8fd0ff"/></linearGradient>
<linearGradient id="gMus" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3323a"/><stop offset=".5" stop-color="#e2585c"/><stop offset="1" stop-color="#b3323a"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#0b2540" flood-opacity=".18"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="xclip" clipPathUnits="userSpaceOnUse"><rect id="xcr" rx="40"/></clipPath><filter id="xg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="xgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#35d0ff" stroke-opacity=".12" stroke-width="2"/></pattern><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#0a7cc2" stroke-opacity=".07" stroke-width="2"/></pattern>`;
el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#grid)' });
const CAM = el('g', {});
// chão / meio-fio / rua
const GR = el('g', {}, CAM);
const curb = el('path', { d: 'M-1400 186 L60 186 L60 366 L1600 366 L1600 900 L-1400 900 Z', fill: '#d7dee6' }, GR);
const curbTop = el('path', { d: 'M-1400 186 L60 186 L60 366 L1600 366', fill: 'none', stroke: '#8a9aab', 'stroke-width': 6 }, GR);
const FL = el('g', {}, CAM); el('rect', { x: -1400, y: 186, width: 3000, height: 700, fill: '#e3e9ef' }, FL); el('line', { x1: -1400, y1: 186, x2: 1600, y2: 186, stroke: '#8a9aab', 'stroke-width': 6 }, FL);
const DASH = []; for (let i = 0; i < 12; i++) DASH.push(el('rect', { x: 0, y: 214, width: 90, height: 12, rx: 6, fill: '#c3ced9' }, FL));
// disco de equilíbrio
const DG = el('g', {}, CAM);
el('path', { d: 'M-130 246 C-130 150 370 150 370 246 Z', fill: '#2a9df4' }, DG); el('path', { d: 'M-150 246 L390 246 L390 262 L-150 262 Z', fill: '#156fb4' }, DG);
el('path', { d: 'M-70 196 C 0 172 200 172 300 200', fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 8, 'stroke-linecap': 'round' }, DG);
// sombra
const SHD = el('ellipse', { cx: 120, cy: 190, rx: 300, ry: 22, fill: '#0b2540', opacity: .12 }, CAM);
// pele (grupo com opacidade única)
const SKIN = el('g', { opacity: 1, filter: 'url(#sh)' }, CAM);
const XBG = el('rect', { rx: 40, fill: '#061a2e', stroke: '#35d0ff', 'stroke-width': 6 }, CAM);
const XR = el('g', { 'clip-path': 'url(#xclip)' }, CAM); const XGRID = el('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: 'url(#xgrid)' }, XR);
const gLegS = el('g', {}, SKIN), gFootS = el('g', {}, SKIN);
el('path', { d: 'M-135 -720 L60 -720 C52 -420 48 -220 78 -70 C88 -20 70 30 40 50 L-80 70 C-120 20 -135 -180 -135 -420 Z', fill: 'url(#gLeg)' }, gLegS);
el('path', { d: 'M-80 -40 C-150 -30 -188 70 -172 150 C-166 186 -126 190 -84 188 L382 188 C440 188 452 152 432 130 C384 100 254 58 124 8 C96 -4 66 -40 46 -62 Z', fill: '#e8b38e' }, gFootS);
// ossos
const BONE = { fill: '#d8f6ff', 'fill-opacity': .85, stroke: '#7fe3ff', 'stroke-width': 5, 'stroke-linejoin': 'round' };
const gFootB = el('g', { filter: 'url(#xg)' }, XR), gLegB = el('g', { filter: 'url(#xg)' }, XR);
el('path', Object.assign({}, BONE, { d: 'M-150 120 C-160 80 -120 60 -70 72 L20 96 C50 104 52 142 26 152 L-110 160 C-140 162 -150 145 -150 120 Z' }), gFootB); // calcâneo
el('path', Object.assign({}, BONE, { d: 'M-58 40 C-58 -14 58 -14 60 34 C62 50 90 44 104 50 C124 58 120 86 98 88 C76 90 50 86 30 82 L-40 76 C-56 70 -58 56 -58 40 Z' }), gFootB); // tálus
el('ellipse', Object.assign({}, BONE, { cx: 128, cy: 84, rx: 26, ry: 30 }), gFootB); // navicular
el('rect', Object.assign({}, BONE, { x: 70, y: 112, width: 78, height: 48, rx: 14 }), gFootB); // cuboide
[[150, 92, 330, 146], [150, 118, 326, 158], [150, 142, 316, 170]].forEach(([a, b, c, d]) => { el('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#7fe3ff', 'stroke-width': 26, 'stroke-linecap': 'round' }, gFootB); el('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#d8f6ff', 'stroke-width': 16, 'stroke-linecap': 'round' }, gFootB); });
[[348, 150, 418, 166], [344, 164, 404, 178]].forEach(([a, b, c, d]) => { el('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#7fe3ff', 'stroke-width': 20, 'stroke-linecap': 'round' }, gFootB); el('line', { x1: a, y1: b, x2: c, y2: d, stroke: '#d8f6ff', 'stroke-width': 11, 'stroke-linecap': 'round' }, gFootB); });
const JOINT = el('path', { d: 'M-62 -6 C-40 -40 40 -40 64 -8', fill: 'none', stroke: '#0a7cc2', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0, filter: 'url(#glow)' }, XR);
el('path', Object.assign({}, BONE, { fill: 'url(#gBoneL)', stroke: 'none', d: 'M-42 -720 L28 -720 C26 -300 24 -120 40 -40 C48 -12 40 -6 30 -6 C0 -12 -30 -12 -58 -6 C-66 -8 -62 -40 -44 -60 C-40 -200 -42 -400 -42 -720 Z' }), gLegB); // tíbia
el('path', { d: 'M-42 -260 C-40 -140 -44 -80 -58 -6 C-30 -12 0 -12 30 -6 C40 -4 46 -14 40 -40 C26 -110 26 -200 28 -260', fill: 'none', stroke: '#7fe3ff', 'stroke-width': 5 }, gLegB);
el('path', Object.assign({}, BONE, { fill: 'url(#gBoneL)', stroke: 'none', d: 'M-96 -700 L-72 -700 C-74 -400 -72 -160 -58 -60 C-42 -30 -40 30 -66 58 C-84 76 -104 50 -100 10 C-96 -40 -92 -160 -96 -700 Z' }), gLegB); // fíbula
el('path', { d: 'M-94 -260 C-92 -140 -94 -60 -100 10 C-104 50 -84 76 -66 58 C-40 30 -42 -30 -58 -60 C-70 -140 -72 -200 -72 -260', fill: 'none', stroke: '#7fe3ff', 'stroke-width': 5 }, gLegB);
// músculo fibular + tendão
const gMus = el('g', { opacity: .0 }, XR);
const musB = el('path', { d: '', fill: 'url(#gMus)' }, gMus), musT = el('path', { d: '', fill: 'none', stroke: '#e9d5c4', 'stroke-width': 14, 'stroke-linecap': 'round' }, gMus);
// inchaço / frio / cura
const SL = el('line', { stroke: '#35d0ff', 'stroke-width': 5, filter: 'url(#glow)' }, XR);
const MUSG = el('ellipse', { rx: 60, ry: 220, fill: 'url(#gSw)', opacity: 0 }, CAM);
const CELLS = []; for (let i = 0; i < 16; i++) CELLS.push({ e: el('circle', { r: 7, fill: '#3fd27a', filter: 'url(#glow)' }, XR), r: [Math.random(), Math.random(), Math.random()] });
const IW = []; for (let i = 0; i < 3; i++) IW.push(el('circle', { fill: 'none', stroke: '#7fe3ff', 'stroke-width': 5, filter: 'url(#glow)' }, XR));
const SW = el('ellipse', { cx: 0, cy: 0, rx: 120, ry: 100, fill: 'url(#gSw)', opacity: 0 }, CAM);
const COLD = el('ellipse', { cx: 0, cy: 0, rx: 190, ry: 160, fill: 'url(#gCold)', opacity: 0 }, CAM);
const HEALG = el('ellipse', { cx: 0, cy: 0, rx: 150, ry: 110, fill: 'url(#gHeal)', opacity: 0 }, CAM);
const DROPS = []; for (let i = 0; i < 7; i++) DROPS.push({ e: el('circle', { r: 9, fill: '#ff4a3a', opacity: 0 }, CAM), r: [Math.random(), Math.random(), Math.random()] });
// ligamento (ATFL) — 6 fibras
const LF = [-62, 40], FF = [74, 62];
const FIB = []; for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 6; FIB.push({ o, br: 1.08 + i * .02, a: el('line', { 'stroke-width': 7, 'stroke-linecap': 'round' }, XR), b: el('line', { 'stroke-width': 7, 'stroke-linecap': 'round' }, XR) }); }
const ZAP = el('g', { opacity: 0 }, CAM); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; el('line', { x1: Math.cos(a) * 26, y1: Math.sin(a) * 26, x2: Math.cos(a) * 60, y2: Math.sin(a) * 60, stroke: '#ff2a20', 'stroke-width': 8, 'stroke-linecap': 'round' }, ZAP); }
// seta de inversão
const ARW = el('g', { opacity: 0 }, CAM); el('path', { d: 'M260 -40 C340 0 360 90 320 160', fill: 'none', stroke: '#e0303a', 'stroke-width': 14, 'stroke-linecap': 'round' }, ARW); el('path', { d: 'M290 150 L322 172 L344 132 Z', fill: '#e0303a' }, ARW);
// gelo
const ICE = el('g', { opacity: 0 }, CAM); el('rect', { x: -110, y: -70, width: 220, height: 140, rx: 36, fill: 'url(#gIce)', stroke: '#5bb8f0', 'stroke-width': 6 }, ICE);
el('path', { d: 'M-70 -40 L-20 -40', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round' }, ICE); [[-40, 10], [10, -5], [50, 25], [-5, 35]].forEach(([x, y]) => el('rect', { x: x - 18, y: y - 18, width: 36, height: 36, rx: 8, fill: '#fff', opacity: .7, transform: `rotate(20 ${x} ${y})` }, ICE));
const FLK = []; for (let i = 0; i < 10; i++) { const g = el('g', { opacity: 0 }, CAM); for (let k = 0; k < 3; k++) el('line', { x1: -14, y1: 0, x2: 14, y2: 0, stroke: '#4fb6ff', 'stroke-width': 4, 'stroke-linecap': 'round', transform: `rotate(${k * 60})` }, g); FLK.push({ g, r: [Math.random(), Math.random(), Math.random()] }); }
// mãos (luva)
function hand(col) { const g = el('g', { opacity: 0 }, CAM); const p = { fill: col, stroke: '#1f5f8f', 'stroke-width': 5 };
  [[-45, -150, 0], [-12, -165, 0], [21, -160, 0], [52, -140, 0]].forEach(([x, y]) => el('rect', Object.assign({}, p, { x, y, width: 30, height: 110, rx: 15 }), g));
  el('rect', Object.assign({}, p, { x: -55, y: -80, width: 140, height: 140, rx: 46 }), g); el('rect', Object.assign({}, p, { x: -100, y: -40, width: 34, height: 96, rx: 17, transform: 'rotate(-40 -83 8)' }), g);
  el('rect', Object.assign({}, p, { x: -40, y: 50, width: 110, height: 70, rx: 20 }), g); return g; }
const HL = hand('#7cc6f2'), HR = hand('#8dd0f7');
// aparelho
const APP = el('g', { opacity: 0 }, CAM); const RINGS = []; for (let i = 0; i < 4; i++) RINGS.push(el('circle', { r: 10, fill: 'none', stroke: '#22c3ee', 'stroke-width': 7 }, CAM));
el('rect', { x: -26, y: -330, width: 52, height: 300, rx: 26, fill: '#eef3f8', stroke: '#0b2540', 'stroke-width': 6 }, APP); el('rect', { x: -18, y: -40, width: 36, height: 40, rx: 10, fill: '#22c3ee' }, APP); el('rect', { x: -12, y: -280, width: 24, height: 60, rx: 8, fill: '#0a7cc2' }, APP);
el('path', { d: 'M0 -330 C 0 -420 120 -440 160 -520', fill: 'none', stroke: '#0b2540', 'stroke-width': 7 }, APP);
// labels HTML
function mkLab(txt, c) { const d = document.createElement('div'); d.className = 'lab'; d.style.setProperty('--c', c); d.innerHTML = `<i></i><u></u><span>${txt}</span>`; $('labs').appendChild(d); return d; }
const LB = { lig: mkLab('ligamento rompido', '#e0303a'), lig2: mkLab('ligamento firme ✓', '#22b35a'), mus: mkLab('músculo', '#c0464a'), art: mkLab('articulação', '#0a7cc2'), inch: mkLab('inchaço', '#e0303a'), cic: mkLab('cicatrizando', '#22b35a') };
function labAt(l, p, o, dx = 260, dy = -120) { const [x, y] = p; l.style.opacity = o; l.style.left = x + 'px'; l.style.top = y + 'px';
  const u = l.querySelector('u'), s = l.querySelector('span'); const L = Math.hypot(dx, dy); const ang = Math.atan2(dy, dx);
  u.style.width = L + 'px'; u.style.left = '0px'; u.style.transformOrigin = '0 50%'; u.style.transform = `rotate(${ang}rad)`;
  s.style.left = (dx > 0 ? dx : dx - s.offsetWidth) + 'px'; s.style.top = (dy - 36) + 'px'; }
function popIn(el, t, a, b) { const k = eob(seg(t, a, a + .32)); el.style.opacity = (t >= a && t < b) ? Math.min(seg(t, a, a + .15), 1 - seg(t, b - .2, b)) : 0; return k; }
const HEADS = [[1.44, 3.92, 'SÓ <b>GELO</b> NÃO BASTA'], [6.2, 13.2, '<span class="n">1</span>AVALIAÇÃO'], [13.2, 21.28, '<span class="n">2</span>MENOS DOR,<br>MAIS <b>MOVIMENTO</b>'], [21.3, END, '<span class="n">3</span>RETORNO <b>SEGURO</b>']];
function setUI(t) {
  { const el = $('hook'); const o = eio(seg(t, 1.0, 1.5)); const k = eob(seg(t, 0, .3)); el.style.opacity = 1 - o; el.style.filter = `blur(${o * 10}px)`; el.style.transform = `translateY(${-140 * o}px) scale(${.75 + .25 * k})`; }
  { const el = $('head'); const h = HEADS.find(h => t >= h[0] && t < h[1]); if (h) { el.innerHTML = h[2]; const k = popIn(el, t, h[0], h[1]); el.style.transform = `scale(${.8 + .2 * k})`; } else el.style.opacity = 0; }
  [...$('list3').children].forEach((d, i) => { const a = [4.88, 5.2, 5.36][i]; const k = eob(seg(t, a, a + .3)); d.style.opacity = (t >= a && t < 6.25) ? Math.min(1, seg(t, a, a + .12)) * (1 - seg(t, 6.05, 6.25)) : 0; d.style.transform = `translateX(${(1 - k) * -700}px)`; });
  let k = popIn($('ask'), t, 9.0, 11.85); $('ask').style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  [...$('ask').querySelectorAll('.opt')].forEach((d, i) => { const a = [9.64, 10.4, 11.08][i]; d.className = 'opt ' + (t >= a ? 'on' : 'off'); });
  k = popIn($('plan'), t, 11.9, 13.15); $('plan').style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  [...$('plan').querySelectorAll('.opt')].forEach((d, i) => d.style.opacity = ease(seg(t, 12.1 + i * .2, 12.3 + i * .2)));
  k = popIn($('bars'), t, 13.84, 16.2); $('bars').style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  const dd = ease(seg(t, 14.2, 15.0)), mm = ease(seg(t, 14.84, 15.9));
  $('bdor').style.width = (90 - 70 * dd) + '%'; $('bdor').style.background = `rgb(${224 - 190 * dd},${48 + 131 * dd},${58 + 32 * dd})`; $('bmov').style.width = (20 + 72 * mm) + '%'; $('bmov').style.background = '#22b35a';
  [...$('pills').children].forEach((e, i) => { const a = [16.28, 17.24, 19.0][i]; const kk = eob(seg(t, a, a + .3)); e.style.opacity = (t >= a && t < 21.25) ? 1 - seg(t, 21.05, 21.25) : 0; e.style.transform = `scale(${.5 + .5 * kk})`; e.className = (t >= a && t < ([17.24, 19.0, 21.3][i])) ? 'g' : ''; });
  k = popIn($('clk'), t, 2.4, 3.92); $('clk').style.transform = `scale(${.5 + .5 * k})`; const r = Math.max(0, t - 2.4) * 900; $('hm').style.transform = `rotate(${r}deg)`; $('hh').style.transform = `rotate(${r / 12}deg)`;
  k = popIn($('therm'), t, 1.9, 3.92); $('therm').style.transform = `scale(${.5 + .5 * k})`; const tq = ease(seg(t, 2.0, 2.7)); $('tq').style.height = (85 - 60 * tq) + '%'; $('tq').style.background = `rgb(${224 - 170 * tq},${90 + 90 * tq},${80 + 160 * tq})`;
  $('end').style.opacity = ease(seg(t, END, END + .4)); $('ph').style.transform = `scale(${.9 + .1 * eob(seg(t, END, END + .5))})`; $('cta').style.transform = `scale(${eob(seg(t, 26.68, 27.0))})`;
  setCaption(t);
}
const CH = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const e = /[.,!?:]$/.test(w[2]); const n = WORDS[i + 1]; if (e || cur.length >= 3 || !n || n[0] - w[1] > .35) { CH.push(cur); cur = []; } }); }
function setCaption(t) { const el = $('cap'); if (t >= END) { el.innerHTML = ''; return; } let ci = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i][0][0] - .06) ci = i;
  if (ci < 0) { el.innerHTML = ''; return; } const c = CH[ci]; if (t > c[c.length - 1][1] + .5 && (!CH[ci + 1] || t < CH[ci + 1][0][0] - .06)) { el.innerHTML = ''; return; }
  el.innerHTML = c.map((w, j) => `<span class="${t < w[0] ? '' : (j === c.length - 1 || t < c[j + 1][0]) ? 'now' : 'done'}">${w[2].replace(/[,:]$/, '')}</span>`).join(''); }


// ---------- paciente (corpo inteiro) ----------
const PG = el('g', { opacity: 0 });
const PGND = el('path', { fill: '#d7dee6', stroke: '#8a9aab', 'stroke-width': 6 }, PG);
const PD = []; for (let i = 0; i < 10; i++) PD.push(el('rect', { y: 0, width: 70, height: 10, rx: 5, fill: '#c3ced9' }, PG));
const PSH = el('ellipse', { rx: 110, ry: 14, fill: '#0b2540', opacity: .12 }, PG);
const pl = (c, w) => el('polyline', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, PG);
const P_ = { armF: pl('#c98f6a', 24), legF: pl('#c98f6a', 34), shoeF: pl('#dfe7ee', 24), torso: pl('#0a7cc2', 74), shorts: pl('#0b2540', 46), shortsF: null, legN: pl('#e8b38e', 34), shoeN: pl('#ffffff', 24), armN: pl('#e8b38e', 24) };
P_.shortsN = pl('#0b2540', 44);
const PHEAD = el('circle', { r: 44, fill: '#e8b38e' }, PG); const PHAIR = el('path', { fill: '#3a2a20' }, PG); const PEYE = el('circle', { r: 5, fill: '#0b2540' }, PG);
const PRING = el('circle', { r: 30, fill: 'url(#gSw)', opacity: 0 }, PG); const PHEAL = el('circle', { r: 50, fill: 'url(#gHeal)', opacity: 0 }, PG);
const PZAP = el('g', { opacity: 0 }, PG); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; el('line', { x1: Math.cos(a) * 22, y1: Math.sin(a) * 22, x2: Math.cos(a) * 50, y2: Math.sin(a) * 50, stroke: '#ff2a20', 'stroke-width': 7, 'stroke-linecap': 'round' }, PZAP); }
const dg = a => [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)];
const add2 = (p, d, L) => [p[0] + d[0] * L, p[1] + d[1] * L];
function runPose(q) { const S = Math.sin(2 * Math.PI * q);
  const leg = q => { const c = Math.cos(2 * Math.PI * q), sn = Math.sin(2 * Math.PI * q); return [34 * sn, 12 + 95 * Math.pow(Math.max(0, c), 1.4) + 8 * Math.max(0, -sn), 8 + 22 * Math.max(0, -c) * Math.max(0, -sn) * 2]; };
  return { lean: 13, legs: [leg(q), leg(q + .5)], arms: [[-42 * S, 88], [42 * S, 88]] }; }
const mixP = (a, b, k) => ({ lean: lerp(a.lean, b.lean, k), legs: a.legs.map((l, i) => l.map((v, j) => lerp(v, b.legs[i][j], k))), arms: a.arms.map((l, i) => l.map((v, j) => lerp(v, b.arms[i][j], k))) });
function personPts(P, s) { // hip em 0,0
  const tor = dg(180 - P.lean); const neck = add2([0, 0], tor, 118 * s); const head = add2(neck, tor, 52 * s); const shd = add2([0, 0], tor, 100 * s);
  const legs = P.legs.map(([th, kn, ft]) => { const k = add2([0, 0], dg(th), 96 * s); const a = add2(k, dg(th - kn), 96 * s); const toe = add2(a, dg(th - kn + 90 - ft), 46 * s); const heel = add2(a, dg(th - kn - 90), 10 * s); return [[0, 0], k, a, toe, heel]; });
  const arms = P.arms.map(([sh, e]) => { const el2 = add2(shd, dg(sh), 72 * s); return [shd, el2, add2(el2, dg(sh + e), 66 * s)]; });
  return { neck, head, legs, arms };
}
function drawPerson(P, x, G, s, lift = 0, flat = false) {
  const pts = personPts(P, s); let low = -1e9; pts.legs.forEach(L => [L[2], L[3], L[4]].forEach(p => low = Math.max(low, p[1] + 12 * s)));
  const y = (flat ? G : G - low) - lift; const T2 = p => [p[0] + x, p[1] + y]; const S2 = a => a.map(T2).map(p => p.join(',')).join(' ');
  P_.legF.setAttribute('points', S2(pts.legs[1].slice(0, 3))); P_.shoeF.setAttribute('points', S2([pts.legs[1][4], pts.legs[1][2], pts.legs[1][3]]));
  P_.legN.setAttribute('points', S2(pts.legs[0].slice(0, 3))); P_.shoeN.setAttribute('points', S2([pts.legs[0][4], pts.legs[0][2], pts.legs[0][3]]));
  const sh = L => [L[0], [lerp(L[0][0], L[1][0], .45), lerp(L[0][1], L[1][1], .45)]];
  P_.shorts.setAttribute('points', S2(sh(pts.legs[1]))); P_.shortsN.setAttribute('points', S2(sh(pts.legs[0])));
  P_.torso.setAttribute('points', S2([[0, -10 * s], pts.neck])); P_.armF.setAttribute('points', S2(pts.arms[1])); P_.armN.setAttribute('points', S2(pts.arms[0]));
  const h = T2(pts.head); PHEAD.setAttribute('cx', h[0]); PHEAD.setAttribute('cy', h[1]); PHEAD.setAttribute('r', 44 * s);
  PHAIR.setAttribute('d', `M${h[0] - 46 * s} ${h[1] - 2 * s} A ${46 * s} ${46 * s} 0 0 1 ${h[0] + 40 * s} ${h[1] - 22 * s} L ${h[0] - 10 * s} ${h[1] - 18 * s} Z`);
  PEYE.setAttribute('cx', h[0] + 22 * s); PEYE.setAttribute('cy', h[1] + 2 * s);
  [P_.legF, P_.legN].forEach(e => e.setAttribute('stroke-width', 34 * s)); [P_.armF, P_.armN].forEach(e => e.setAttribute('stroke-width', 24 * s)); [P_.shoeF, P_.shoeN].forEach(e => e.setAttribute('stroke-width', 24 * s)); P_.torso.setAttribute('stroke-width', 74 * s); [P_.shorts, P_.shortsN].forEach(e => e.setAttribute('stroke-width', 46 * s));
  PSH.setAttribute('cx', x); PSH.setAttribute('cy', G + 4); PSH.setAttribute('opacity', .12 * clamp(1 - lift / 300));
  return { ank: T2(pts.legs[0][2]), toe: T2(pts.legs[0][3]), y };
}
const STUMBLE = { lean: -8, legs: [[8, 18, 62], [38, 75, 10]], arms: [[-130, 40], [120, 30]] };
const CROUCH = { lean: 25, legs: [[40, 85, 0], [36, 85, 0]], arms: [[-50, 20], [-40, 20]] };
const TUCK = { lean: 8, legs: [[55, 100, 20], [45, 95, 20]], arms: [[160, 10], [-170, 10]] };
const STAND = { lean: 0, legs: [[4, 6, 0], [-4, 6, 0]], arms: [[175, 0], [-172, 0]] };
function personAt(t, intro) {
  if (intro) { // corre, pisa em falso na borda do meio-fio, o pé vira
    const G = 1330, s = 1.5; let P, x;
    const q = t / .42; const xr = 90 + 330 * Math.min(t, 1.0);
    if (t < 1.0) { P = runPose(q); x = xr; } else { const k = eio(seg(t, 1.0, 1.45)); P = mixP(runPose(1.0 / .42), STUMBLE, k); x = 90 + 330 + 30 * k; }
    const r0 = (() => { const pp = personPts(runPose(.5 / .34), s); return null; })();
    const o = drawPerson(P, x, G, s);
    const edge = 90 + 330 + personPts(runPose(1.0 / .42), s).legs[0][2][0] + 34;
    PGND.setAttribute('d', `M-50 ${G} L${edge} ${G} L${edge} ${G + 70} L1200 ${G + 70} L1200 2000 L-50 2000 Z`);
    PD.forEach(d => d.setAttribute('opacity', 0));
    const zk = seg(t, 1.15, 1.6); PZAP.setAttribute('opacity', t > 1.15 && t < 1.6 ? 1 - zk : 0); PZAP.setAttribute('transform', `translate(${o.ank[0]} ${o.ank[1]}) scale(${.6 + zk})`);
    PRING.setAttribute('cx', o.ank[0]); PRING.setAttribute('cy', o.ank[1]); PRING.setAttribute('r', 40 + 20 * Math.sin(t * 12)); PRING.setAttribute('opacity', ease(seg(t, 1.15, 1.35)));
    PHEAL.setAttribute('opacity', 0);
    const zz = eio(seg(t, 1.8, 3.0)); PG.setAttribute('transform', `translate(${o.ank[0]} ${o.ank[1]}) scale(${1 + zz * 2.4}) translate(${-o.ank[0]} ${-o.ank[1]})`);
    PG.setAttribute('opacity', 1 - ease(seg(t, 2.6, 3.0))); return o;
  }
  if (t >= 21.3) { // corrida de verdade + salto
    const G = 1400, s = 1.6, x = 470; let P, lift = 0, flat = false; const q = (t - 21.8) / .59 + .62;
    if (t < 24.38) P = runPose(q);
    else if (t < 24.55) P = mixP(runPose((24.38 - 21.8) / .59 + .62), CROUCH, eio(seg(t, 24.38, 24.55)));
    else if (t < 25.38) { const j = seg(t, 24.55, 25.38); P = mixP(CROUCH, TUCK, ease(seg(j, 0, .35))); if (j > .6) P = mixP(TUCK, CROUCH, ease(seg(j, .6, 1))); lift = Math.sin(j * Math.PI) * 330; }
    else { const k = seg(t, 25.38, 25.75); P = k < 1 ? CROUCH : STAND; P = mixP(CROUCH, STAND, eio(seg(t, 25.5, 25.9))); }
    const speed = t < 24.4 ? 1 : 1 - ease(seg(t, 24.4, 25.6));
    DOFF += 0; const off = (t - 21.3) * 820 * (t < 24.4 ? 1 : 0) + (t >= 24.4 ? 3.1 * 820 + (1 - Math.cos(Math.min(t - 24.4, 1.2) / 1.2 * Math.PI / 2)) * 300 : 0);
    const o = drawPerson(P, x, G, s, lift);
    PGND.setAttribute('d', `M-50 ${G} L1200 ${G} L1200 2000 L-50 2000 Z`);
    PD.forEach((d, i) => { d.setAttribute('opacity', 1); d.setAttribute('y', G + 30); d.setAttribute('x', ((i * 130 - off) % 1300 + 1300) % 1300 - 110); });
    PZAP.setAttribute('opacity', 0); PRING.setAttribute('opacity', 0);
    PHEAL.setAttribute('cx', o.ank[0]); PHEAL.setAttribute('cy', o.ank[1]); PHEAL.setAttribute('opacity', .6 + .4 * Math.sin(t * 7));
    PG.setAttribute('transform', ''); PG.setAttribute('opacity', ease(seg(t, 21.3, 21.6)) * (1 - ease(seg(t, END - .15, END)))); return o;
  }
  PG.setAttribute('opacity', 0); return null;
}
let EDGE = null, DOFF = 0, INTRO = false, PT = 0; const D = 1.8, TOT2 = TOTAL + D;

// ---------- cena ----------
let wasBroken = [];
const CAMK = (keys, t) => { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = a === b ? 0 : eio(seg(t, a[0], b[0])); return a[1].map((v, j) => lerp(v, b[1][j], k)); };
function update(t) {
  // estado padrão: [wx, wy, s, sy]
  let cam = [80, 0, 1.3, 1080], ly = 0, lx = 0, lr = 0, th = 0, fx = 0, Mw = T(0, 0);
  let swell = 0, cold = 0, heal = 0, strain = 1, mus = 0, joint = 0, curbO = 0, floorO = 0, discO = 0, iceO = 0, iceY = 0, appO = 0;
  let hands = null, labs = []; ARW.setAttribute('opacity', 0);
  if (t < 1.44) { // S1: close no tornozelo já torcido na borda
    curbO = 1; th = .5; ly = 6; strain = 1.45; swell = ease(seg(t, .9, 1.44)) * .7;
    cam = CAMK([[0, [60, -20, 1.4, 1040]], [1.1, [60, -20, 1.4, 1040]], [1.44, [60, -20, 1.25, 1040]]], t);
    ARW.setAttribute('opacity', ease(seg(t, 1.0, 1.15)) * (1 - seg(t, 1.3, 1.44)));
    if (t > 1.05) labs.push(['lig', 'mid', Math.min(1, seg(t, 1.05, 1.2)), 200, -200]);
  } else if (t < 3.95) { // S2: gelo esfria a pele, ligamento segue rompido
    const k = ease(seg(t, 1.44, 1.9)); th = lerp(.5, .05, k); curbO = 1 - k; strain = 1.0;
    swell = .7 + .06 * Math.sin(t * 5); const dn = eob(seg(t, 1.6, 2.0)); iceO = seg(t, 1.55, 1.65); iceY = lerp(-520, -10, dn);
    cold = ease(seg(t, 2.0, 2.8));
    cam = CAMK([[1.44, [60, -20, 1.25, 1040]], [1.9, [70, 0, 1.3, 1090]], [3.95, [60, 0, 1.36, 1090]]], t);
    if (t > 2.9) labs.push(['lig', 'mid', Math.min(1, seg(t, 2.9, 3.1)), 110, 300]);
  } else if (t < 6.26) { // S3: lista
    th = .05 + .04 * Math.sin(t * 2); swell = .6; cam = CAMK([[3.95, [60, -60, 1.1, 1150]], [6.26, [70, -40, 1.16, 1130]]], t);
  } else if (t < 13.22) { // S4: avaliação
    swell = .6; th = .05; hands = 'eval';
    if (t >= 9.0 && t < 11.85) { const dr = Math.max(0, Math.sin((t - 9.0) * 3.2)); fx = dr * 22; }
    if (t > 6.6 && t < 9.0) labs.push(['inch', 'sw', Math.min(1, seg(t, 6.6, 6.8)) * (1 - seg(t, 8.8, 9.0)), 230, -190]);
    if (t > 9.64) labs.push(['lig', 'mid', Math.min(1, seg(t, 9.64, 9.8)) * (1 - seg(t, 11.7, 11.9)), 60, 290]);
    if (t > 10.4) { mus = Math.min(1, seg(t, 10.4, 10.6)) * (1 - seg(t, 11.7, 11.9)); labs.push(['mus', 'mus', mus, -40, 170]); }
    if (t > 11.08) { joint = Math.min(1, seg(t, 11.08, 11.25)) * (1 - seg(t, 11.7, 11.9)); labs.push(['art', 'joint', joint, 260, -130]); }
    cam = CAMK([[6.26, [70, -20, 1.25, 1100]], [9.0, [80, 0, 1.38, 1080]], [13.22, [80, 0, 1.34, 1090]]], t);
  } else if (t < 17.22) { // S5a: terapia manual
    th = .05 + Math.sin(t * 3.2) * .2 * ease(seg(t, 13.3, 13.7)); swell = .6 * (1 - ease(seg(t, 14.2, 15.4))); hands = 'mob';
    heal = ease(seg(t, 15.0, 17.0)) * .6; cam = CAMK([[13.22, [80, 0, 1.34, 1090]], [17.22, [80, -20, 1.25, 1100]]], t);
    if (t > 15.4) labs.push(['cic', 'mid', Math.min(1, seg(t, 15.4, 15.6)) * (1 - seg(t, 17.0, 17.2)), 240, 220]);
  } else if (t < 18.95) { // S5b: equilíbrio no disco
    heal = .6 + .2 * seg(t, 17.22, 18.9); discO = Math.min(1, seg(t, 17.22, 17.4)); ly = -4; const w = Math.sin(t * 4.2) * .09; Mw = Rp(w, 120, 262);
    mus = .45 + .55 * Math.abs(Math.sin(t * 8)); cam = CAMK([[17.22, [90, -40, 1.12, 1060]], [18.95, [90, -40, 1.16, 1060]]], t);
    labs.push(['mus', 'mus', Math.min(seg(t, 17.5, 17.7), 1 - seg(t, 18.75, 18.95)), -40, 170]);
  } else if (t < 21.3) { // S5c: aparelho
    heal = .8 + .2 * seg(t, 19, 21); appO = Math.min(1, seg(t, 18.95, 19.1)) * (1 - seg(t, 21.1, 21.3));
    cam = CAMK([[18.95, [60, -30, 1.36, 1110]], [21.3, [70, -20, 1.3, 1100]]], t);
  } else if (t < END) { heal = 1; cam = [70, -20, 1.3, 1100];
  } else { cam = [90, -60, 1.12, 1090]; heal = 1; floorO = 1; }
  // matrizes
  const Mc = mul(T(540, cam[3]), mul(S_(cam[2]), T(-cam[0], -cam[1])));
  const Ml = mul(Mw, mul(T(lx, ly), R(lr))); const Mf = mul(Ml, mul(R(th), T(fx, 0)));
  CAM.setAttribute('transform', ms(Mc)); CAM.setAttribute('opacity', ease(seg(t, .9, 1.1)) * (1 - ease(seg(t, 21.3, 21.55)))); const PO = personAt(INTRO ? PT : t, INTRO); gLegS.setAttribute('transform', ms(Ml)); gLegB.setAttribute('transform', ms(Ml)); gFootS.setAttribute('transform', ms(Mf)); gFootB.setAttribute('transform', ms(Mf));
  JOINT.setAttribute('transform', ms(Ml)); JOINT.setAttribute('opacity', joint);
  const scr = p => ap(Mc, p);
  { const c = ap(Ml, [60, 40]); const on = eob(seg(t, .95, 1.25)) * (1 - eio(seg(t, 12.95, 13.35))) + eob(seg(t, 18.95, 19.3)) * (1 - eio(seg(t, 20.95, 21.3))); const ext = 260 * Math.min(1, mus * 1.5); const w = 620 * on, h = (420 + ext) * on; const xs = [c[0] - w / 2, c[1] + 150 * on - h];
    [XBG, $('xcr')].forEach(e => { e.setAttribute('x', xs[0]); e.setAttribute('y', xs[1]); e.setAttribute('width', w); e.setAttribute('height', h); }); XBG.setAttribute('opacity', on > 0 ? .95 : 0);
    SL.setAttribute('x1', xs[0] + 10); SL.setAttribute('x2', xs[0] + w - 10); const sy2 = xs[1] + h * (.5 + .45 * Math.sin(t * 2.4)); SL.setAttribute('y1', sy2); SL.setAttribute('y2', sy2); SL.setAttribute('opacity', on * .8); }
  // chão
  GR.setAttribute('opacity', curbO); FL.setAttribute('opacity', floorO); DG.setAttribute('opacity', discO); DG.setAttribute('transform', ms(Mw));
  DASH.forEach((d, i) => d.setAttribute('x', ((i * 260 - (t - 21.3) * 700) % 3120 + 3120) % 3120 - 1400));
  const sole = ap(Mf, [120, 188]); SHD.setAttribute('opacity', (curbO + floorO) * .12 * clamp(1 - (186 - sole[1]) / 400)); SHD.setAttribute('cy', curbO > .5 ? 188 : 190);
  // ligamento
  const pa = ap(Ml, LF), pb = ap(Mf, FF); const mid = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
  const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  FIB.forEach((f, i) => { const A = [pa[0] + nx * f.o, pa[1] + ny * f.o], B = [pb[0] + nx * f.o, pb[1] + ny * f.o];
    if (strain > f.br) wasBroken[i] = true; const hk = heal > (i + 1) / FIB.length * .95;
    const broken = wasBroken[i] && !hk;
    const col = hk ? '#2fc46e' : (wasBroken[i] || strain > 1.12) ? '#e8231c' : '#d9746a';
    [f.a, f.b].forEach(e => { e.setAttribute('stroke', col); });
    if (!broken) { f.a.setAttribute('x1', A[0]); f.a.setAttribute('y1', A[1]); f.a.setAttribute('x2', B[0]); f.a.setAttribute('y2', B[1]); f.b.setAttribute('opacity', 0); }
    else { const fr = .42 + .1 * Math.sin(i * 2.7); const g = .12; const C1 = [lerp(A[0], B[0], fr - g), lerp(A[1], B[1], fr - g) + 6 * Math.sin(i)], C2 = [lerp(A[0], B[0], fr + g), lerp(A[1], B[1], fr + g) - 6 * Math.cos(i)];
      f.a.setAttribute('x1', A[0]); f.a.setAttribute('y1', A[1]); f.a.setAttribute('x2', C1[0]); f.a.setAttribute('y2', C1[1]); f.b.setAttribute('opacity', 1); f.b.setAttribute('x1', B[0]); f.b.setAttribute('y1', B[1]); f.b.setAttribute('x2', C2[0]); f.b.setAttribute('y2', C2[1]); }
    f.a.setAttribute('filter', hk ? 'url(#glow)' : ''); });
  const zk = seg(t, .6, .95); ZAP.setAttribute('opacity', t > .6 && t < .95 ? 1 - zk : 0); ZAP.setAttribute('transform', `translate(${mid[0]} ${mid[1]}) scale(${.6 + zk * 1.2})`);
  ARW.setAttribute('transform', ms(Ml));
  // músculo fibular + tendão atrás do maléolo até a base do 5º metatarso
  const m1 = ap(Ml, [-120, -560]), m2 = ap(Ml, [-80, -150]), m3 = ap(Ml, [-82, 70]), m4 = ap(Mf, [70, 150]), m5 = ap(Mf, [160, 150]);
  musB.setAttribute('d', `M${ap(Ml, [-112, -600])} C${ap(Ml, [-150, -420])} ${ap(Ml, [-130, -230])} ${ap(Ml, [-92, -150])} L${ap(Ml, [-78, -150])} C${ap(Ml, [-80, -260])} ${ap(Ml, [-82, -440])} ${ap(Ml, [-96, -600])} Z`);
  musT.setAttribute('d', `M${m2} C${ap(Ml, [-88, -40])} ${ap(Ml, [-100, 60])} ${m3} C${ap(Mf, [-40, 110])} ${m4} ${m5}`);
  gMus.setAttribute('opacity', .32 + .68 * mus); { const mc = ap(Ml, [-110, -380]); MUSG.setAttribute('cx', mc[0]); MUSG.setAttribute('cy', mc[1]); MUSG.setAttribute('opacity', t > 13.3 ? mus * .9 : 0); } musB.setAttribute('filter', mus > .2 ? 'url(#glow)' : '');
  // inchaço / frio / cura (no maléolo lateral)
  const mal = ap(Ml, [-50, 50]); SW.setAttribute('cx', mal[0]); SW.setAttribute('cy', mal[1]); SW.setAttribute('opacity', swell); const sc = .7 + swell * .6 + .03 * Math.sin(t * 6); SW.setAttribute('transform', `translate(${mal[0]} ${mal[1]}) scale(${sc}) translate(${-mal[0]} ${-mal[1]})`);
  COLD.setAttribute('cx', mal[0]); COLD.setAttribute('cy', mal[1]); COLD.setAttribute('opacity', cold * (t < 3.95 ? 1 : 0));
  HEALG.setAttribute('cx', mid[0]); HEALG.setAttribute('cy', mid[1]); HEALG.setAttribute('opacity', heal > 0 && t < END ? (.5 + .5 * Math.sin(t * 6)) * Math.min(1, heal * 2) : 0);
  DROPS.forEach(d => { const ph = (t * .6 + d.r[0]) % 1; d.e.setAttribute('cx', mal[0] + (d.r[1] - .5) * 120); d.e.setAttribute('cy', mal[1] + (d.r[2] - .5) * 90 - ph * 40); d.e.setAttribute('opacity', swell * Math.sin(ph * Math.PI) * .8); });
  // gelo
  ICE.setAttribute('opacity', iceO * (1 - seg(t, 3.75, 3.95))); ICE.setAttribute('transform', `translate(${mal[0] + 20} ${mal[1] - 20 + iceY}) rotate(${-12 + 3 * Math.sin(t * 3)})`);
  FLK.forEach(f => { const ph = ((t - 2.0) * .55 + f.r[0]) % 1; f.g.setAttribute('opacity', t > 2.0 && t < 3.9 ? Math.sin(ph * Math.PI) * .95 : 0); f.g.setAttribute('transform', `translate(${mal[0] + (f.r[1] - .5) * 300} ${mal[1] - 60 - ph * 260}) rotate(${t * 90 + f.r[2] * 90}) scale(${.8 + f.r[2]})`); });
  // mãos
  HL.setAttribute('opacity', 0); HR.setAttribute('opacity', 0);
  if (hands === 'eval') { const k = Math.min(1, seg(t, 6.26, 6.5)) * (1 - seg(t, 13.0, 13.22)); HL.setAttribute('opacity', k); HR.setAttribute('opacity', k);
    const pr = t < 9.0 ? Math.sin(t * 7) * 6 : 0;
    HL.setAttribute('transform', `translate(${ap(Ml, [-40, -260])}) rotate(-80) scale(.85)`);
    HR.setAttribute('transform', t < 9.0 ? `translate(${ap(Ml, [-40 + pr, 150])}) rotate(${-30}) scale(.85)` : `translate(${ap(Mf, [-150, 230])}) rotate(-20) scale(.85)`); }
  if (hands === 'mob') { const k = Math.min(1, seg(t, 13.22, 13.45)) * (1 - seg(t, 17.0, 17.22)); HL.setAttribute('opacity', k); HR.setAttribute('opacity', k);
    HL.setAttribute('transform', `translate(${ap(Ml, [-40, -260])}) rotate(-80) scale(.85)`); HR.setAttribute('transform', `translate(${ap(Mf, [225, -15])}) rotate(${170 + th * 57}) scale(.85)`); }
  // aparelho
  APP.setAttribute('opacity', appO); const tip = ap(Ml, [-20, 60]); APP.setAttribute('transform', `translate(${tip[0] + 60} ${tip[1] - 40 + Math.sin(t * 9) * 3}) rotate(40)`);
  RINGS.forEach((r, i) => { const ph = (t * 1.6 + i / RINGS.length) % 1; r.setAttribute('cx', mid[0]); r.setAttribute('cy', mid[1]); r.setAttribute('r', 10 + ph * 150); r.setAttribute('opacity', appO * (1 - ph) * .9); });
  { const xo = t > 18.95 && t < 21.3 ? Math.min(1, seg(t, 19.1, 19.4)) * (1 - seg(t, 21.0, 21.3)) : 0;
    CELLS.forEach(c => { const ph = (t * .7 + c.r[0]) % 1; const a = c.r[1] * Math.PI * 2, R0 = 190 + 80 * c.r[2]; const k = ease(ph); c.e.setAttribute('cx', mid[0] + Math.cos(a) * R0 * (1 - k)); c.e.setAttribute('cy', mid[1] + Math.sin(a) * R0 * (1 - k)); c.e.setAttribute('opacity', xo * Math.sin(ph * Math.PI)); });
    IW.forEach((w, i) => { const ph = (t * 1.6 + i / 3) % 1; w.setAttribute('cx', mid[0]); w.setAttribute('cy', mid[1]); w.setAttribute('r', 200 * (1 - ph) + 8); w.setAttribute('opacity', xo * ph * .9); });
    if (xo > 0) FIB.forEach((f, i) => f.a.setAttribute('stroke-width', 7 + 4 * xo * (.5 + .5 * Math.sin(t * 14 + i)))); else FIB.forEach(f => f.a.setAttribute('stroke-width', 7));
    if (xo > 0) labs.push(['cic', 'mid', xo, 230, 170]); }
  // labels
  Object.values(LB).forEach(l => l.style.opacity = 0);
  const AT = { mid: mid, sw: mal, mus: ap(Ml, [-112, -300]), joint: ap(Ml, [30, -28]) };
  labs.forEach(([n, w, o, dx2, dy2]) => labAt(LB[n], scr(AT[w]), o, dx2, dy2));
  if (PO && t >= 21.3) labAt(LB.lig2, PO.ank, Math.min(seg(t, 21.96, 22.16), 1 - seg(t, 26.2, 26.4)), 150, -420);
  // carimbo ✕ no gelo
  const s = $('stamp'); s.style.opacity = 0;
  if (t > 2.8 && t < 3.95) { const [sx, sy] = scr([mal[0] + 20, mal[1] - 30]); const k = eob(seg(t, 2.8, 3.05)); s.style.opacity = 1 - seg(t, 3.75, 3.92); s.style.left = sx + 'px'; s.style.top = sy + 'px'; s.style.transform = `translate(-50%,-50%) scale(${2 - k})`; }
}
$('pills').style.top='440px'; $('bars').style.top='450px';
const HW = [WORDS[0], WORDS[1], WORDS[2]]; $('hook').innerHTML = '<span><b>VIROU</b></span> <span>O</span><br><span>TORNOZELO?</span>'; $('hook').style.fontSize = '128px';
window.renderAt = (t) => {
  if (t >= 1.44 + D) { INTRO = false; update(t - D); setUI(t - D); return true; }
  INTRO = true; PT = t; const ot = t < 2.6 ? .5 : lerp(.9, 1.44, seg(t, 2.6, 1.44 + D));
  update(ot); setUI(ot); setCaption(Math.min(t, 1.3)); if (t > 2.4) $('cap').innerHTML = '';
  const h = $('hook'); const ex = eio(seg(t, 2.7, 3.2)); h.style.opacity = 1 - ex; h.style.filter = `blur(${ex * 10}px)`;
  const sh = t > 1.15 && t < 1.6 ? Math.sin(t * 90) * 14 * (1 - seg(t, 1.15, 1.6)) : 0;
  h.style.transform = `translateY(${-140 * ex}px) translateX(${sh}px)`;
  [...h.children].filter(e => e.tagName === 'SPAN').forEach((e, i) => { const a = Math.max(0, HW[i][0] - .08); const k = eob(seg(t, a, a + .25)); e.style.display = 'inline-block'; e.style.opacity = t >= a ? 1 : 0; e.style.transform = `scale(${.4 + .6 * k})`; });
  return true; };
window.renderCover = () => { window.renderAt(3.1); $('cap').style.opacity = 0; const h = $('hook'); h.style.opacity = 1; h.style.filter = 'none'; h.style.transform = 'none'; [...h.children].forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); $('covc').style.display = 'block'; };
window.TOTAL = TOT2; window.ready = true;
</script></body></html>
