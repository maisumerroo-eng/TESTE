// ---------- AQUINHO (modelo fofo, fiel ao mascote) ----------
function makeAquinho() {
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.y = .55; root.add(body);
  const C = .57, R = .62, Y1 = C + .15, YT = 1.6, R1 = Math.sqrt(R * R - .15 * .15);
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const y = -.05 + (YT + .05) * i / 60; let r;
    if (y <= Y1) r = Math.sqrt(Math.max(0, R * R - (y - C) * (y - C)));
    else { const s = Math.min(1, (y - Y1) / (YT - Y1)); r = R1 * Math.pow(Math.max(0, 1 - s), 1.7) * (1 + .25 * s * (1 - s)); }
    pts.push(new THREE.Vector2(Math.max(r, .0005), y));
  }
  const lg = new THREE.LatheGeometry(pts, 96);
  const P = lg.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > .85) { const k = (y - .85) / (YT - .85); P.setX(i, P.getX(i) - .5 * k * k); P.setZ(i, P.getZ(i) - .08 * k * k); P.setY(i, y - .12 * k * k); } }
  lg.computeVertexNormals();
  // textura: azul vivo, lado esquerdo marinho com faixa branca, meia-lua branca embaixo
  const tex = ctex(1024, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c5fe0'); gr.addColorStop(.5, '#2f7df2'); gr.addColorStop(1, '#5aa8ff');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const edge = y => w * (.64 - .07 * Math.sin(Math.PI * y / h));
    g.fillStyle = '#0f2c8c'; g.beginPath(); g.moveTo(edge(0), 0); for (let y = 0; y <= h; y += 8) g.lineTo(edge(y), y); g.lineTo(w * .97, h); g.lineTo(w * .97, 0); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.beginPath(); for (let y = h * .05; y <= h * .92; y += 8) g.lineTo(edge(y) - 14, y); g.stroke();
    g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .03, h * .2); g.quadraticCurveTo(w * .16, h * .08, w * .34, h * .2); g.stroke();
  });
  tex.flipY = false; tex.wrapS = THREE.RepeatWrapping;
  const bodyM = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .18, clearcoat: 1, clearcoatRoughness: .12, sheen: .4, sheenColor: new THREE.Color(0x9fd0ff) });
  const drop = mesh(lg, bodyM, 0, 0, 0, body);
  const onSurf = (x, y) => { const r = Math.sqrt(Math.max(0, R * R - (y - C) * (y - C))); return Math.sqrt(Math.max(0, r * r - x * x)); };
  const bend = (geo, rad) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) - (x * x + y * y) / (2 * rad)); } geo.computeVertexNormals(); return geo; };
  // olhos 3D grandes e brilhantes
  const eyes = [];
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .15, clearcoat: 1 });
  const iris = new THREE.MeshPhysicalMaterial({ color: 0x0d2f7a, roughness: .2, clearcoat: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x05070f, roughness: .1, clearcoat: 1 });
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const x = s * .19, y = .66, z = onSurf(x, y) - .02;
    const e = new THREE.Group(); e.position.set(x, y, z); e.lookAt(x * 3, y + (y - C) * 2, z * 3); body.add(e);
    const sc = mesh(new THREE.SphereGeometry(.125, 32, 24), white, 0, 0, 0, e, false); sc.scale.set(.9, 1.18, .62);
    const ir = new THREE.Group(); ir.position.z = .062; e.add(ir); e.userData.iris = ir;
    mesh(new THREE.SphereGeometry(.078, 28, 20), iris, 0, -.01, 0, ir, false).scale.set(1, 1.15, .45);
    mesh(new THREE.SphereGeometry(.046, 24, 16), black, 0, -.012, .016, ir, false).scale.set(1, 1.15, .5);
    mesh(new THREE.SphereGeometry(.024, 12, 10), shine, -.028, .03, .04, ir, false);
    mesh(new THREE.SphereGeometry(.011, 10, 8), shine, .026, -.03, .038, ir, false);
    // sobrancelha
    const b = mesh(new THREE.CapsuleGeometry(.018, .09, 6, 10), M(0x0f2c8c, { roughness: .4 }), 0, .19, -.01, e, false); b.rotation.z = Math.PI / 2 + s * .25;
    eyes.push(e);
  }
  // bochechas
  for (const s of [-1, 1]) { const x = s * .3, y = .47; const c = mesh(bend(new THREE.CircleGeometry(.065, 24), .6), new THREE.MeshBasicMaterial({ color: 0xff7aa6, transparent: true, opacity: .45, depthWrite: false }), x, y, onSurf(x, y) + .006, body, false); c.lookAt(x * 3, y, onSurf(x, y) * 3 + .01); }
  // boca: sorrisão aberto com dentes e língua
  const mouth = new THREE.Group(); { const y = .42, z = onSurf(0, y) + .008; mouth.position.set(0, y, z); mouth.lookAt(0, y + (y - C) * .4, z * 3); } body.add(mouth);
  const ms = new THREE.Shape(); ms.moveTo(-.17, 0); ms.quadraticCurveTo(0, .03, .17, 0); ms.quadraticCurveTo(.14, -.19, 0, -.2); ms.quadraticCurveTo(-.14, -.19, -.17, 0);
  const mouthIn = mesh(bend(new THREE.ShapeGeometry(ms, 24), .58), new THREE.MeshBasicMaterial({ color: 0x0b1440, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, 0, mouth, false);
  const ts = new THREE.Shape(); ts.moveTo(-.145, -.008); ts.quadraticCurveTo(0, .02, .145, -.008); ts.lineTo(.13, -.05); ts.quadraticCurveTo(0, -.035, -.13, -.05); ts.closePath();
  const teeth = mesh(bend(new THREE.ShapeGeometry(ts, 16), .58), new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -4 }), 0, 0, .004, mouth, false);
  const tongue = mesh(bend(new THREE.CircleGeometry(.085, 24), .58), new THREE.MeshBasicMaterial({ color: 0xff6f8f, polygonOffset: true, polygonOffsetFactor: -4 }), 0, -.15, .004, mouth, false); tongue.scale.set(1, .55, 1);
  // braços, luvas, pernas, tênis
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x14307f, roughness: .35, clearcoat: .6 });
  const glove = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .45, clearcoat: .4 });
  function arm(s) {
    const a = new THREE.Group(); a.position.set(s * .55, .48, .02); body.add(a);
    mesh(new THREE.CapsuleGeometry(.07, .26, 8, 16), navy, 0, -.18, 0, a);
    const h = new THREE.Group(); h.position.set(0, -.4, 0); a.add(h);
    const cuff = mesh(new THREE.TorusGeometry(.075, .03, 10, 24), glove, 0, .07, 0, h); cuff.rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(.12, 24, 18), glove, 0, -.04, 0, h).scale.set(1, .92, .85);
    for (let i = 0; i < 3; i++) { const f = mesh(new THREE.CapsuleGeometry(.038, .05, 6, 10), glove, s * (-.06 + i * .055), -.1, .07, h); f.rotation.x = Math.PI / 2.4; }
    const th = mesh(new THREE.CapsuleGeometry(.04, .08, 6, 10), glove, s * -.08, .05, .04, h); th.rotation.z = s * .5;
    a.userData.hand = h; return a;
  }
  const armL = arm(-1), armR = arm(1);
  function leg(s) {
    const l = new THREE.Group(); l.position.set(s * .2, .0, .02); body.add(l);
    mesh(new THREE.CapsuleGeometry(.08, .14, 8, 14), navy, 0, -.13, 0, l);
    const sh = new THREE.Group(); sh.position.set(0, -.36, .06); l.add(sh);
    mesh(RB(.27, .16, .4, .07), new THREE.MeshPhysicalMaterial({ color: 0x2667e6, roughness: .35, clearcoat: .7 }), 0, .02, 0, sh);
    mesh(RB(.29, .06, .43, .03), glove, 0, -.07, 0, sh);
    mesh(new THREE.SphereGeometry(.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glove, 0, -.04, .12, sh).scale.set(1, .55, .7);
    for (let i = 0; i < 3; i++) mesh(BX(.15, .015, .025), glove, 0, .105, -.02 - i * .06, sh, false);
    return l;
  }
  const legL = leg(-1), legR = leg(1);
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const A = { root, body, armL, armR, legL, legR, face: { mouth: 0, blink: 0 } };
  A.updateFace = () => {
    const m = clamp(A.face.mouth || 0), bl = A.face.blink || 0;
    mouth.scale.set(1 + .06 * m, .5 + .75 * m, 1);
    tongue.position.y = -.14 + .02 * (1 - m);
    eyes.forEach(e => { e.scale.y = 1 - .92 * bl; e.userData.iris.position.x = Math.sin(T * .7) * .012; });
  };
  A.pose = (p = {}) => {
    const w = p.walk || 0, ph = p.phase || 0, talk = A.face.mouth || 0;
    legL.rotation.x = Math.sin(ph) * .7 * w; legR.rotation.x = -Math.sin(ph) * .7 * w;
    armL.rotation.set(-Math.sin(ph) * .5 * w + (p.aLx || 0), 0, -.35 + (p.aLz || 0));
    armR.rotation.set(Math.sin(ph) * .5 * w + (p.aRx || 0), 0, .35 + (p.aRz || 0));
    const idle = .03 * Math.sin(T * 6.3) + .05 * talk;
    const sq = (p.squash || 0) + idle; body.scale.set(1 + sq * .22, 1 - sq * .25, 1 + sq * .22);
    body.position.y = .55 + Math.abs(Math.sin(ph)) * .09 * w + (p.hop || 0);
    body.rotation.set((p.tiltX || 0) + .04 * Math.sin(T * 3.1), p.turn || 0, (p.tilt || 0) + .05 * Math.sin(T * 2.3));
  };
  A.updateFace();
  return A;
}
