// Caveira do logo como escultura de tubo de latão com neon (three.js).
// Entra da esquerda girando, pousa no pedestal e depois responde ao scroll e ao ponteiro.
import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { skullPolylines } from "./skull-lines";

type Props = { progress: MotionValue<number>; className?: string };

const GOLD = new THREE.Color("#D6AE5C");
const NEON = new THREE.Color("#FFC25A");
const MAGENTA = new THREE.Color("#FF2E7E");

/** Junta cilindros (um por segmento) e esferas (uma por vértice) num só geometry. */
function tubeGeometry(lines: [number, number][][], radius: number, z: number) {
  const parts: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const seen = new Set<string>();
  for (const pl of lines) {
    for (let i = 0; i < pl.length; i++) {
      const pa = pl[i]!;
      a.set(pa[0], pa[1], z);
      const key = `${a.x.toFixed(3)},${a.y.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        const s = new THREE.SphereGeometry(radius, 12, 8);
        s.translate(a.x, a.y, a.z);
        parts.push(s);
      }
      if (i === pl.length - 1) continue;
      const pb = pl[i + 1]!;
      b.set(pb[0], pb[1], z);
      const len = a.distanceTo(b);
      if (len < 1e-4) continue;
      const c = new THREE.CylinderGeometry(radius, radius, len, 12, 1, true);
      const dir = b.clone().sub(a).normalize();
      c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir));
      c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, z);
      parts.push(c);
    }
  }
  const merged = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  parts.forEach((p) => p.dispose());
  return merged;
}

/**
 * Barras chatas de latão (seção retangular, como as tiras do board): uma caixa por segmento e um
 * cilindro de eixo Z em cada vértice para fechar os cantos.
 */
function barGeometry(lines: [number, number][][], width: number, depth: number) {
  const parts: THREE.BufferGeometry[] = [];
  const seen = new Set<string>();
  for (const pl of lines) {
    for (let i = 0; i < pl.length; i++) {
      const [ax, ay] = pl[i]!;
      const key = `${ax.toFixed(3)},${ay.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        const j = new THREE.CylinderGeometry(width / 2, width / 2, depth, 16);
        j.rotateX(Math.PI / 2);
        j.translate(ax, ay, 0);
        parts.push(j);
      }
      if (i === pl.length - 1) continue;
      const [bx, by] = pl[i + 1]!;
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1e-4) continue;
      const box = new THREE.BoxGeometry(width, len, depth);
      box.rotateZ(Math.atan2(by - ay, bx - ax) - Math.PI / 2);
      box.translate((ax + bx) / 2, (ay + by) / 2, 0);
      parts.push(box);
    }
  }
  const merged = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Ambiente para os reflexos do metal: o mesmo terraço do fundo (LED rosa/violeta, feixe quente). */
function stageEnvironment() {
  const env = new THREE.Scene();
  env.background = new THREE.Color("#0b0807");
  const glow = (color: string, intensity: number) =>
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.BackSide,
    });
  const add = (
    w: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    ry = 0,
  ) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.material.side = THREE.DoubleSide;
    env.add(m);
  };
  add(30, 0.6, glow("#FF2E7E", 6), 0, -2.2, -8); // faixa de LED atrás
  add(30, 3, glow("#FFC872", 2.2), -8, 1.5, 0, Math.PI / 2); // paredes quentes: o latão brilha dourado
  add(30, 3, glow("#FFB45C", 1.6), 8, 1.5, 0, -Math.PI / 2);
  add(8, 0.6, glow("#FF3D8B", 5), 8, -2.2, -3, -Math.PI / 2); // só um pedaço do LED rosa à direita
  add(10, 8, glow("#FFD9A0", 4), 6, 7, 4, -0.8); // feixe quente do alto à direita
  add(6, 3, glow("#FFE7C2", 0.9), -3, 4, 9, Math.PI); // luz suave da frente, só um recorte
  add(40, 40, glow("#2a1424", 0.6), 0, -6, 0); // chão roxo escuro
  env.children.at(-1)!.rotation.x = -Math.PI / 2;
  return env;
}

/** Órbitas preenchidas (os olhos acesos do board). */
function eyeGeometry(lines: [number, number][][]) {
  // Polilinha 4 é a órbita esquerda; o espelho dela está em L.length + 4.
  const half = lines.length >> 1;
  const shapes = [lines[4]!, lines[half + 4]!].map((pl) => {
    const s = new THREE.Shape();
    pl.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    return s;
  });
  return new THREE.ShapeGeometry(shapes);
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (p: number, a: number, b: number) => Math.min(Math.max((p - a) / (b - a), 0), 1);

export default function SkullScene({ progress, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // sem WebGL: fica só o fundo e o texto
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    // Brilho do neon: halo dourado e um toque magenta ao redor dos tubos (o fundo é transparente).
    renderer.domElement.style.cssText = `width:100%;height:100%;display:block;filter:${
      mobile
        ? "drop-shadow(0 0 8px rgba(255,196,110,.55))"
        : "drop-shadow(0 0 5px rgba(255,214,130,.75)) drop-shadow(0 0 24px rgba(255,120,110,.4))"
    }`;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = stageEnvironment();
    const env = pmrem.fromScene(envScene, 0.02).texture;
    envScene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    scene.environment = env;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 1.1, 9);
    camera.lookAt(0, 0, 0);

    // Luz: chave quente do alto à direita (os feixes do fundo), contra magenta e violeta do LED.
    const key = new THREE.DirectionalLight("#FFE2B0", 2.6);
    key.position.set(4, 5, 4);
    scene.add(key, new THREE.AmbientLight("#2a1a14", 0.5));
    // Magenta raspando a borda direita (como no board) e violeta por baixo, vindo do LED.
    const pink = new THREE.PointLight(MAGENTA, 4, 6, 1.8);
    pink.position.set(3.6, 0.6, -3.2);
    const violet = new THREE.PointLight("#8A4DFF", 4, 10, 1.8);
    violet.position.set(-2.6, -2.2, 1.2);
    scene.add(pink, violet);

    const lines = skullPolylines();
    const skull = new THREE.Group();

    const brass = new THREE.MeshStandardMaterial({
      color: "#A9792C",
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.05,
      emissive: GOLD,
      emissiveIntensity: 0.02,
    });
    const neonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFE08A").multiplyScalar(3),
    });
    const eyeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFE3A0").multiplyScalar(1.9),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const geoms = [
      barGeometry(lines, 0.075, 0.16), // tiras de latão
      tubeGeometry(lines, 0.012, 0.082), // tubo de neon na face da frente
      eyeGeometry(lines),
    ];
    const body = new THREE.Mesh(geoms[0], brass);
    const neon = new THREE.Mesh(geoms[1], neonMat);
    const eyes = new THREE.Mesh(geoms[2], eyeMat);
    eyes.position.z = 0.02;
    skull.add(body, neon, eyes);
    scene.add(skull);

    // Pedestal preto brilhante onde a caveira pousa.
    const pedestalGeo = new THREE.BoxGeometry(1.95, 0.24, 1.2);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: "#2a211b",
      metalness: 0.8,
      roughness: 0.12,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    scene.add(pedestal);

    // Layout por proporção da tela: no desktop a caveira fica à direita do título; no celular, acima.
    const layout = { x: 1.6, y: 0.05, scale: 1, pedestalY: -1.33 };
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const visibleW = visibleH * camera.aspect;
      if (camera.aspect >= 1.1) {
        layout.scale = Math.min(visibleH * 0.33, visibleW * 0.19);
        layout.x = visibleW * 0.19;
        layout.y = visibleH * 0.01;
      } else {
        layout.scale = Math.min(visibleW * 0.34, visibleH * 0.2);
        layout.x = 0;
        layout.y = visibleH * 0.2;
      }
      layout.pedestalY = layout.y - layout.scale * 1.1;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Ponteiro: a caveira acompanha de leve.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
    io.observe(host);

    const INTRO = 2.2; // segundos da entrada
    const clock = new THREE.Clock();
    let raf = 0;
    let t = 0;
    let p = progress.get();
    const unsub = progress.on("change", (v) => (p = v));

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      // Tempo acumulado com passo máximo: em aparelho lento a entrada não é pulada.
      t += Math.min(clock.getDelta(), 1 / 30);
      const intro = easeOut(t / INTRO);
      pointer.x = lerp(pointer.x, pointer.tx, 0.05);
      pointer.y = lerp(pointer.y, pointer.ty, 0.05);

      // Scroll: no meio da seção a caveira vai para o centro, cresce e gira; no fim recua.
      const toCenter = easeOut(ramp(p, 0.22, 0.5));
      const away = easeOut(ramp(p, 0.68, 0.86));
      const spin = ramp(p, 0.22, 0.62);
      const spinEase = spin * spin * (3 - 2 * spin);
      const baseX = lerp(layout.x, layout.x * 0.55, toCenter);
      const s = layout.scale * lerp(1, 1.18, toCenter) * lerp(1, 0.7, away);

      // Entrada: vem de fora da tela pela esquerda, girando quase uma volta e meia.
      const startX = -layout.x - layout.scale * 5;
      skull.position.x = lerp(startX, baseX, intro) + lerp(0, layout.scale * 1.6, away);
      skull.position.y = layout.y + Math.sin(t * 1.3) * 0.04 * intro + lerp(0.6, 0, intro);
      skull.position.z = lerp(0, -2.5, away);
      skull.scale.setScalar(s);
      skull.rotation.y =
        lerp(-Math.PI * 2.75, 0, intro) +
        Math.sin(t * 0.55) * 0.22 * intro +
        pointer.x * 0.35 +
        spinEase * Math.PI * 2;
      skull.rotation.x = pointer.y * 0.12 + lerp(0.25, 0, intro);
      skull.rotation.z = lerp(0.35, 0, intro);

      // Olhos pulsam a 120 bpm.
      eyeMat.opacity = (0.72 + 0.23 * (0.5 + 0.5 * Math.sin(t * Math.PI * 4))) * intro;

      // O pedestal fica no lugar; quando a caveira sai para o centro, ele some.
      pedestal.position.set(layout.x, layout.pedestalY, 0);
      pedestal.rotation.y = -0.32;
      pedestal.scale.setScalar(layout.scale * 0.95);
      pedestal.visible = toCenter < 0.98;
      pedestalMat.transparent = toCenter > 0;
      pedestalMat.opacity = 1 - toCenter;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      unsub();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      geoms.forEach((g) => g.dispose());
      [brass, neonMat, eyeMat, pedestalMat].forEach((m) => m.dispose());
      pedestalGeo.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
