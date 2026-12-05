// ===================== NATAÇÃO BEBÊS — Dra. Rosana =====================
// concatenado após o núcleo de scene.html (util, renderer, makeChar, POOL)
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const PX = POOL.position.x, Z0 = -2.6, WY = -.14;
const P = (x, y, z) => V(PX + x, y, z);

// ---------- personagens ----------
const rosana = makeChar({ doctor: false, skin: '#efc3a2', hair: '#3a2418', top: '#1b2a5e', pants: '#1f2433', shoes: '#f4f4f4' });
{ // uniforme Fisio Aquática: jaqueta marinho gola alta, ziper, gota + nome bordado
  const tx = ctex(256, 256, (g, w, h) => { g.fillStyle = '#1b2a5e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#16224d'; g.fillRect(86, 0, 84, 26); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
    g.fillStyle = '#5fc3ff'; g.beginPath(); g.moveTo(186, 70); g.quadraticCurveTo(204, 98, 194, 112); g.quadraticCurveTo(178, 122, 172, 104); g.quadraticCurveTo(174, 88, 186, 70); g.fill();
    g.fillStyle = '#fff'; g.font = '700 15px sans-serif'; g.fillText('Fisio Aquática', 150, 138); g.font = 'italic 700 13px serif'; g.fillText('Rosana Alves', 156, 156);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 13px sans-serif'; g.fillText('Fisioterapeuta', 34, 140); });
  rosana.torso.material[4] = M(0xffffff, { map: tx });
  const coat = mesh(BX(.86, .42, .5), M(0x1b2a5e), 0, .04, 0, rosana.hips); // jaqueta mais comprida
}
const mae = makeChar({ doctor: false, skin: '#d9a07a', hair: '#24160e', top: '#1f6b5a', pants: '#1f6b5a', shoes: '#d9a07a' });
// mãe: maiô verde + touca azul (como na foto real)
mae.capM = mesh(new THREE.SphereGeometry(.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), M(0x2a6fd6, { roughness: .3 }), 0, .6, -.06, mae.neck); mae.capM.scale.set(1.0, .8, 1.12);
function makeBaby(o) {
  const b = makeChar(Object.assign({ doctor: false, hair: '#8a5a32', top: o.skin, pants: '#2a7fd8', shoes: o.skin }, o));
  b.root.scale.setScalar(o.s || .4);
  b.head.scale.setScalar(1.45); b.head.position.y = .5;
  b.legL.scale.y = b.legR.scale.y = .62; b.hips.position.y = .62;
  b.torso.scale.y = .8;
  // cabelo curtinho: esconde mechas longas
  b.neck.children.forEach(m => { if (m !== b.head && m.isMesh) m.visible = false; });
  b.pose0 = b.pose;
  b.pose = p => { b.pose0(p); b.hips.position.y = .62 + (p.hop || 0) - (p.sit || 0) * .3; };
  b.updateFace = (() => { const f = b.updateFace; return () => { b.face.happy = true; f(); }; })();
  return b;
}
const bebe = makeBaby({ skin: '#f3cfb0', s: .42 });
function makeKid(o) {
  const k = makeChar(Object.assign({ doctor: false, hair: '#3a2416', pants: o.top, shoes: o.skin }, o));
  k.root.scale.setScalar(.6); k.head.scale.setScalar(1.18);
  k.neck.children.forEach(m => { if (m !== k.head && m.isMesh) m.visible = false; });
  const cap = mesh(new THREE.SphereGeometry(.44, 24, 16, 0, Math.PI * 2, 0, Math.PI * .5), M(o.cap, { roughness: .35 }), 0, .55, 0, k.neck); cap.scale.set(1, .8, 1);
  return k;
}
const kid1 = makeKid({ skin: '#e8b48f', top: '#ff5fa2', cap: 0xff5fa2 });
const kid2 = makeKid({ skin: '#b98262', top: '#2a7fd8', cap: 0xffd23f });
const kid3 = makeKid({ skin: '#f0c19b', top: '#5bd15b', cap: 0x2a7fd8 });
for (const c of [rosana, mae, bebe, kid1, kid2, kid3]) scene.add(c.root);

{ const lt = await new Promise(r => new THREE.TextureLoader().load('assets/logo.png', r)); lt.colorSpace = THREE.SRGBColorSpace;
  const a = lt.image.width / lt.image.height; const pl = mesh(new THREE.PlaneGeometry(2.6 * a, 2.6), new THREE.MeshBasicMaterial({ map: lt, transparent: true, toneMapped: false }), 0, 0, 0, scene); pl.position.copy(P(-1.4, 2.6, Z0 - 3.68)); }
// ---------- 6 gigante ----------
const font = await new Promise(r => new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json', r));
const sixG = new TextGeometry('6', { font, size: 2.4, depth: .55, curveSegments: 10, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 4 }); sixG.center();
const SIX = mesh(sixG, M(0xffd23f, { roughness: .3, emissive: 0x3a2a00, emissiveIntensity: .2 }), 0, 0, 0, scene);
const SIXO = mesh(sixG, M(0x14213d), 0, 0, 0, SIX); SIXO.scale.setScalar(1.04); SIXO.position.z = -.12;
// prancha
const BOARD = new THREE.Group(); scene.add(BOARD);
mesh(RB(1.1, .1, .62, .05), M(0x2a7fd8, { roughness: .4 }), 0, 0, 0, BOARD); mesh(RB(.8, .11, .3, .05), M(0xffd23f, { roughness: .4 }), .05, .01, 0, BOARD);
// ondinhas
const RIPM = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
const RIP = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .018, 6, 48), RIPM()); r.rotation.x = -Math.PI / 2; scene.add(r); RIP.push(r); }
const SPL = []; for (let i = 0; i < 46; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.035 + Math.random() * .045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, toneMapped: false })); s.userData.v = V((Math.random() - .5) * 2.6, 1.6 + Math.random() * 2.6, (Math.random() - .5) * 1.4); scene.add(s); SPL.push(s); }
const STEAM = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.userData.p = P(-6 + Math.random() * 12, WY, Z0 - 2 + Math.random() * 4); s.userData.o = Math.random(); scene.add(s); STEAM.push(s); }

// ---------- UI ----------
const ui = document.getElementById('ui');
ui.insertAdjacentHTML('beforeend', `
<div class="hook" id="hook"><span class="hl">QUANDO</span> O BEBÊ<br>PODE NADAR?</div>
<div class="info" id="info"></div>
<div class="card namecard" id="rcard" style="opacity:0"><div class="av"><img src="assets/logo_branco.png"></div><div><h3>Dra. Rosana Alves</h3><p>Fisioterapia Aquática</p><small>Mestre em Ciências da Saúde</small></div></div>
<div class="lock" id="lock"></div>
<div class="endc" id="endc"><div class="l1">COMENTA</div><div class="l2">BEBÊ</div><div class="endsub">que eu te mando os horários 💙</div><img src="assets/logo.png"></div>`);
const INFO = [[2.6, 3.95, '<b>6</b> MESES'], [3.95, 5.15, '<b>VACINAS</b> EM DIA'], [5.15, 6.75, 'OK DO <b>PEDIATRA</b>'], [6.8, 9.45, '1ª AULA <b>NO FIM</b>'],
  [10.6, 11.55, '<b>COORDENAÇÃO</b>'], [11.55, 12.42, '<b>EQUILÍBRIO</b>'], [12.42, 13.4, '<b>CONFIANÇA</b>'],
  [14.42, 16.25, 'ÁGUA <b>AQUECIDA</b>'], [16.25, 17.45, '<b>TURMAS</b> POR IDADE'], [19.5, 21.6, 'NO SEU <b>COLO</b>'], [21.6, 22.95, 'NADA <b>FORÇADO</b>']];
function setInfo(t) {
  const el = document.getElementById('info'); const b = INFO.find(b => t >= b[0] && t < b[1]);
  if (!b) { el.style.opacity = 0; return; }
  el.innerHTML = b[2]; const k = eob(seg(t, b[0], b[0] + .3)); const out = seg(t, b[1] - .12, b[1]);
  el.style.opacity = 1 - out; el.style.transform = `translateX(-50%) scale(${.5 + .5 * k}) rotate(${(1 - k) * -5}deg)`;
}
function setHook(t) { const el = document.getElementById('hook'); const k = eob(seg(t, 0, .3)); el.style.opacity = t < 22.9 ? 1 : 1 - seg(t, 22.9, 23.15); el.style.transform = `translateX(-50%) scale(${.7 + .3 * k})`; }
const LOCKC = '<svg width="120" height="120" viewBox="0 0 48 48"><rect x="10" y="21" width="28" height="20" rx="5" fill="#ffd23f" stroke="#14213d" stroke-width="3.5"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#14213d" stroke-width="3.5"/></svg>';
const LOCKO = '<svg width="120" height="120" viewBox="0 0 48 48"><rect x="10" y="21" width="28" height="20" rx="5" fill="#5bd15b" stroke="#14213d" stroke-width="3.5"/><path d="M16 21v-6a8 8 0 0 1 16 -2" fill="none" stroke="#14213d" stroke-width="3.5"/></svg>';
function setLock(t) {
  const el = document.getElementById('lock');
  if (t > 7.3 && t < 9.5) { const k = eob(seg(t, 7.3, 7.6)); el.innerHTML = LOCKC; el.style.opacity = 1 - seg(t, 9.3, 9.5); el.style.transform = `scale(${k}) rotate(${Math.sin((t - 7.8) * 30) * 8 * (t > 7.8 && t < 8.1 ? 1 : 0)}deg)`; }
  else if (t > 17.5 && t < 19.4) { const open = t > 18.1; el.innerHTML = open ? LOCKO : LOCKC; const k = eob(seg(t, 17.5, 17.8)); el.style.opacity = 1 - seg(t, 19.1, 19.4); el.style.transform = `scale(${k * (open ? 1 + .25 * Math.sin(Math.PI * seg(t, 18.1, 18.4)) : 1)})`; }
  else el.style.opacity = 0;
}
function setRcard(t) { const el = document.getElementById('rcard'); const k = eob(seg(t, 3.3, 3.6)); el.style.opacity = t > 3.3 && t < 6.7 ? 1 - seg(t, 6.5, 6.7) : 0; el.style.transform = `scale(${.5 + .5 * k})`; }
function setEnd(t) { const el = document.getElementById('endc'); const k = eob(seg(t, 22.95, 23.35)); el.style.opacity = t > 22.95 ? 1 : 0; el.style.transform = `translateX(-50%) scale(${.5 + .5 * k})`; }
const CH = []; { let cur = [];
  WORDS.forEach((w, i) => { cur.push(w); const end = /[.,!?]$/.test(w[2]); const nxt = WORDS[i + 1]; const short = nxt && nxt[2].length <= 2 && cur.length < 3;
    if (end || (cur.length >= 2 && !short) || !nxt || (nxt && nxt[0] - w[1] > .35)) { CH.push(cur); cur = []; } }); }
function setCaption(t) {
  const el = document.getElementById('cap'); if (t >= 22.95) { el.innerHTML = ''; return; }
  let ci = -1; for (let i = 0; i < CH.length; i++) { if (t >= CH[i][0][0] - .06) ci = i; }
  if (ci < 0) { el.innerHTML = ''; return; }
  const c = CH[ci]; const last = c[c.length - 1]; if (t > last[1] + .5 && (!CH[ci + 1] || t < CH[ci + 1][0][0] - .06)) { el.innerHTML = ''; return; }
  const pop = eob(seg(t, c[0][0] - .06, c[0][0] + .12)); el.style.transform = `scale(${.82 + .18 * pop})`;
  el.innerHTML = c.map((w, j) => { const st = t < w[0] ? 'up' : (j === c.length - 1 || t < c[j + 1][0]) ? 'now' : 'done'; return `<span class="${st}">${w[2].replace(/[,]$/, '')}</span>`; }).join(' ');
}
const fx = document.getElementById('fx').getContext('2d');
function confetti(t, t0, t1, n, seed, drops) {
  if (t < t0 || t > t1) return; const r = rng(seed); const cols = ['#ffd23f', '#2fbf4a', '#2a6fd6', '#ff5fa2', '#5fe3ff', '#ff8c3a'];
  for (let i = 0; i < n; i++) { const x0 = r() * W, d = r() * 1.2, sp = 500 + r() * 600, rot = r() * 6, c = cols[i % cols.length]; const lt = t - t0 - d; if (lt < 0) continue;
    const y = -60 + lt * sp; if (y > H + 60) continue; const x = x0 + Math.sin(lt * 3 + i) * 40;
    fx.save(); fx.translate(x, y); fx.rotate(rot + lt * 5);
    if (drops) { fx.fillStyle = 'rgba(80,190,255,.9)'; fx.beginPath(); fx.moveTo(0, -18); fx.quadraticCurveTo(14, 4, 0, 12); fx.quadraticCurveTo(-14, 4, 0, -18); fx.fill(); } else { fx.fillStyle = c; fx.fillRect(-9, -5, 18, 10); }
    fx.restore(); }
}

// ---------- direção ----------
function at(ch, x, y, z, ry = 0) { ch.root.position.copy(P(x, y, z)); ch.root.rotation.set(0, ry, 0); }
function camP(p, l) { cam.position.copy(P(...p)); cam.lookAt(P(...l)); }
function camK(keys, t) { let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = a === b ? 0 : eio(seg(t, a[0], b[0]));
  cam.position.copy(P(...a[1]).lerp(P(...b[1]), k)); cam.lookAt(P(...a[2]).lerp(P(...b[2]), k)); }
function talk(ch, t, on = true) { const i = Math.min(MOUTH.length - 1, Math.floor(t * FPS)); ch.face.mouth = on && MOUTH[i] > .12 ? MOUTH[i] * .85 : 0; }
function blink(ch, t, off = 0) { const p = (t + off) % 3.1; ch.face.blink = p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }
function ripples(t, x, z, t0, per = .5, big = 1) { RIP.forEach((r, i) => { const ph = ((t - t0) / per + i / RIP.length); const f = ph % 1; const on = t >= t0 && ph >= 0; r.visible = on; r.position.copy(P(x, WY + .01, z)); r.scale.setScalar(.05 + f * 1.1 * big); r.material.opacity = on ? (1 - f) * .8 : 0; }); }
function splash(t, t0, x, z, s = 1) { SPL.forEach(p => { const lt = t - t0; p.visible = lt > 0 && lt < 1.3; if (!p.visible) return; const v = p.userData.v; p.position.copy(P(x + v.x * lt * s, WY + (v.y * lt - 4.9 * lt * lt) * s, z + v.z * lt * s)); p.material.opacity = 1 - lt / 1.3; }); }
function hideAll() { for (const c of [rosana, mae, bebe, kid1, kid2, kid3]) c.root.visible = false; SIX.visible = false; BOARD.visible = false; RIP.forEach(r => r.visible = false); SPL.forEach(s => s.visible = false); }
function holdBaby(holder, t, opts = {}) { // bebê no colo, de frente pra câmera
  const hp = holder.root.position, s = holder.root.scale.x;
  bebe.root.visible = true; bebe.root.position.set(hp.x + (opts.dx || 0), hp.y + 1.5 * s + (opts.dy || 0), hp.z + .42 * s); bebe.root.rotation.set(0, opts.ry || 0, opts.rz || 0);
}

function update(t) {
  T = t; hideAll(); show('POOL');
  waterMat.uniforms.uT.value = t;
  POOL.userData.noodles.forEach((n, i) => { n.position.y = -.08 + Math.sin(t * 1.5 + i) * .03; });
  STEAM.forEach(s => { const ph = (t * .12 + s.userData.o) % 1; s.position.copy(s.userData.p).add(V(Math.sin(ph * 6 + s.userData.o * 9) * .3, ph * 3.2, 0)); s.material.opacity = (t > 13.6 && t < 18) ? Math.sin(ph * Math.PI) * .32 : Math.sin(ph * Math.PI) * .1; s.scale.setScalar(.6 + ph * 1.8); });
  for (const c of [rosana, mae, bebe, kid1, kid2, kid3]) { c.face.mouth = 0; c.face.happy = true; }
  blink(rosana, t); blink(bebe, t, 1.1); blink(mae, t, 2); blink(kid1, t, .6); blink(kid2, t, 1.9); blink(kid3, t, 2.4);
  const bob = Math.sin(t * 2.1) * .03;

  const DK = .0; // altura do deck
  if (!window._fl) { window._fl = mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), M(0xeeeeec), 0, 0, 0, scene, false); window._fl.position.copy(P(0, -.21, Z0 + 20)); }
  const sad = t < 6.8; mae.face.happy = !sad; mae.capM.visible = t >= 9.5;
  if (t < 2.33) { // S1: mãe insegura na borda, bebê querendo a água
    mae.root.visible = true; at(mae, .3, DK, Z0 + 2.75, .35 + Math.sin(t * 1.3) * .05); mae.pose({ armLx: -1.25, armRx: -1.25, armLz: .25, armRz: -.25, tilt: -.06, nod: .12 });
    holdBaby(mae, t, { dy: -.35, dx: .15 }); bebe.pose({ armLx: -2.4 + Math.sin(t * 6) * .3, armRx: -2.2 - Math.sin(t * 6) * .3 }); bebe.legL.rotation.x = Math.sin(t * 8) * .35; bebe.legR.rotation.x = -Math.sin(t * 8) * .35;
    camK([[0, [-1.5, 2.6, Z0 + 10.5], [.3, 1.1, Z0 + 2.4]], [2.33, [-1.0, 2.4, Z0 + 9.5], [.3, 1.2, Z0 + 2.4]]], t);
  } else if (t < 6.8) { // S2: Rosana chega de uniforme e explica; 6 sobe da piscina
    mae.root.visible = true; at(mae, -.4, DK, Z0 + 2.75, .5); mae.pose({ armLx: -1.25, armRx: -1.25, armLz: .25, armRz: -.25, turn: .25 }); holdBaby(mae, t, { dy: -.35, dx: .15 }); bebe.pose({ armLz: .9, armRz: -.9 + Math.sin(t * 5) * .3 });
    const w = seg(t, 2.33, 3.3); rosana.root.visible = true; at(rosana, lerp(3.6, 1.3, eio(w)), DK, Z0 + 2.95, w < 1 ? -1.3 : -.55);
    rosana.pose(w < 1 ? { walk: 1, phase: t * 9 } : { armRz: -.6 + Math.sin(t * 3) * .25, armRx: -.6, armLz: .2, nod: Math.sin(t * 2.4) * .05 }); talk(rosana, t);
    SIX.visible = t > 3.0; const r = eob(seg(t, 3.0, 3.6)); SIX.position.copy(P(.45, lerp(-3.2, 2.5, r) + Math.sin(t * 1.6) * .05, Z0 - .6)); SIX.rotation.set(0, -.2 + Math.sin(t * .9) * .08, Math.sin(t * 1.3) * .04); SIX.scale.setScalar(.8);
    splash(t, 3.05, .45, Z0 - .6, 1.0); ripples(t, .45, Z0 - .6, 3.05, .7, 2.2);
    camK([[2.33, [.8, 3.0, Z0 + 12.5], [.8, 1.2, Z0 + 2.0]], [6.8, [.9, 2.8, Z0 + 11.5], [.8, 1.3, Z0 + 2.0]]], t);
  } else if (t < 9.5) { // S3: close Rosana, cadeado
    rosana.root.visible = true; at(rosana, 0, DK, Z0 + 2.9); rosana.pose({ armRz: -.4, armRx: -.9 + Math.sin(t * 3) * .15, armLz: .15, tilt: Math.sin(t * 1.8) * .06 }); talk(rosana, t);
    if (t > 8.15 && t < 8.45) rosana.face.blink = Math.sin(seg(t, 8.15, 8.45) * Math.PI);
    camK([[6.8, [.5, 2.0, Z0 + 7.8], [0, 1.75, Z0 + 2.9]], [9.5, [.3, 2.0, Z0 + 7.0], [0, 1.8, Z0 + 2.9]]], t);
  } else if (t < 13.4) { // S4: mãe e bebê na água, bebê chuta; Rosana orienta da borda
    mae.root.visible = true; at(mae, -.2, -1.3 + bob, Z0 + .9, .1); mae.pose({ armLx: -1.45, armRx: -1.45, armLz: .1, armRz: -.1 });
    bebe.root.visible = true; bebe.root.position.copy(P(-.2, WY + .05 + Math.sin(t * 3) * .02, Z0 + 1.45)); bebe.root.rotation.set(0, 0, Math.PI / 2 - .1);
    const kk = Math.sin(t * 11) * .7; bebe.pose({ armLz: 2.6, armRz: -2.3 }); bebe.legL.rotation.x = kk; bebe.legR.rotation.x = -kk; bebe.face.mouth = (Math.sin(t * 3) > .3) ? .5 : 0;
    rosana.root.visible = true; at(rosana, 1.25, DK, Z0 + 2.75, -.7); rosana.pose({ armRz: -.3, armRx: -1.1 + Math.sin(t * 2.5) * .2, armLz: .2, tilt: .1, nod: .15 }); talk(rosana, t);
    ripples(t, -.75, Z0 + 1.45, 9.5, .35, .9); splash(t, 9.5 + Math.floor((t - 9.5) / .6) * .6, -.8, Z0 + 1.45, .25);
    camK([[9.5, [-.3, 3.2, Z0 + 8.8], [.35, .5, Z0 + 1.6]], [13.4, [.5, 3.0, Z0 + 8.2], [.35, .5, Z0 + 1.6]]], t);
  } else if (t < 17.5) { // S5: a piscina inteira: aquecida, turmas por idade
    for (const [k, x, z, ph] of [[kid1, -3.4, Z0 - .3, 0], [kid2, -1.6, Z0 + .4, 1.3], [kid3, .4, Z0 - .5, 2.2]]) {
      k.root.visible = true; at(k, x, -1.0 + Math.sin(t * 2.6 + ph) * .08, z, Math.sin(t + ph) * .3); k.pose({ armLz: 2.3 + Math.sin(t * 6 + ph) * .3, armRz: -2.3 - Math.sin(t * 6 + ph) * .3, hop: Math.max(0, Math.sin(t * 2.6 + ph)) * .2 }); k.face.mouth = .55 + .2 * Math.sin(t * 7 + ph);
    }
    mae.root.visible = true; at(mae, 2.4, -1.3 + bob, Z0 + .6, -.3); mae.pose({ armLx: -1.25, armRx: -1.25, armLz: .25, armRz: -.25 }); holdBaby(mae, t, { dy: .02 });
    rosana.root.visible = true; at(rosana, -1.0, DK, Z0 + 2.8, .2); rosana.pose({ armRz: -1.9 + Math.sin(t * 5) * .25, armLz: .3 }); talk(rosana, t);
    ripples(t, -1.6, Z0 + .4, 13.4, .7, 1.4);
    camK([[13.4, [-7, 4.4, Z0 + 10.5], [-1.0, .6, Z0 + .5]], [17.5, [3.5, 4.0, Z0 + 10.5], [-.4, .6, Z0 + .5]]], t);
  } else if (t < 22.95) { // S6: 1ª aula = adaptação no colo, Rosana do lado; mãe já tranquila
    mae.root.visible = true; at(mae, -.35, -1.3 + bob, Z0 + 1.0, .25); mae.pose({ armLx: -1.25, armRx: -1.25, armLz: .25, armRz: -.25, tilt: .08 });
    holdBaby(mae, t, { dy: .05 + Math.sin(t * 1.6) * .03 }); bebe.pose({ armLz: .9 + Math.sin(t * 2) * .2, armRz: -.9 }); bebe.legL.rotation.x = Math.sin(t * 3) * .2; bebe.legR.rotation.x = -Math.sin(t * 3) * .2;
    rosana.root.visible = true; at(rosana, 1.05, DK, Z0 + 2.65, -.5); rosana.pose({ armRx: -1.0, armRz: -.1 + Math.sin(t * 2.2) * .1, armLz: .2, tilt: .12, nod: .12 }); talk(rosana, t);
    ripples(t, -.3, Z0 + 1.5, 17.5, 1.1, .9);
    camK([[17.5, [1.4, 3.1, Z0 + 9.4], [.3, .9, Z0 + 1.8]], [22.95, [.6, 2.8, Z0 + 8.4], [.3, 1.0, Z0 + 1.8]]], t);
  } else { // S7: CTA — mãe e bebê felizes, criança na prancha, Rosana acena
    BOARD.visible = true; const wob = Math.sin(t * 3.4) * .12; BOARD.position.copy(P(-2.0, WY + .03, Z0 + .3)); BOARD.rotation.set(wob * .5, 0, wob);
    kid1.root.visible = true; kid1.root.position.copy(P(-2.0, WY + .08, Z0 + .3)); kid1.root.rotation.set(wob * .5, .3, wob); kid1.pose({ sit: .55, armLz: 1.4 + wob * 2, armRz: -1.4 + wob * 2 }); kid1.face.mouth = .6;
    mae.root.visible = true; at(mae, -.2, -1.3 + bob, Z0 + 1.0, .1); mae.pose({ armLx: -1.25, armRx: -1.25, armLz: .25, armRz: -.25 }); holdBaby(mae, t, { dy: .05 }); bebe.pose({ armRz: -2.4 + Math.sin(t * 7) * .4, armLz: .8 }); mae.face.mouth = .5;
    rosana.root.visible = true; at(rosana, .95, DK, Z0 + 2.75, -.3); rosana.pose({ armRz: -2.4 + Math.sin(t * 7) * .35, armLz: .3 }); talk(rosana, t);
    ripples(t, -2.0, Z0 + .3, 22.95, .9, 1.3);
    camK([[22.95, [.0, 3.0, Z0 + 10.5], [-.2, .9, Z0 + 1.2]], [27, [.0, 3.3, Z0 + 11.5], [-.2, .9, Z0 + 1.2]]], t);
  }
  for (const c of [rosana, mae, bebe, kid1, kid2, kid3]) if (c.root.visible) c.updateFace();
}
let T = 0;
window.renderAt = (t) => {
  update(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  fx.clearRect(0, 0, W, H); confetti(t, 3.05, 5.0, 40, 2, true); confetti(t, 23.0, 27, 100, 5, false);
  setHook(t); setInfo(t); setLock(t); setRcard(t); setEnd(t); setCaption(t);
  renderer.render(scene, cam); return true;
};
window.renderCover = () => { window.renderAt(4.6); ['cap', 'rcard', 'info'].forEach(i => document.getElementById(i).style.opacity = 0); document.getElementById('hook').innerHTML = 'SEU <span class="hl">BEBÊ</span> JÁ<br>PODE NADAR?'; document.getElementById('covc').style.display = 'block'; };
await document.fonts.ready;
window.TOTAL = TOTAL; window.ready = true;
