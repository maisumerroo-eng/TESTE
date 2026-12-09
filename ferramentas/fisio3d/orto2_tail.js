// ===================== ORTOPÉDICA — Virou o tornozelo? (história) =====================
// concatenado após o núcleo de scene.html (util, renderer, makeChar, BED, ROOM)

// ---------- personagens ----------
const luiz = makeChar({ doctor: true, skin: '#e2aa82', hair: '#2b1c13', top: '#1b2a5e', pants: '#2c3140', shoes: '#15161a' });
const pac = makeChar({ doctor: false, skin: '#f0c19b', hair: '#3a2416', top: '#18b2a4', pants: '#24314a', shoes: '#f4f4f4' });
scene.add(luiz.root, pac.root);

// ---------- SET: parque (rua de corrida) ----------
const PARK = new THREE.Group(); PARK.position.set(260, 0, 0); scene.add(PARK);
lights(PARK, { sky: 0xeaf6ff, ground: 0x8fae6a, hi: 1.1, dir: 0xfff3dc, di: 2.2, pos: [4, 9, 6], shadowBox: 14 });
const CONES = [];
{
  mesh(new THREE.PlaneGeometry(120, 60).rotateX(-Math.PI / 2), M(0x8cc95a, { roughness: .95 }), 0, 0, 0, PARK, false);
  mesh(new THREE.PlaneGeometry(120, 2.4).rotateX(-Math.PI / 2), M(0xe8dcc4, { roughness: .9 }), 0, .01, 0, PARK, false);
  mesh(BX(120, .16, .3), M(0xcfd3d8), 0, .08, 1.35, PARK); // meio-fio
  mesh(BX(120, .16, .3), M(0xcfd3d8), 0, .08, -1.35, PARK);
  const r = rng(7);
  for (let i = 0; i < 26; i++) { const x = -40 + i * 3.4 + r() * 1.2, z = -3.2 - r() * 4; const h = 1.4 + r() * 1.2;
    mesh(new THREE.CylinderGeometry(.12, .16, h, 10), M(0x8a5a3a), x, h / 2, z, PARK);
    mesh(new THREE.IcosahedronGeometry(.9 + r() * .5, 1), M([0x4fa64a, 0x5cb85a, 0x3f9142][i % 3], { flatShading: true }), x, h + .6, z, PARK); }
  for (let i = 0; i < 3; i++) { const c = new THREE.Group(); mesh(new THREE.ConeGeometry(.22, .55, 16), M(0xff7a1a, { roughness: .5 }), 0, .3, 0, c); mesh(BX(.5, .05, .5), M(0xff7a1a), 0, .025, 0, c); PARK.add(c); CONES.push(c); }
  // buraco/borda onde ele pisa errado
  PARK.userData.hole = mesh(new THREE.CircleGeometry(.32, 24).rotateX(-Math.PI / 2), M(0x6b5a44), 1.4, .015, .35, PARK, false);
}
// disco de equilíbrio + gelo
const DISC = new THREE.Group(); mesh(new THREE.SphereGeometry(.5, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x2a7fd8, { roughness: .4 }), 0, 0, 0, DISC); DISC.children[0].scale.y = .4; ROOM.add(DISC);
const ICE = mesh(RB(.46, .16, .4, .07), M(0x9fdcff, { roughness: .2, emissive: 0x3aa0e0, emissiveIntensity: .25 }), 0, 0, 0, scene);
function glowTex2(c) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); }
const GLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2('rgba(255,40,30,1)'), transparent: true, depthTest: false, toneMapped: false })); GLOW.renderOrder = 9; scene.add(GLOW);
const GGLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2('rgba(60,230,110,1)'), transparent: true, depthTest: false, toneMapped: false })); GGLOW.renderOrder = 9; scene.add(GGLOW);

// ---------- UI ----------
const ui = document.getElementById('ui');
ui.insertAdjacentHTML('afterbegin', `
<div class="hook" id="hook"><span class="hl">VIROU</span> O<br>TORNOZELO?</div>
<div class="head" id="head"></div>
<div class="list3" id="list3"><div><b>1</b>AVALIAÇÃO</div><div><b>2</b>MENOS DOR</div><div><b>3</b>RETORNO SEGURO</div></div>
<div class="box" id="ask"><h4>O QUE LESIONOU?</h4><div class="opt"><i>✓</i>ligamento</div><div class="opt"><i>✓</i>músculo</div><div class="opt"><i>✓</i>articulação</div></div>
<div class="box" id="plan"><h4>SEU PLANO</h4><div class="opt on"><i>✓</i>o que lesionou</div><div class="opt on"><i>✓</i>tratamento</div><div class="opt on"><i>✓</i>volta ao esporte</div></div>
<div class="box" id="bars"><h4>DOR</h4><div class="bar"><div id="bdor"></div></div><h4>MOVIMENTO</h4><div class="bar"><div id="bmov"></div></div></div>
<div class="pills" id="pills"><div>🤲 terapia manual</div><div>🏃 exercício</div><div>⚡ laser · tecar · ondas de choque</div></div>
<div class="clock" id="clock"><div class="hd" id="hh" style="height:60px"></div><div class="hd" id="hm" style="height:90px;width:8px;margin-left:-4px"></div><div class="lb">esperando...</div></div>
<div class="stamp" id="stamp">✕</div>
<div class="arrow" id="arrow">↓</div>
<div class="tag" id="tag"></div>
<div id="end"><div id="ph"><img src="assets/orto_foto.jpg"><div class="g"></div><div class="nm">Dr. Luiz Siqueira</div><div class="cr">Fisioterapia Ortopédica e Esportiva · CREFITO 19/57024-F</div></div>
<div id="cta"><div class="p">COMENTA <b style="color:#2a7fd8">PLANO</b></div><div class="s">e receba como funciona a avaliação</div></div><div id="lg"><img src="assets/logo.png"></div></div>
<div id="covc"><div class="s">SÓ GELO NÃO BASTA</div><div class="c">Comenta <b>PLANO</b></div><img src="assets/logo.png"></div>`);
const $ = id => document.getElementById(id);
const END = 26.45;

function popIn(el, t, a, b, out = .2) { const k = eob(seg(t, a, a + .32)); const o = (t >= a && t < b) ? Math.min(seg(t, a, a + .15), 1 - seg(t, b - out, b)) : 0; el.style.opacity = o; return k; }
const HEADS = [[1.44, 3.92, 'SÓ <b>GELO</b> NÃO BASTA'], [6.2, 13.2, '<span class="n">1</span><b>AVALIAÇÃO</b>'],
  [13.2, 21.28, '<span class="n">2</span>MENOS <b>DOR</b>'], [21.3, END, '<span class="n">3</span>RETORNO <b>SEGURO</b>']];
function setHook(t) { const el = $('hook'); const k = eob(seg(t, 0, .3)); const o = eio(seg(t, 1.0, 1.5));
  el.style.opacity = 1 - o; el.style.filter = `blur(${o * 10}px)`; el.style.transform = `translateX(-50%) translateY(${-140 * o}px) scale(${(.7 + .3 * k)})`; }
function setHead(t) { const el = $('head'); const h = HEADS.find(h => t >= h[0] && t < h[1]); if (!h) { el.style.opacity = 0; return; }
  el.innerHTML = h[2]; const k = popIn(el, t, h[0], h[1]); el.style.transform = `translateX(-50%) scale(${.7 + .3 * k})`; }
function setList(t) { const L = $('list3'); [...L.children].forEach((d, i) => { const a = [4.88, 5.2, 5.36][i]; const k = eob(seg(t, a, a + .3));
  d.style.opacity = (t >= a && t < 6.25) ? Math.min(1, seg(t, a, a + .12)) * (1 - seg(t, 6.05, 6.25)) : 0; d.style.transform = `translateX(${(1 - k) * -700}px)`; }); }
function setBoxes(t) {
  const ask = $('ask'); let k = popIn(ask, t, 9.0, 11.85); ask.style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  [...ask.querySelectorAll('.opt')].forEach((d, i) => { const a = [9.64, 10.4, 11.08][i]; d.className = 'opt ' + (t >= a ? 'on' : 'off'); d.style.transform = `scale(${1 + .12 * Math.sin(Math.PI * seg(t, a, a + .3))})`; });
  const pl = $('plan'); k = popIn(pl, t, 11.9, 13.15); pl.style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  [...pl.querySelectorAll('.opt')].forEach((d, i) => d.style.opacity = ease(seg(t, 12.1 + i * .2, 12.3 + i * .2)));
  const bs = $('bars'); k = popIn(bs, t, 13.84, 16.2); bs.style.transform = `translateX(-50%) scale(${.6 + .4 * k})`;
  const d = ease(seg(t, 14.2, 15.0)), m = ease(seg(t, 14.84, 15.9));
  $('bdor').style.width = (90 - 70 * d) + '%'; $('bdor').style.background = `rgb(${255 - 200 * d},${70 + 120 * d},${60})`;
  $('bmov').style.width = (20 + 72 * m) + '%'; $('bmov').style.background = '#2fbf4a';
  const P = $('pills'); [...P.children].forEach((e, i) => { const a = [16.28, 17.24, 19.0][i]; const kk = eob(seg(t, a, a + .3)); e.style.opacity = (t >= a && t < 21.25) ? 1 - seg(t, 21.05, 21.25) : 0; e.style.transform = `scale(${.5 + .5 * kk})`; e.className = (t >= a && (i === 2 ? t < 21.3 : t < [17.24, 19.0][i])) ? 'g' : ''; });
}
function setClock(t) { const c = $('clock'); const k = popIn(c, t, 2.0, 3.92); c.style.transform = `scale(${.5 + .5 * k})`;
  const r = Math.max(0, t - 2.0) * 900; $('hm').style.transform = `rotate(${r}deg)`; $('hh').style.transform = `rotate(${r / 12}deg)`; }
function setStamp(t, x, y) { const s = $('stamp'); const on = t >= 2.8 && t < 3.92; const k = eob(seg(t, 2.8, 3.05)); s.style.opacity = on ? 1 - seg(t, 3.75, 3.92) : 0; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.transform = `translate(-50%,-50%) scale(${2.2 - 1.2 * k}) rotate(${-8 * k}deg)`; }
function setEnd(t) { const e = $('end'); e.style.opacity = ease(seg(t, END, END + .4)); $('ph').style.transform = `scale(${.9 + .1 * eob(seg(t, END, END + .5))})`;
  $('cta').style.transform = `scale(${eob(seg(t, 26.68, 27.0))})`; }
const CH = []; { let cur = [];
  WORDS.forEach((w, i) => { cur.push(w); const end = /[.,!?:]$/.test(w[2]); const nxt = WORDS[i + 1]; const short = nxt && nxt[2].length <= 2 && cur.length < 3;
    if (end || (cur.length >= 2 && !short) || !nxt || (nxt && nxt[0] - w[1] > .35)) { CH.push(cur); cur = []; } }); }
function setCaption(t) {
  const el = $('cap'); if (t >= END) { el.innerHTML = ''; return; }
  let ci = -1; for (let i = 0; i < CH.length; i++) { if (t >= CH[i][0][0] - .06) ci = i; }
  if (ci < 0) { el.innerHTML = ''; return; }
  const c = CH[ci]; const last = c[c.length - 1]; if (t > last[1] + .5 && (!CH[ci + 1] || t < CH[ci + 1][0][0] - .06)) { el.innerHTML = ''; return; }
  const pop = eob(seg(t, c[0][0] - .06, c[0][0] + .12)); el.style.transform = `scale(${.82 + .18 * pop})`;
  el.innerHTML = c.map((w, j) => { const st = t < w[0] ? 'up' : (j === c.length - 1 || t < c[j + 1][0]) ? 'now' : 'done'; return `<span class="${st}">${w[2].replace(/[,:]$/, '')}</span>`; }).join(' ');
}
const fx = document.getElementById('fx').getContext('2d');

// ---------- direção ----------
function proj(v) { const p = v.clone().project(cam); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; }
function at(ch, set, x, y, z, ry = 0) { ch.root.position.set(set.position.x + x, y, set.position.z + z); ch.root.rotation.set(0, ry, 0); }
function camK(set, keys, t, dy = 0) { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = a === b ? 0 : eio(seg(t, a[0], b[0]));
  const o = set.position; cam.position.copy(V(...a[1]).lerp(V(...b[1]), k).add(o)); cam.lookAt(V(...a[2]).lerp(V(...b[2]), k).add(o).add(V(0, dy, 0))); }
function ankle(ch) { ch.root.updateMatrixWorld(true); return ch.legR.localToWorld(V(0, -.92, .06)); }
function blink(ch, t, off = 0) { const p = (t + off) % 3.1; ch.face.blink = p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }
function show2(n) { BED.visible = n === 'BED'; ROOM.visible = n === 'ROOM'; PARK.visible = n === 'PARK'; }
function tagAt(txt, g, x, y, o) { const e = $('tag'); e.innerHTML = txt; e.className = 'tag' + (g ? ' g' : ''); e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = o; }
function seated(t) { at(pac, ROOM, -.6, .52, -1.55, 0); pac.pose({ sit: 1, armLx: -.3, armRx: -.3, armLz: .25, armRz: -.25 }); pac.root.visible = true; }
function runAt(ch, set, x, t, sp = 9) { at(ch, set, x, 0, 0, Math.PI / 2); ch.pose({ walk: 1.6, phase: t * sp, armLx: -.2, armRx: -.2 }); ch.root.visible = true; }

let T = 0;
function update(t) {
  T = t; luiz.root.visible = pac.root.visible = false; DISC.visible = false; APP.visible = false; ICE.visible = false; GLOW.visible = GGLOW.visible = false; RINGS.forEach(r => r.material.opacity = 0);
  CONES.forEach(c => c.visible = false); PARK.userData.hole.visible = false;
  luiz.face.mouth = pac.face.mouth = 0; luiz.face.happy = true; pac.face.happy = false; pac.face.pain = false;
  blink(luiz, t); blink(pac, t, 1.3); tagAt('', false, 0, 0, 0); $('arrow').style.opacity = 0;
  let glowAt = null, glowS = 0, gAt = null;
  if (t < 1.44) { // S1: corrida, pisa no buraco, tornozelo vira
    show2('PARK'); scene.background = new THREE.Color(0xbfe4ff); PARK.userData.hole.visible = true;
    const slow = t < .5 ? t : .5 + (t - .5) * .35; // câmera lenta na torção
    const x = -2.2 + slow * 7.2; const tw = ease(seg(t, .5, .75)); const fall = ease(seg(t, .85, 1.3));
    at(pac, PARK, x, -fall * .38, .3, Math.PI / 2 - fall * .9);
    pac.pose({ walk: 1.6 * (1 - fall), phase: slow * 9, sit: fall, armLx: -.2 - fall * .9, armRx: -.2 - fall * 1.2, nod: fall * .35 }); pac.root.visible = true;
    pac.legR.rotation.z += tw * (1 - fall) * .55; pac.face.pain = t > .55;
    glowAt = ankle(pac); glowS = tw * (1.0 + .2 * Math.sin(t * 20));
    camK(PARK, [[0, [-1.2, 2.0, 8.5], [-.6, 1.0, .3]], [.55, [1.0, 1.6, 6.2], [1.2, .7, .3]], [1.44, [1.6, 1.5, 5.6], [1.8, .6, .3]]], t);
    if (t > .55) { const [ax, ay] = proj(glowAt); tagAt('VIROU PRA DENTRO', false, ax, ay - 230, Math.min(1, seg(t, .55, .7)));
      const a = $('arrow'); a.style.opacity = Math.min(1, seg(t, .55, .7)); a.style.left = ax + 'px'; a.style.top = (ay - 120 + Math.sin(t * 14) * 10) + 'px'; }
  } else if (t < 3.95) { // S2: sofá/cama com gelo, esperando
    show2('BED'); scene.background = new THREE.Color(0xcfe3f3);
    at(pac, BED, .8, .38, -2.05, 0); pac.pose({ sit: 1, armLx: -.5, armRx: -.5, armLz: .2, armRz: -.2, nod: .15 + Math.sin(t * 1.4) * .04 }); pac.root.visible = true; pac.face.pain = true;
    const a = ankle(pac); ICE.visible = true; ICE.position.copy(a).add(V(0, .2, 0)); ICE.rotation.set(0, .3, 0);
    glowAt = a; glowS = 1.1 + .15 * Math.sin(t * 6);
    camK(BED, [[1.44, [4.6, 3.2, 4.6], [.8, .8, -1.2]], [3.95, [3.9, 2.8, 3.8], [.8, .8, -1.1]]], t);
    const [sx, sy] = proj(a); setStamp(t, sx, sy - 60);
  } else if (t < 6.26) { // S3: chega na clínica, fisio recebe; lista das 3 coisas
    show2('ROOM'); scene.background = new THREE.Color(0xf7f8f9);
    seated(t); pac.face.happy = true;
    const w = ease(seg(t, 3.95, 4.9)); at(luiz, ROOM, lerp(1.8, .25, w), 0, lerp(2.2, 1.35, w), -Math.PI * .85);
    luiz.pose({ walk: 1 - w, phase: t * 7, armRz: -2.4 * ease(seg(t, 4.8, 5.1)) + Math.sin(t * 8) * .2 * seg(t, 4.9, 5.2) }); luiz.root.visible = true; luiz.face.mouth = (t > 4 && Math.sin(t * 13) > 0) ? .4 : 0;
    camK(ROOM, [[3.95, [4.8, 3.4, 7.8], [-.1, 1.0, -.2]], [6.26, [4.2, 3.1, 7.0], [-.1, 1.0, -.2]]], t);
  } else if (t < 13.22) { // S4: 1 avaliação — palpa o tornozelo, testa, monta o plano
    show2('ROOM'); scene.background = new THREE.Color(0xf7f8f9);
    seated(t); pac.face.pain = t < 9.6; pac.face.happy = t > 11.9;
    const a = ankle(pac);
    at(luiz, ROOM, -.25, 0, 1.25, Math.PI * .92); const push = Math.sin(t * 5) * .08;
    luiz.pose({ armLx: -1.25 + push, armRx: -1.15 - push, nod: .45, sit: .25 }); luiz.root.visible = true;
    glowAt = a; glowS = t < 11.9 ? .9 + .2 * Math.sin(t * 6) : .9 * (1 - seg(t, 11.9, 12.6));
    camK(ROOM, [[6.26, [3.6, 2.6, 4.8], [-.4, .9, .1]], [9.0, [2.8, 2.1, 3.6], [-.4, .8, .2]], [13.22, [3.2, 2.4, 4.4], [-.4, .9, .1]]], t);
    if (t < 9.0) { const [ax, ay] = proj(a); tagAt('ONDE DÓI?', false, ax, ay - 200, Math.min(seg(t, 6.9, 7.1), 1 - seg(t, 8.8, 9.0))); }
  } else if (t < 17.22) { // S5a: 2 — terapia manual, dor desce, movimento sobe
    show2('ROOM'); scene.background = new THREE.Color(0xf7f8f9);
    seated(t); pac.face.pain = t < 14.6; pac.face.happy = t > 14.6;
    at(luiz, ROOM, -.25, 0, 1.25, Math.PI * .92); const mv = Math.sin(t * 3.2) * .25;
    luiz.pose({ armLx: -1.2 + mv, armRx: -1.2 - mv, nod: .4, sit: .25 }); luiz.root.visible = true;
    pac.legR.rotation.x += Math.sin(t * 3.2) * .12 * seg(t, 14.84, 15.4); // tornozelo voltando a mexer
    const a = ankle(pac); glowAt = a; glowS = .9 * (1 - ease(seg(t, 14.2, 15.2))); if (t > 15.0) { gAt = a; }
    camK(ROOM, [[13.22, [2.8, 2.1, 3.6], [-.4, .85, .2]], [17.22, [3.4, 2.4, 4.4], [-.4, .9, .1]]], t);
  } else if (t < 18.95) { // S5b: exercício de equilíbrio
    show2('ROOM'); scene.background = new THREE.Color(0xf7f8f9);
    DISC.visible = true; DISC.position.set(1.0, 0, .9); const wob = Math.sin(t * 4.2) * .08;
    at(pac, ROOM, 1.0, .2, .9, -.35); pac.root.rotation.z = wob; pac.pose({ armLz: 1.3 - wob * 3, armRz: -1.3 - wob * 3 }); pac.legL.rotation.x = -.9; pac.root.visible = true; pac.face.happy = true;
    at(luiz, ROOM, -.4, 0, 1.0, .6); luiz.pose({ armLx: -.6, armRz: -.3 }); luiz.root.visible = true; luiz.face.mouth = Math.sin(t * 11) > .2 ? .35 : 0;
    camK(ROOM, [[17.22, [4.6, 2.6, 7.0], [.4, 1.1, .7]], [18.95, [4.0, 2.4, 6.2], [.4, 1.1, .7]]], t);
    const a = ankle(pac); const [ax, ay] = proj(a); tagAt('EQUILÍBRIO', true, ax + 40, ay + 120, Math.min(seg(t, 17.5, 17.7), 1 - seg(t, 18.75, 18.95)));
  } else if (t < 21.3) { // S5c: aparelho (laser / tecar / ondas de choque) se precisar
    show2('ROOM'); scene.background = new THREE.Color(0xf7f8f9);
    seated(t); pac.face.happy = true; drawScreen(t, true);
    const a = ankle(pac); const ap = ROOM.worldToLocal(a.clone()); APP.visible = true; APP.position.set(ap.x + .28, ap.y + .45 + Math.sin(t * 9) * .02, ap.z); APP.rotation.set(0, 0, .5);
    at(luiz, ROOM, .55, 0, .55, -Math.PI * .7); luiz.pose({ armRx: -1.4, armLx: -.4, nod: .35 }); luiz.root.visible = true;
    RINGS.forEach((r, i) => { const ph = ((t * 1.6 + i / RINGS.length) % 1); r.position.copy(a); r.rotation.set(Math.PI / 2, 0, 0); r.scale.setScalar(.05 + ph * .5); r.material.opacity = (1 - ph) * .8; });
    gAt = a;
    camK(ROOM, [[18.95, [2.8, 2.0, 3.6], [-.3, .9, -.2]], [21.3, [3.4, 2.4, 4.4], [-.3, .95, -.2]]], t);
  } else if (t < END) { // S6: 3 retorno seguro — volta a correr, pula o cone, aterrissa firme
    show2('PARK'); scene.background = new THREE.Color(0xbfe4ff);
    const x = -3 + (t - 21.3) * 2.2; CONES.forEach((c, i) => { c.visible = true; c.position.set(.6 + i * 3.4, 0, 0); });
    let y = 0; for (let i = 0; i < 3; i++) { const cx = .6 + i * 3.4; const j = seg(x, cx - .9, cx + .9); if (j > 0 && j < 1) y = Math.sin(Math.PI * j) * .55; }
    at(pac, PARK, x, y, 0, Math.PI / 2); pac.pose({ walk: y > 0 ? .3 : 1.5, phase: (t - 21.3) * 8.5, armLx: -.3, armRx: -.3 }); pac.root.visible = true; pac.face.happy = true; pac.face.mouth = .4;
    gAt = ankle(pac);
    camK(PARK, [[21.3, [x - 3.5, 1.6, 5.0], [x, .9, 0]], [END, [x - 1.5, 1.5, 5.4], [x, .9, 0]]], t);
    cam.position.set(PARK.position.x + x - 2.4, 1.9, 8.0); cam.lookAt(PARK.position.x + x + .6, 1.0, 0);
    const [ax, ay] = proj(gAt); tagAt('FIRME ✓', true, ax, ay - 160, Math.min(seg(t, 24.9, 25.1), 1 - seg(t, 26.2, 26.4)));
  } else { // CTA
    show2('PARK'); scene.background = new THREE.Color(0xbfe4ff); camK(PARK, [[END, [0, 1.6, 5], [0, .9, 0]]], t);
  }
  if (glowAt && glowS > .01) { GLOW.visible = true; GLOW.position.copy(glowAt); GLOW.scale.setScalar(glowS * .75); GLOW.material.opacity = .9; }
  if (gAt) { GGLOW.visible = true; GGLOW.position.copy(gAt); GGLOW.scale.setScalar(.6 + .1 * Math.sin(t * 6)); GGLOW.material.opacity = .75; }
  for (const c of [luiz, pac]) if (c.root.visible) c.updateFace();
}
window.renderAt = (t) => {
  update(t); if (t > 1.44 && t < END) cam.setViewOffset(W, H, 0, -260 * eio(seg(t, 1.44, 1.8)), W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  fx.clearRect(0, 0, W, H);
  setHook(t); setHead(t); setList(t); setBoxes(t); setClock(t); if (t < 1.44 || t >= 3.95) setStamp(-1, 0, 0); setEnd(t); setCaption(t);
  renderer.render(scene, cam); return true;
};
window.renderCover = () => { window.renderAt(.95); ['cap', 'tag'].forEach(i => $(i).style.opacity = 0); const h = $('hook'); h.style.opacity = 1; h.style.filter = 'none'; h.style.transform = 'translateX(-50%)'; $('covc').style.display = 'block'; };
await document.fonts.ready;
window.TOTAL = TOTAL; window.ready = true;
