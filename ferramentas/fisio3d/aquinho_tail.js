// ===================== AQUINHO — episódio 1 =====================
// (este trecho é concatenado após os sets/personagens de scene.html)

// ---------- extras da piscina (copiados do vídeo do site) ----------
{
  const z0 = -2.6, Wd = 4.4;
  // bancada de madeira na borda com materiais coloridos
  const ledge = mesh(BX(6, .5, .9), M(0xffffff, { map: woodTex('#a8784a', [3, 1]) }), -3.2, .25, z0 - Wd / 2 - .45, POOL);
  const cols = [0x2f8be0, 0xffd23f, 0xff5fa2, 0x5bd15b, 0x8a6cff, 0xff8c3a];
  for (let i = 0; i < 12; i++) { const n = mesh(new THREE.CylinderGeometry(.07, .07, 1.4, 10), M(cols[i % 6]), -5.6 + i * .42, .75, z0 - Wd / 2 - .5, POOL); n.rotation.z = .25 * Math.sin(i); }
  for (let i = 0; i < 5; i++) { const d = new THREE.Group(); d.position.set(-1.6 + i * .3, .58, z0 - Wd / 2 - .2); POOL.add(d); mesh(new THREE.CylinderGeometry(.03, .03, .22, 8), M(0x2f6fe0), 0, 0, 0, d).rotation.z = Math.PI / 2; for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.07, 12, 8), M(0x2f6fe0), s * .11, 0, 0, d); }
  for (let i = 0; i < 4; i++) mesh(RB(.45, .06, .32, .03), M(cols[(i + 2) % 6]), -4.6 + i * .5, .53, z0 - Wd / 2 - .5, POOL);
  // corrimão de inox na escada
  const cm = M(0xdfe4ea, { metalness: .9, roughness: .2 });
  for (const x of [5.0, 5.6]) { const t = mesh(new THREE.TorusGeometry(.4, .035, 8, 24, Math.PI), cm, x, .05, z0 + Wd / 2 - .25, POOL); t.rotation.y = Math.PI / 2; }
}
// elevador hidráulico (poste + braço + cadeira)
const ELEV = new THREE.Group(); ELEV.position.set(-5.6, 0, -.15); POOL.add(ELEV);
{
  const cm = M(0xdfe4ea, { metalness: .85, roughness: .25 });
  mesh(new THREE.CylinderGeometry(.12, .14, 1.9, 16), cm, 0, .95, 0, ELEV);
  mesh(new THREE.CylinderGeometry(.3, .3, .1, 24), cm, 0, .05, 0, ELEV);
}
const EARM = new THREE.Group(); EARM.position.set(0, 1.85, 0); ELEV.add(EARM);
{
  const cm = M(0xdfe4ea, { metalness: .85, roughness: .25 });
  mesh(BX(.12, .12, 1.3), cm, 0, 0, -.6, EARM);
  const ch = new THREE.Group(); ch.position.set(0, -.9, -1.2); EARM.add(ch); EARM.userData.chair = ch;
  mesh(new THREE.CylinderGeometry(.03, .03, .8, 8), cm, 0, .45, 0, ch);
  mesh(RB(.6, .08, .55, .03), M(0x2f8be0), 0, 0, 0, ch); mesh(RB(.6, .55, .07, .03), M(0x2f8be0), 0, .28, -.27, ch);
}
waterMat.uniforms.uA = { value: .82 };
waterMat.fragmentShader = waterMat.fragmentShader.replace('uniform float uT;', 'uniform float uT; uniform float uA;').replace('gl_FragColor=vec4(col,.82);', 'gl_FragColor=vec4(col,uA);');
waterMat.needsUpdate = true;

// ---------- SET: Pilates ----------
const PIL = new THREE.Group(); PIL.position.set(-120, 0, 0); scene.add(PIL);
lights(PIL, { sky: 0xfff8ec, ground: 0xb79a78, hi: 1.1, dir: 0xfff1da, di: 2.3, pos: [-4, 8, 6] });
{
  mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), M(0xffffff, { map: woodTex('#b98455', [5, 5]), roughness: .55 }), 0, 0, 0, PIL, false);
  mesh(new THREE.PlaneGeometry(16, 7), M(0xf6f4ef), 0, 3.5, -3.2, PIL, false);
  for (let i = 0; i < 4; i++) mesh(BX(2.4, 2.6, .06), M(0xffffff, { emissive: 0xe4f6dc, emissiveIntensity: 1.0 }), -4.5 + i * 3, 2.4, -3.15, PIL, false);
  for (let i = 0; i < 3; i++) mesh(BX(.4, 7, .4), M(0xffffff), -3 + i * 3, 3.5, -2.6, PIL);
  const wood = M(0xffffff, { map: woodTex('#9c6a3c') });
  for (const [x, z] of [[-2.2, -.8], [1.2, -.8], [-2.2, 1.4], [1.2, 1.4]]) {
    const r = new THREE.Group(); r.position.set(x, 0, z); PIL.add(r);
    mesh(BX(2.6, .18, .8), wood, 0, .45, 0, r);
    for (const [lx, lz] of [[-1.2, -.35], [1.2, -.35], [-1.2, .35], [1.2, .35]]) mesh(BX(.1, .45, .1), wood, lx, .22, lz, r);
    mesh(RB(1.0, .12, .7, .04), M(0x2b8a5a), -.3, .6, 0, r); mesh(new THREE.CylinderGeometry(.04, .04, .8, 8), M(0xcfd4da, { metalness: .8 }), 1.15, .8, 0, r).rotation.x = Math.PI / 2;
  }
  const bar = mesh(new THREE.CylinderGeometry(.5, .5, .8, 24, 1, false, 0, Math.PI), wood, 3.2, .5, -1.0, PIL); bar.rotation.z = Math.PI / 2;
  mesh(new THREE.SphereGeometry(.18, 16, 12), M(0xffd23f), -4.2, 3.8, -2.9, PIL);
}
// ---------- SET: Studio Fitness ----------
const FIT = new THREE.Group(); FIT.position.set(240, 0, 0); scene.add(FIT);
lights(FIT, { sky: 0xffffff, ground: 0x777777, hi: 1.05, dir: 0xffffff, di: 2.2, pos: [3, 8, 6] });
const fitWall = ctex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(180,180,180,.5)'; g.lineWidth = 2;
  for (let y = 0; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 26 % 2) * 40; x < w; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); } }
  g.fillStyle = '#1d3a8a'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.fillText('STUDIO FITNESS', w / 2, 250);
  g.fillStyle = '#2a6fd6'; g.fillRect(w / 2 - 70, 140, 140, 22); g.beginPath(); g.arc(w / 2 - 80, 151, 30, 0, 7); g.arc(w / 2 + 80, 151, 30, 0, 7); g.fill();
  g.font = 'italic 600 26px sans-serif'; g.fillText('Fisio Aquática', w / 2, 290);
  g.fillStyle = '#2a4a9a'; g.font = '800 32px sans-serif';
  [['FUNCIONAL', 820, 190], ['FORÇA', 200, 330], ['MOVIMENTO', 180, 160], ['BEM-ESTAR', 850, 80], ['CARDIO', 920, 300], ['RESISTÊNCIA', 830, 410], ['SAÚDE', 120, 60]].forEach(([s, x, y]) => g.fillText(s, x, y));
});
{
  mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), M(0x2a2c31, { roughness: .4 }), 0, 0, 0, FIT, false);
  mesh(new THREE.PlaneGeometry(9, 4.5), M(0xffffff, { map: fitWall }), 0, 2.25, -3, FIT, false);
  mesh(BX(9, .9, .6), M(0xfafafa), 0, .45, -2.7, FIT);
  for (let i = 0; i < 6; i++) mesh(BX(.02, .8, .02), M(0xcccccc), -3.75 + i * 1.5, .45, -2.39, FIT);
  mesh(new THREE.SphereGeometry(.42, 32, 16), M(0xc9a25a, { metalness: .8, roughness: .35 }), 2.9, 1.32, -2.7, FIT);
  mesh(new THREE.SphereGeometry(.45, 32, 16), M(0x6fd06a, { roughness: .5 }), 3.6, .45, -1.6, FIT);
  for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(.12, .3, 16), M(i % 2 ? 0xff8c3a : 0x2f6fe0), -2.4 + i * .8, .15, -.4, FIT);
  for (const x of [-3.4, -3.0]) { const p = mesh(new THREE.CylinderGeometry(.32, .32, .07, 24), M(0x111111), x, .5, -1.9, FIT); p.rotation.x = Math.PI / 2; }
  mesh(BX(.05, 1.6, .05), M(0x111111), -1.2, 3.2, -2.2, FIT); mesh(RB(.18, .3, .08, .03), M(0x2fbf4a), -1.2, 2.3, -2.2, FIT);
}
// ---------- SET: Vestiário adaptado ----------
const VEST = new THREE.Group(); VEST.position.set(300, 0, 0); scene.add(VEST);
lights(VEST, { sky: 0xffffff, ground: 0xaab4bd, hi: 1.15, dir: 0xffffff, di: 1.8, pos: [2, 8, 6] });
const louver = ctex(256, 512, (g, w, h) => { g.fillStyle = '#c9ced4'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 18) { g.fillStyle = '#e9edf0'; g.fillRect(8, y, w - 16, 9); g.fillStyle = '#9aa3ad'; g.fillRect(8, y + 9, w - 16, 3); } });
{
  mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), M(0xeef0f2, { roughness: .35 }), 0, 0, 0, VEST, false);
  mesh(new THREE.PlaneGeometry(16, 7), M(0xf7f7f7), 0, 3.5, -3, VEST, false);
  mesh(BX(9, .5, .05), M(0xffffff, { map: tileTex }), 0, 3.0, -2.96, VEST, false);
  for (let i = 0; i < 4; i++) {
    const x = -2.4 + i * 1.6;
    mesh(BX(1.2, 2.3, .06), i % 2 ? M(0xffffff, { map: louver, metalness: .5, roughness: .35 }) : M(0x17191d, { roughness: .15, metalness: .3 }), x, 1.3, -2.2, VEST);
    mesh(BX(.08, 2.5, 1.2), M(0xd5dade, { metalness: .5 }), x + .8, 1.3, -2.7, VEST);
  }
  mesh(new THREE.TorusGeometry(.3, .03, 8, 24, Math.PI), M(0xdfe4ea, { metalness: .9 }), -3.6, 1.0, -2.95, VEST);
  const ch = new THREE.Group(); ch.position.set(3.4, 0, -1.2); VEST.add(ch);
  for (const [lx, lz] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) mesh(new THREE.CylinderGeometry(.025, .025, .55, 8), M(0x333333), lx, .3, lz, ch);
  mesh(RB(.6, .06, .6, .03), M(0x2a2a2a), 0, .58, 0, ch); mesh(RB(.6, .6, .05, .02), M(0x2a2a2a), 0, .9, -.3, ch);
  for (let i = 0; i < 2; i++) mesh(new THREE.CylinderGeometry(.08, .08, .02, 16), M(0x777777), 0, .0, 0, ch);
}
// ---------- SET: fachada ----------
const FACH = new THREE.Group(); FACH.position.set(360, 0, 0); scene.add(FACH);
lights(FACH, { sky: 0xdff1ff, ground: 0x9a9a9a, hi: 1.1, dir: 0xfff2dc, di: 2.6, pos: [-6, 10, 8], shadowBox: 12 });
{
  mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), M(0x8d9096, { roughness: .9 }), 0, 0, 0, FACH, false);
  mesh(BX(30, .12, 3), M(0xd9d6cf), 0, .06, 1.2, FACH);
  mesh(BX(8, 4.2, 4), M(0xf4f4f2), 0, 2.1, -3, FACH);
  mesh(BX(8.4, .5, 4.4), M(0xe6e6e3), 0, 4.45, -3, FACH);
  mesh(BX(5, 1.8, .1), M(0xffffff, { map: woodTex('#c9a27a', [4, 2]) }), -.8, 1.0, -.95, FACH);
  for (let i = 0; i < 4; i++) mesh(BX(1.0, .9, .08), M(0x9fc3d6, { roughness: .1, metalness: .3 }), -2.4 + i * 1.15, 2.85, -.95, FACH);
  mesh(BX(2.2, 4.2, .12), M(0xffffff, { map: tileTex }), 3.4, 2.1, -.98, FACH);
  mesh(new THREE.PlaneGeometry(2.4, 2.4 * 885 / 1271), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true }), -.8, 3.9, -.9, FACH, false);
}

// ---------- AQUINHO ----------
function makeAquinho() {
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = .55; root.add(body);
  // perfil de gota (lathe) com a ponta curvada para trás/esquerda
  const pts = []; const N = 40;
  for (let i = 0; i <= N; i++) { const t = i / N; const y = -.05 + t * 1.55; let r; if (t < .42) r = Math.sin(Math.acos(1 - t / .42)) * .58; else r = .58 * Math.pow(Math.max(0, 1 - (t - .42) / .58), 1.35); pts.push(new THREE.Vector2(Math.max(r, .001), y)); }
  const lg = new THREE.LatheGeometry(pts, 64);
  const pos = lg.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y > .65) { const k = (y - .65) / .85; pos.setX(i, pos.getX(i) - .35 * k * k); pos.setZ(i, pos.getZ(i) - .12 * k * k); } } lg.computeVertexNormals();
  const tex = ctex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#1f63d8'); gr.addColorStop(1, '#3d8cf2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // lado esquerdo azul-marinho com faixa branca (u ~ .55-.95 = costas/esquerda)
    g.fillStyle = '#123c9c'; g.beginPath(); g.moveTo(w * .95, 0); g.lineTo(w * .62, 0); for (let y = 0; y <= h; y += 8) g.lineTo(w * (.6 - .08 * Math.sin(y / h * Math.PI)), y); g.lineTo(w * .95, h); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 22; g.beginPath(); for (let y = 0; y <= h; y += 8) g.lineTo(w * (.6 - .08 * Math.sin(y / h * Math.PI)) - 6, y); g.stroke();
    // sorriso branco na parte de baixo da frente (u perto de 0/1)
    g.lineWidth = 16; g.beginPath(); g.moveTo(w * .9, h * .14); g.quadraticCurveTo(w * 1.0, h * .07, w * 1.0, h * .07); g.stroke();
    g.beginPath(); g.moveTo(0, h * .07); g.quadraticCurveTo(w * .1, h * .06, w * .2, h * .16); g.stroke();
  });
  tex.wrapS = THREE.RepeatWrapping; tex.flipY = false;
  const bm = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .22, clearcoat: .8, clearcoatRoughness: .2 });
  const drop = mesh(lg, bm, 0, 0, 0, body); drop.rotation.y = 0;
  // rosto
  const fc = faceCanvas(); const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const face = mesh(new THREE.SphereGeometry(.585, 40, 20, Math.PI / 2 - .75, 1.5, Math.PI / 2 - .5, 1.0), new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: .4 }), 0, .4, 0, body, false);
  const navy = M(0x15308a, { roughness: .5 }), glove = M(0xffffff, { roughness: .5 }), shoe = M(0x2f6fe0, { roughness: .45 }), sole = M(0xffffff);
  function arm(s) { const a = new THREE.Group(); a.position.set(s * .5, .42, 0); body.add(a); mesh(new THREE.CapsuleGeometry(.075, .34, 6, 12), navy, s * .0, -.2, 0, a); const h = new THREE.Group(); h.position.set(0, -.45, 0); a.add(h); mesh(new THREE.SphereGeometry(.13, 18, 12), glove, 0, 0, 0, h).scale.set(1, .9, .9); const th = mesh(new THREE.CapsuleGeometry(.04, .1, 4, 8), glove, s * .02, .1, .08, h); th.rotation.x = -.4; a.userData.hand = h; a.userData.thumb = th; return a; }
  const armL = arm(-1), armR = arm(1);
  function leg(s) { const l = new THREE.Group(); l.position.set(s * .2, .02, 0); body.add(l); mesh(new THREE.CapsuleGeometry(.08, .26, 6, 12), navy, 0, -.2, 0, l); const f = mesh(RB(.24, .13, .36, .06), shoe, 0, -.46, .06, l); mesh(RB(.25, .05, .37, .02), sole, 0, -.53, .06, l); return l; }
  const legL = leg(-1), legR = leg(1);
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const A = { root, body, armL, armR, legL, legR, face: { mouth: 0, blink: 0 } };
  A.updateFace = () => {
    const g = fc.getContext('2d'); g.clearRect(0, 0, 256, 256);
    const eh = 52 * (1 - (A.face.blink || 0) * .9);
    for (const x of [92, 166]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 92, 25, Math.max(4, eh / 2 + 4), 0, 0, 7); g.fill(); g.strokeStyle = '#0d1f5c'; g.lineWidth = 4; g.stroke(); if (eh > 12) { g.fillStyle = '#0d1f5c'; g.beginPath(); g.ellipse(x + 2, 96, 15, eh / 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, 88, 5, 0, 7); g.fill(); } }
    g.strokeStyle = '#0d1f5c'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(92, 70, 24, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); g.beginPath(); g.arc(166, 70, 24, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke();
    const m = A.face.mouth;
    g.fillStyle = '#0d1f5c'; g.beginPath(); g.moveTo(84, 150); g.quadraticCurveTo(129, 160 + 50 * (.55 + m), 174, 150); g.quadraticCurveTo(129, 160 + 10 * m, 84, 150); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(92, 152); g.quadraticCurveTo(129, 164, 166, 152); g.lineTo(162, 160); g.quadraticCurveTo(129, 170, 96, 160); g.fill();
    g.fillStyle = '#ff6f8a'; g.beginPath(); g.ellipse(129, 172 + 18 * m, 20, 7 + 6 * m, 0, 0, 7); g.fill();
    ft.needsUpdate = true;
  };
  A.pose = (p = {}) => {
    const w = p.walk || 0, ph = p.phase || 0;
    legL.rotation.x = Math.sin(ph) * .6 * w; legR.rotation.x = -Math.sin(ph) * .6 * w;
    armL.rotation.set(-Math.sin(ph) * .5 * w + (p.aLx || 0), 0, -.25 + (p.aLz || 0));
    armR.rotation.set(Math.sin(ph) * .5 * w + (p.aRx || 0), 0, .25 + (p.aRz || 0));
    const sq = p.squash || 0; body.scale.set(1 + sq * .25, 1 - sq * .3, 1 + sq * .25);
    body.position.y = .55 + Math.abs(Math.sin(ph)) * .08 * w + (p.hop || 0);
    body.rotation.set(p.tiltX || 0, p.turn || 0, p.tilt || 0);
  };
  A.updateFace();
  return A;
}
const AQ = makeAquinho(); scene.add(AQ.root);

// joelho para a paciente (perna com dobra)
function addKnees(ch) {
  for (const L of [ch.legL, ch.legR]) {
    const kids = L.children.slice(); kids.forEach(k => L.remove(k));
    mesh(RB(.3, .43, .32, .05), ch.o ? M(ch.o.pants) : M(0x333333), 0, -.215, 0, L);
    const knee = new THREE.Group(); knee.position.y = -.43; L.add(knee); L.userData.knee = knee;
    mesh(RB(.28, .43, .3, .05), M(ch.o.pants), 0, -.215, 0, knee);
    mesh(RB(.31, .14, .4, .05), ch.shoeM, 0, -.48, .04, knee);
  }
}
addKnees(pac);
pac.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

const SPL = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.05 + Math.random() * .05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, toneMapped: false })); s.userData.v = V((Math.random() - .5) * 3, 2 + Math.random() * 3, (Math.random() - .5) * 3); POOL.add(s); SPL.push(s); }
const BUB = []; for (let i = 0; i < 50; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.04 + Math.random() * .05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7, roughness: .1 })); b.userData.p = V(-5 + Math.random() * 10, 0, -4.4 + Math.random() * 3.6); b.userData.o = Math.random(); POOL.add(b); BUB.push(b); }
const STEAM = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.userData.p = V(-5 + Math.random() * 10, -.1, -4.4 + Math.random() * 3.6); s.userData.o = Math.random(); POOL.add(s); STEAM.push(s); }

Object.assign(SETS, { PIL, FIT, VEST, FACH });

// ---------- UI ----------
document.getElementById('namecard').innerHTML = '<div class="av" style="background:#2f6fe0"><img src="assets/logo_branco.png"></div><div><h3>Aquinho</h3><p>mascote da Fisio Aquática</p><small>Piscina aquecida · Setor Marista, Goiânia</small></div>';
const chipsEl = document.getElementById('chips');
const CHIPS = [['MAIS LEVE', 14.4], ['CIRCULAÇÃO', 18.7], ['AQUECIDA', 22.2], ['OZÔNIO', 27.2], ['AVALIAÇÃO', 34.7]];
CHIPS.forEach(([n]) => { const d = document.createElement('div'); d.className = 'chip'; d.innerHTML = `<b></b>${n}`; chipsEl.appendChild(d); });
const BADGES = [
  [8.75, 14.45, '1', '#2fbf4a', '✓', 'O CORPO FICA MAIS LEVE', '#2fbf4a'],
  [14.5, 18.8, '2', '#2fbf4a', '✓', 'AJUDA A CIRCULAÇÃO', '#2fbf4a'],
  [18.85, 22.3, '3', '#2fbf4a', '✓', 'ÁGUA AQUECIDA', '#2fbf4a'],
  [22.35, 27.3, 'E O CLORO?', '#2a6fd6', '✓', 'OZÔNIO + MÍNIMO DE CLORO', '#2a6fd6'],
  [27.35, 30.2, 'ACESSIBILIDADE', '#2a6fd6', '✓', 'ELEVADOR HIDRÁULICO', '#2a6fd6'],
  [30.25, 34.85, 'ANTES DE TUDO', '#2a6fd6', '✓', 'AVALIAÇÃO INDIVIDUAL', '#2a6fd6'],
  [34.9, 39.2, 'TUDO NO MESMO LUGAR', '#2a6fd6', '✓', 'SETOR MARISTA', '#2a6fd6'],
];
const CH = []; { let cur = [];
  WORDS.forEach((w, i) => { cur.push(w); const end = /[.,!?:]$/.test(w[2]) || /\.\.\.$/.test(w[2]); const nxt = WORDS[i + 1]; const short = nxt && nxt[2].length <= 2 && cur.length < 3;
    if (end || (cur.length >= 2 && !short) || !nxt || (nxt && nxt[0] - w[1] > .35)) { CH.push(cur); cur = []; } }); }
const fx = document.getElementById('fx').getContext('2d');
function setBadge(t) {
  const el = document.getElementById('badge'); const b = BADGES.find(b => t >= b[0] && t < b[1]);
  if (!b) { el.style.opacity = 0; return; }
  const k = eob(seg(t, b[0], b[0] + .35)); const out = seg(t, b[1] - .15, b[1]);
  el.style.opacity = 1 - out; el.style.transform = `translateX(-50%) scale(${.4 + .6 * k - .2 * out}) rotate(${(1 - k) * -6 + (b[0] * 7 % 3 - 1.5)}deg)`;
  document.getElementById('btag').textContent = b[2]; document.getElementById('btag').style.background = b[3];
  document.getElementById('bico').textContent = b[4]; document.getElementById('bico').style.background = b[3];
  document.getElementById('btxt').textContent = b[5]; document.getElementById('bpill').style.borderColor = b[6];
}
function setChips(t) { [...chipsEl.children].forEach((c, i) => { const on = t >= CHIPS[i][1]; c.className = 'chip' + (on ? ' on' : ''); c.querySelector('b').textContent = on ? '✓' : ''; c.style.transform = on ? `scale(${1 + .18 * Math.sin(Math.PI * seg(t, CHIPS[i][1], CHIPS[i][1] + .3))})` : ''; }); }
function setTitle(t) {
  const el = document.getElementById('title');
  if (t < 4.45) { const k = eob(seg(t, .05, .4)), k2 = eob(seg(t, 2.64, 2.95)), out = seg(t, 4.2, 4.45); el.style.opacity = 1 - out; el.style.transform = `scale(${.6 + .4 * k})`; el.innerHTML = `<div class="l1">JOELHO OPERADO<br>NÃO DOBRA?</div>` + (t > 2.64 ? `<div class="l2" style="transform:rotate(-2deg) scale(${k2})">DENTRO D'ÁGUA DOBRA!</div>` : ''); }
  else if (t >= 39.25) { const k = eob(seg(t, 39.25, 39.6)); el.style.opacity = 1; el.style.transform = `translateY(120px) scale(${.5 + .5 * k})`; el.innerHTML = `<div class="l1">COMENTA</div><div class="l2" style="font-size:110px">PISCINA</div><div class="endsub">e o Aquinho te manda como<br>funciona a avaliação 💧</div>`; }
  else el.style.opacity = 0;
}
function setCaption(t) {
  const el = document.getElementById('cap'); if (t >= 39.25 || t < 4.45) { el.innerHTML = ''; return; }
  let ci = -1; for (let i = 0; i < CH.length; i++) { if (t >= CH[i][0][0] - .06) ci = i; }
  if (ci < 0) { el.innerHTML = ''; return; }
  const c = CH[ci]; const last = c[c.length - 1]; if (t > last[1] + .5 && (!CH[ci + 1] || t < CH[ci + 1][0][0] - .06)) { el.innerHTML = ''; return; }
  const pop = eob(seg(t, c[0][0] - .06, c[0][0] + .12)); el.style.transform = `scale(${.82 + .18 * pop})`;
  el.innerHTML = c.map((w, j) => { const st = t < w[0] ? 'up' : (j === c.length - 1 || t < c[j + 1][0]) ? 'now' : 'done'; return `<span class="${st}">${w[2].replace(/[,:]$/, '').replace('...', '…')}</span>`; }).join(' ');
}
function setCards(t) {
  const nc = document.getElementById('namecard'); const kn = eob(seg(t, 5.5, 5.85)), on = seg(t, 8.3, 8.6);
  nc.style.opacity = t > 5.5 && t < 8.6 ? 1 - on : 0; nc.style.transform = `scale(${.5 + .5 * kn}) rotate(${-2 + 2 * kn}deg)`;
  document.getElementById('cal').style.opacity = 0;
}
function wpos(ch, v) { ch.root.updateMatrixWorld(true); return ch.root.localToWorld(v); }
function proj(v) { const p = v.clone().project(cam); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; }
function setBubbles(t) {
  const el = document.getElementById('bubs'); let html = '';
  const L = [[12.0, 14.4, 'MENOS IMPACTO', '#ffd23f'], [20.3, 22.2, '🔥 AQUECIDA', '#ffd23f'], [32.5, 34.8, 'HORA MARCADA', '#bff2a9']];
  for (const [a, b, txt, col] of L) { if (t < a || t >= b) continue; const k = eob(seg(t, a, a + .3)); html += `<div class="bub" style="left:540px;top:1180px;background:${col};transform:translate(-50%,-50%) scale(${k}) rotate(-3deg)">${txt}</div>`; }
  el.innerHTML = html;
}
function confetti(t, t0, t1, n, seed, drops) {
  if (t < t0 || t > t1) return; const r = rng(seed); const cols = ['#ffd23f', '#2fbf4a', '#2a6fd6', '#ff5fa2', '#5fe3ff', '#ff8c3a'];
  for (let i = 0; i < n; i++) { const x0 = r() * W, d = r() * 1.2, sp = 500 + r() * 600, rot = r() * 6, c = cols[i % cols.length]; const lt = t - t0 - d; if (lt < 0) continue; const y = -60 + lt * sp; if (y > H + 60) continue; const x = x0 + Math.sin(lt * 3 + i) * 40;
    fx.save(); fx.translate(x, y); fx.rotate(rot + lt * 5); if (drops) { fx.fillStyle = 'rgba(80,190,255,.9)'; fx.beginPath(); fx.moveTo(0, -18); fx.quadraticCurveTo(14, 4, 0, 12); fx.quadraticCurveTo(-14, 4, 0, -18); fx.fill(); } else { fx.fillStyle = c; fx.fillRect(-9, -5, 18, 10); } fx.restore(); }
}

// ---------- direção ----------
function show(name) { for (const k in SETS) SETS[k].visible = k === name; }
function place(o, set, x, y, z, ry = 0) { o.position.set(set.position.x + x, y, set.position.z + z); o.rotation.set(0, ry, 0); }
function camAt(set, p, l) { cam.position.set(set.position.x + p.x, p.y, set.position.z + p.z); cam.lookAt(set.position.x + l.x, l.y, set.position.z + l.z); }
let T = 0;
function shake(k) { cam.position.x += Math.sin(T * 61) * k; cam.position.y += Math.cos(T * 53) * k; }
function talkA(t) { const i = Math.min(MOUTH.length - 1, Math.floor(t * FPS)); AQ.face.mouth = MOUTH[i] > .1 ? MOUTH[i] : 0; }
function blinkA(t) { const p = t % 2.9; AQ.face.blink = p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }
function blink(ch, t, off = 0) { const p = (t + off) % 3.1; ch.face.blink = p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }
const ringPulse = (t, period = .22) => (t % period) / period;
function knee(ch, a, b = a) { ch.legL.userData.knee.rotation.x = a; ch.legR.userData.knee.rotation.x = b; }

function update(t) {
  T = t; scene.background = skyTex; luiz.root.visible = false; pac.root.visible = true; AQ.root.visible = true;
  pac.face = { mouth: 0, blink: 0, pain: false, happy: false }; luiz.face = { mouth: 0, blink: 0, happy: true };
  RINGS.forEach(r => r.material.opacity = 0); SPL.forEach(s => s.visible = false); BUB.forEach(b => b.visible = false); STEAM.forEach(s => s.material.opacity = 0);
  OFF.userData.fan.rotation.y = t * 3; waterMat.uniforms.uT.value = t; waterMat.uniforms.uA.value = .78;
  POOL.userData.noodles.forEach((n, i) => n.position.y = -.08 + Math.sin(t * 2 + i) * .03);
  EARM.userData.chair.position.y = -.9; knee(pac, 0); pac.shoeM.color.set(pac.o.shoes);
  talkA(t); blinkA(t); cam.fov = 42;
  const flash = document.getElementById('flash'); flash.style.opacity = 0;
  const PZ = -2.6;

  if (t < 2.64) { // GANCHO: joelho trava no chão + Aquinho caindo do céu
    show('POOL'); place(pac.root, POOL, 1.0, 0, .9, -.5); pac.shoeM.color.set(pac.o.skin);
    const tr = Math.sin(t * 40) * .04; pac.legR.rotation.x = -.35; knee(pac, 0, .45 + tr); pac.face.pain = true; pac.pose({ armLz: -.25, armRz: .25 }); pac.legR.rotation.x = -.35; blink(pac, t);
    const kp = wpos(pac, V(.18, .55, .1)); RINGS.slice(0, 3).forEach((r, i) => { const p = ringPulse(t + i * .15, .45); r.position.copy(kp); r.rotation.x = Math.PI / 2; r.scale.setScalar(.12 + p * .4); r.material.color.set(0xff3b3b); r.material.opacity = .9 * (1 - p); });
    const f = seg(t, .4, 2.64); place(AQ.root, POOL, -1.3, lerp(9, -.2, f * f), -2.3, .4); AQ.pose({ aLz: -1.2, aRz: 1.2, squash: -.15 * f }); AQ.face.mouth = .6;
    const k = eio(seg(t, 0, 2.64)); camAt(POOL, V(lerp(2.6, 2.2, k), lerp(1.4, 1.8, k), lerp(4.4, 4.9, k)), V(lerp(.8, .2, k), lerp(1.0, 1.3, k), -.6));
  } else if (t < 4.45) { // splash + dentro d'água dobra
    show('POOL'); waterMat.uniforms.uA.value = .45;
    place(pac.root, POOL, .6, -1.22, PZ + .6, -.4); pac.shoeM.color.set(pac.o.skin); pac.face.happy = true; blink(pac, t);
    const b = .5 + .5 * Math.sin((t - 2.64) * 4.2); pac.pose({ armLz: -.6, armRz: .6 }); pac.legR.rotation.x = -.9 * b; knee(pac, 0, 1.7 * b);
    AQ.root.visible = t < 3.0; place(AQ.root, POOL, -1.3, -.2 - (t - 2.64) * 2, -2.3); AQ.pose({ aLz: -1.2, aRz: 1.2 });
    const sp = t - 2.64; SPL.forEach((s, i) => { s.visible = sp < 1.3; const v = s.userData.v; s.position.set(-1.3 + v.x * sp, -.1 + v.y * sp - 4.9 * sp * sp, -2.3 + v.z * sp); s.material.opacity = 1 - sp / 1.3; });
    RINGS.forEach((r, i) => { const p = clamp(sp * 1.2 - i * .12); r.position.set(POOL.position.x - 1.3, -.1, -2.3); r.rotation.x = Math.PI / 2; r.scale.setScalar(.2 + p * 2.6); r.material.color.set(0xffffff); r.material.opacity = p > 0 && p < 1 ? .8 * (1 - p) : 0; });
    const k = eio(seg(t, 2.64, 4.45)); camAt(POOL, V(lerp(2.8, 2.4, k), lerp(1.1, .8, k), lerp(3.2, 2.8, k)), V(.5, -.6, PZ + .5)); if (sp < .4) shake(.05 * (1 - sp / .4));
  } else if (t < 8.7) { // Aquinho se apresenta
    show('POOL'); pac.root.visible = false;
    const pop = eob(seg(t, 4.45, 5.0)); place(AQ.root, POOL, -.4, lerp(-1.2, 0, pop), .4, .15);
    AQ.pose({ aRz: 2.2 + Math.sin(t * 9) * .35, hop: Math.abs(Math.sin(t * 3)) * .05, squash: (1 - pop) * .2 });
    if (t > 7.1) AQ.pose({ aRz: lerp(1.2, .3, seg(t, 7.1, 7.5)), aRx: -1.0, walk: .4, phase: t * 8 });
    const k = eio(seg(t, 4.45, 8.7)); camAt(POOL, V(lerp(-.1, .1, k), lerp(1.4, 1.5, k), lerp(4.4, 3.7, k)), V(-.4, 1.05, .3));
  } else if (t < 14.5) { // 1: corpo mais leve
    show('POOL'); waterMat.uniforms.uA.value = .5;
    const w = seg(t, 8.7, 14.5); place(pac.root, POOL, lerp(-3.5, 1.5, w), -1.22, PZ + .2, Math.PI / 2); pac.shoeM.color.set(pac.o.skin);
    pac.pose({ walk: .7, phase: t * 5, armLz: -.5, armRz: .5 }); pac.face.happy = true; blink(pac, t, .3);
    place(AQ.root, POOL, lerp(-3.0, 2.0, w), 0, .5, Math.PI / 2 - .6); AQ.pose({ walk: 1, phase: t * 9, aRz: 1.4, aRx: -.4 });
    const k = eio(w); camAt(POOL, V(lerp(-2.2, 2.4, k), 2.4, 5.6), V(lerp(-2.6, 1.6, k), .1, -1.4));
  } else if (t < 18.8) { // 2: circulação (close na perna)
    show('POOL'); waterMat.uniforms.uA.value = .4;
    place(pac.root, POOL, .2, -1.22, PZ + .4, .3); pac.shoeM.color.set(pac.o.skin); pac.pose({ walk: .35, phase: t * 3, armLz: -.6, armRz: .6 });
    AQ.root.visible = true; place(AQ.root, POOL, -1.6, 0, .1, .6); AQ.pose({ aLz: -1.6, aLx: -.6 });
    const lp = wpos(pac, V(.18, .5, 0)); RINGS.forEach((r, i) => { const p = ringPulse(t + i * .12, .7); r.position.copy(lp); r.position.y += (i % 3) * .25 - .2; r.rotation.x = Math.PI / 2; r.scale.setScalar(.25 + p * .35); r.material.color.set(0x5fe3ff); r.material.opacity = .85 * (1 - p); });
    const k = eio(seg(t, 14.5, 18.8)); camAt(POOL, V(lerp(2.6, 2.2, k), lerp(.9, .6, k), lerp(3.4, 2.9, k)), V(.25, -.5, PZ + .4));
  } else if (t < 22.3) { // 3: água aquecida (vapor)
    show('POOL'); place(pac.root, POOL, -.6, -1.22, PZ - .2, .5); pac.shoeM.color.set(pac.o.skin); pac.pose({ armLz: -1.2, armRz: 1.2 }); pac.face.happy = true; blink(pac, t);
    place(AQ.root, POOL, 1.0, 0, .3, -.4); AQ.pose({ aRz: 2.4, aLz: -2.4, hop: Math.abs(Math.sin(t * 5)) * .08 });
    STEAM.forEach(s => { const u = (t * .25 + s.userData.o) % 1; s.position.copy(s.userData.p); s.position.y = -.1 + u * 2.2; s.scale.setScalar(.5 + u * 1.6); s.material.opacity = .22 * Math.sin(Math.PI * u); });
    const k = eio(seg(t, 18.8, 22.3)); camAt(POOL, V(lerp(.6, .2, k), lerp(2.6, 2.2, k), lerp(5.6, 4.8, k)), V(0, .6, -1.6));
  } else if (t < 27.3) { // E o cloro? ozônio
    show('POOL'); pac.root.visible = false;
    place(AQ.root, POOL, 0, 0, .3, .1); const q = t < 23.3; AQ.pose(q ? { aRz: .8, aRx: -1.6, tilt: Math.sin(t * 6) * .08 } : { aRz: 2.4, aLz: -2.4, hop: Math.abs(Math.sin(t * 6)) * .06 });
    BUB.forEach(b => { b.visible = t > 23.4; const u = (t * .5 + b.userData.o) % 1; b.position.copy(b.userData.p); b.position.y = -1.2 + u * 1.15; });
    const k = eio(seg(t, 22.3, 27.3)); camAt(POOL, V(lerp(.3, .2, k), lerp(1.5, 1.9, k), lerp(3.4, 5.0, k)), V(0, lerp(1.0, .3, k), lerp(.3, -1.2, k)));
  } else if (t < 30.2) { // elevador
    show('POOL'); const d = eio(seg(t, 27.6, 29.9)); EARM.userData.chair.position.y = lerp(-.9, -2.2, d);
    const cw = new THREE.Vector3(); EARM.userData.chair.getWorldPosition(cw); pac.root.position.set(cw.x, cw.y - .5, cw.z + .05); pac.root.rotation.set(0, Math.PI, 0); pac.shoeM.color.set(pac.o.skin);
    pac.pose({ sit: 1, armLz: -.15, armRz: .15 }); pac.face.happy = true; blink(pac, t);
    place(AQ.root, POOL, -3.6, 0, .5, -.7); AQ.pose({ aLz: -1.4, aLx: -.8 });
    const k = eio(seg(t, 27.3, 30.2)); camAt(POOL, V(lerp(-3.4, -3.8, k), lerp(2.2, 1.8, k), lerp(4.8, 4.2, k)), V(-5.6, lerp(.9, .1, k), -1.2));
  } else if (t < 34.85) { // avaliação (consultório)
    show('ROOM'); luiz.root.visible = true; place(luiz.root, ROOM, .5, 0, .3, -.4); luiz.pose({ armRx: -1.1, armLx: -.6 }); blink(luiz, t); luiz.face.happy = true;
    place(pac.root, ROOM, -.6, 0, .9, .6); pac.root.position.y = .45; pac.pose({ sit: 1 }); blink(pac, t, .4); pac.face.happy = true;
    APP.position.set(DEV.position.x + .3, 1.05, DEV.position.z + .1); drawScreen(0, false);
    place(AQ.root, ROOM, -1.7, 0, 1.9, .5); AQ.pose({ aRz: 1.6, aRx: -.4, hop: Math.abs(Math.sin(t * 4)) * .04 });
    const k = eio(seg(t, 30.2, 34.85)); camAt(ROOM, V(lerp(2.4, 2.0, k), lerp(2.4, 2.2, k), lerp(6.0, 5.2, k)), V(.2, 1.2, .6));
  } else if (t < 39.25) { // montagem: Pilates, academia, vestiário, fachada
    pac.root.visible = false; const lt = t - 34.85;
    const sh = t < 35.9 ? 'PIL' : t < 36.7 ? 'FIT' : t < 38.0 ? 'VEST' : 'FACH';
    show(sh); const S = SETS[sh];
    const hop = Math.abs(Math.sin(t * 7)) * .25;
    if (sh === 'FACH') { place(AQ.root, S, -.8, 0, 1.0, 0); AQ.pose({ aRz: 2.4, aLz: -2.4, hop }); const k = eio(seg(t, 38.0, 39.25)); camAt(S, V(lerp(1.5, .8, k), lerp(1.4, 2.2, k), lerp(7.5, 8.5, k)), V(-.4, lerp(1.6, 2.6, k), -1)); }
    else { place(AQ.root, S, 0, 0, .4, 0); AQ.pose({ aRz: 2.2 + Math.sin(t * 10) * .3, hop, walk: .3, phase: t * 10 }); const k = eio(seg(t % 1, 0, 1)); camAt(S, V(lerp(.8, .3, k), 2.2, lerp(5.6, 5.0, k)), V(0, 1.5, -1.2)); }
  } else { // CTA: recepção de madeira
    show('OFF'); pac.root.visible = false; place(AQ.root, OFF, -1.2, 0, .6, 0);
    AQ.pose({ aRz: 1.3, aRx: -.9, aLz: -.4, hop: Math.abs(Math.sin(t * 4)) * .06 });
    const k = eio(seg(t, 39.25, 43.6)); camAt(OFF, V(-1.4, lerp(2.4, 2.3, k), lerp(6.4, 5.4, k)), V(-1.2, 2.35, -1.2));
  }
  AQ.updateFace(); pac.updateFace(); luiz.updateFace();
}

window.renderAt = (t) => {
  update(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  fx.clearRect(0, 0, W, H);
  confetti(t, 0, 2.6, 34, 2, true); confetti(t, 39.3, 43.6, 120, 5, false);
  setBadge(t); setChips(t); setTitle(t); setCaption(t); setCards(t); setBubbles(t);
  renderer.render(scene, cam); return true;
};
await document.fonts.ready;
window.TOTAL = TOTAL; window.ready = true;
