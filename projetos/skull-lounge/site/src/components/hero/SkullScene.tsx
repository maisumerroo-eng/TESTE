// Caveira do logo como escultura de tubo de latão com neon (three.js).
// Entra da esquerda girando, pousa no pedestal e depois responde ao scroll e ao ponteiro.
import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { skullPolylines } from "./skull-lines";

/** still: versão do celular. Sem entrada e sem scroll; só um balanço lento e a giradinha ao tocar. */
type Props = {
  progress: MotionValue<number>;
  className?: string;
  still?: boolean;
  /** Chamado quando o primeiro quadro está na tela (ou quando não há WebGL). */
  onReady?: (() => void) | undefined;
  /** still: vira true quando a tela de carregamento abre; a caveira ri nessa hora. */
  laugh?: boolean;
};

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
 * Tiras de latão com as bordas arredondadas (o reflexo corre pela curva, como em peça laqueada):
 * uma caixa arredondada por segmento e uma cápsula de eixo Z em cada vértice para fechar os cantos.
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
        const j = new THREE.CapsuleGeometry(width / 2, Math.max(depth - width, 0), 6, 16);
        j.rotateX(Math.PI / 2);
        j.translate(ax, ay, 0);
        parts.push(j);
      }
      if (i === pl.length - 1) continue;
      const [bx, by] = pl[i + 1]!;
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1e-4) continue;
      const box = new RoundedBoxGeometry(width, len + width, depth, 4, width * 0.48);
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
  add(4, 14, glow("#FF2E9A", 14), 7, 0.5, -5, -0.9); // coluna de LED magenta atrás à direita
  add(3, 10, glow("#B44DFF", 9), -7, -0.5, -4, 0.9); // coluna violeta atrás à esquerda
  add(30, 3, glow("#FFC872", 2.2), -8, 1.5, 0, Math.PI / 2); // paredes quentes: o latão brilha dourado
  add(30, 3, glow("#FF5FA8", 3), 8, 1.5, 0, -Math.PI / 2);
  add(8, 0.6, glow("#FF3D8B", 5), 8, -2.2, -3, -Math.PI / 2); // só um pedaço do LED rosa à direita
  add(10, 8, glow("#FFD9A0", 4), 6, 7, 4, -0.8); // feixe quente do alto à direita
  add(6, 3, glow("#FF4FA0", 1.4), -3, 4, 9, Math.PI); // luz suave da frente, só um recorte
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

export default function SkullScene({
  progress,
  className,
  still = false,
  onReady,
  laugh = false,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const laughRef = useRef(laugh);
  laughRef.current = laugh;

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
      readyRef.current?.();
      return; // sem WebGL: fica só o fundo e o texto
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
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
    const key = new THREE.DirectionalLight("#FFE2B0", 1.5);
    key.position.set(4, 5, 4);
    scene.add(key, new THREE.AmbientLight("#2a1a14", 0.5));
    // Magenta raspando a borda direita (como no board) e violeta por baixo, vindo do LED.
    const pink = new THREE.PointLight(MAGENTA, 11, 7, 2);
    pink.position.set(3.4, 0.8, -2.6);
    const pinkLow = new THREE.PointLight("#FF3D9A", 3, 6, 2);
    pinkLow.position.set(1.2, -2.4, 1.6);
    const violet = new THREE.PointLight("#8A4DFF", 9, 10, 1.8);
    violet.position.set(-3, -1.6, -1.5);
    scene.add(pink, pinkLow, violet);

    const lines = skullPolylines();
    const skullBottom = Math.min(...lines.flat().map(([, y]) => y)) - 0.0375; // base da tira mais baixa
    const skull = new THREE.Group();

    // Metal dourado laqueado: base de latão com verniz brilhante por cima que pega os LEDs.
    const brass = new THREE.MeshPhysicalMaterial({
      color: "#7A5219",
      metalness: 1,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 0.85,
      emissive: GOLD,
      emissiveIntensity: 0.02,
    });
    const neonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFD27A").multiplyScalar(mobile ? 2.3 : 1.7), // sem bloom no celular: linha um pouco mais acesa
    });
    const eyeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FFC45C").multiplyScalar(2.1),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Mandíbula separada (polilinhas 7 a 9 de cada lado) para a caveira rir/morder.
    const side = lines.length >> 1; // metade esquerda; o espelho de i está em i + side
    const jawIdx = new Set([7, 8, 9].flatMap((i) => [i, i + side]));
    const skullLines = lines.filter((_, i) => !jawIdx.has(i));
    const jawLines = lines.filter((_, i) => jawIdx.has(i));
    const geoms = [
      barGeometry(skullLines, 0.075, 0.16), // tiras de latão
      tubeGeometry(skullLines, 0.016, 0.082), // tubo de neon na face da frente
      eyeGeometry(lines),
      barGeometry(jawLines, 0.075, 0.16),
      tubeGeometry(jawLines, 0.016, 0.082),
    ];
    const body = new THREE.Mesh(geoms[0], brass);
    const neon = new THREE.Mesh(geoms[1], neonMat);
    const eyes = new THREE.Mesh(geoms[2], eyeMat);
    eyes.position.z = 0.02;
    // Pivô na dobradiça da mandíbula (canto de trás, perto do ouvido).
    const hingeY = Math.max(...jawLines.flat().map(([, y]) => y));
    const jaw = new THREE.Group();
    jaw.position.set(0, hingeY, -0.05);
    const jawBody = new THREE.Mesh(geoms[3], brass);
    const jawNeon = new THREE.Mesh(geoms[4], neonMat);
    jawBody.position.set(0, -hingeY, 0.05);
    jawNeon.position.set(0, -hingeY, 0.05);
    jaw.add(jawBody, jawNeon);
    skull.add(body, neon, eyes, jaw);
    // Lâmpada dentro de cada órbita: o latão em volta dos olhos acende por dentro.
    const half = lines.length >> 1;
    const eyeLights = [lines[4]!, lines[half + 4]!].map((pl) => {
      const cx = pl.reduce((a, [x]) => a + x, 0) / pl.length;
      const cy = pl.reduce((a, [, y]) => a + y, 0) / pl.length;
      const l = new THREE.PointLight("#FFB24A", 0, 1.6, 2);
      l.position.set(cx, cy, -0.02);
      skull.add(l);
      return l;
    });
    // Celular: sem bloom. O brilho dos olhos vira um halo pintado num plano com degradê radial
    // calculado no shader (custo quase zero). Alfa de verdade: sobre o canvas transparente, luz
    // aditiva sem alfa some.
    const haloMat = mobile
      ? new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uColor: { value: new THREE.Color("#FFB347") }, uOpacity: { value: 0 } },
          vertexShader:
            "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
            void main(){
              float d = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
              float a = pow(1.0 - d, 1.5) * uOpacity;
              gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.93, 0.78), pow(1.0 - d, 4.0)) * 1.6, a);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`,
        })
      : null;
    const haloGeo = haloMat ? new THREE.PlaneGeometry(1, 1) : null;
    if (haloMat && haloGeo)
      eyeLights.forEach((l) => {
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.set(l.position.x, l.position.y, 0.06);
        halo.scale.set(1.3, 1.05, 1);
        skull.add(halo);
      });
    scene.add(skull);

    // Pedestal preto brilhante onde a caveira pousa.
    const pedestalGeo = new THREE.BoxGeometry(1.95, 0.24, 1.2);
    const pedestalMat = new THREE.MeshPhysicalMaterial({
      color: "#1c1512",
      metalness: 0.6,
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    scene.add(pedestal);

    // Brilho seletivo (técnica de jogo): um passe só com o que é luz (neon e olhos), com latão e
    // pedestal pintados de preto para tapar o brilho de trás. O halo sai em HDR, então cresce com a
    // intensidade: linhas com halo curto, olhos com halo forte. Depois soma por cima da cena normal.
    // Desktop: brilho seletivo (técnica de jogo). Um passe só com o que é luz (neon e olhos), com
    // latão e pedestal pintados de preto para tapar o brilho de trás; o halo soma por cima da cena.
    // Celular: render direto, sem passes extras (o bloom disputava a GPU com a rolagem).
    const post = mobile
      ? null
      : (() => {
          const BLACK = new THREE.MeshBasicMaterial({ color: 0x000000 });
          // No passe de brilho cada fonte tem a própria força: linhas quase nada, olhos fortes.
          const neonGlow = new THREE.MeshBasicMaterial({
            color: new THREE.Color("#FFB347").multiplyScalar(0.9),
          });
          const eyeGlow = new THREE.MeshBasicMaterial({
            color: new THREE.Color("#FFB347").multiplyScalar(5),
            transparent: true,
          });
          const glowComposer = new EffectComposer(
            renderer,
            new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }),
          );
          glowComposer.renderToScreen = false;
          glowComposer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 0.5 : 0.85));
          glowComposer.addPass(new RenderPass(scene, camera));
          const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.1, 0);
          bloom.compositeMaterial.uniforms["bloomFactors"]!.value = [1, 0.55, 0.2, 0.05, 0];
          glowComposer.addPass(bloom);

          const target = new THREE.WebGLRenderTarget(1, 1, {
            type: THREE.HalfFloatType,
            samples: mobile ? 0 : 4,
          });
          const composer = new EffectComposer(renderer, target);
          composer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 1.5));
          composer.addPass(new RenderPass(scene, camera));
          const mixGlow = new ShaderPass({
            uniforms: { tDiffuse: { value: null }, tGlow: { value: null } },
            vertexShader:
              "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tGlow; varying vec2 vUv;
          void main(){
            vec4 base = texture2D(tDiffuse, vUv);
            vec3 glow = texture2D(tGlow, vUv).rgb;
            float g = clamp(max(glow.r, max(glow.g, glow.b)), 0.0, 1.0);
            gl_FragColor = vec4(base.rgb + glow, max(base.a, g * 0.3)); // halo soma luz, quase não tapa o fundo
          }`,
          });
          mixGlow.uniforms["tGlow"]!.value = bloom.renderTargetsHorizontal[0]!.texture;
          composer.addPass(mixGlow);
          composer.addPass(new OutputPass());
          const render = () => {
            const solid = [body, jawBody, pedestal] as THREE.Mesh[];
            solid.forEach((m) => (m.material = BLACK));
            eyeGlow.opacity = eyeMat.opacity;
            neon.material = neonGlow;
            jawNeon.material = neonGlow;
            eyes.material = eyeGlow;
            glowComposer.render();
            neon.material = neonMat;
            jawNeon.material = neonMat;
            eyes.material = eyeMat;
            body.material = brass;
            jawBody.material = brass;
            pedestal.material = pedestalMat;
            composer.render();
          };
          const dispose = () => {
            composer.dispose();
            bloom.dispose();
            glowComposer.dispose();
            BLACK.dispose();
            neonGlow.dispose();
            eyeGlow.dispose();
          };
          const setSize = (w: number, h: number) => {
            composer.setSize(w, h);
            glowComposer.setSize(w, h);
          };
          return { render, dispose, setSize };
        })();
    const renderFrame = () => (post ? post.render() : renderer.render(scene, camera));

    // Layout por proporção da tela: no desktop a caveira fica à direita do título; no celular, acima.
    const layout = { x: 1.6, y: 0.05, scale: 1, pedestalY: -1.33, yaw: 0 };
    // Versão parada: 3D estático, desenha só ao abrir e quando a tela muda de tamanho.
    let staticFrames = 2;
    let drawn = false;
    const resize = () => {
      staticFrames = 2;
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      post?.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Mudar o tamanho apaga o canvas (barra do navegador some ao rolar): redesenha na hora.
      if (still && drawn) renderFrame();
      const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const visibleW = visibleH * camera.aspect;
      if (camera.aspect >= 1.1) {
        // Um pouco menor e mais alta: o pedestal cabe inteiro em qualquer proporção de tela.
        layout.scale = Math.min(visibleH * 0.3, visibleW * 0.18);
        layout.x = visibleW * 0.19;
        layout.y = visibleH * 0.07;
        layout.yaw = 0;
      } else {
        layout.scale = Math.min(visibleW * 0.34, visibleH * 0.2);
        layout.x = 0;
        layout.y = visibleH * 0.2;
        layout.yaw = -0.42; // centralizada e de frente ela parece chapada: um giro leve mostra a profundidade
      }
      // Topo do pedestal logo abaixo da base da caveira (com folga para o balanço de 0,04).
      layout.pedestalY = layout.y + skullBottom * layout.scale - 0.06 - 0.12 * layout.scale * 0.95;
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
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    // Toque na caveira: uma giradinha de leve (mola) que mostra a lateral e volta.
    const nudge = { a: 0, v: 0 };
    const probe = new THREE.Vector3();
    const onTap = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      probe.copy(skull.position).project(camera);
      const sx = rect.left + ((probe.x + 1) / 2) * rect.width;
      const sy = rect.top + ((1 - probe.y) / 2) * rect.height;
      const reach = (skull.scale.x / camera.position.z) * rect.height * 1.6;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > reach) return;
      nudge.v += (e.clientX < sx ? 1 : -1) * 7;
    };
    window.addEventListener("pointerdown", onTap, { passive: true });

    // Celular com scroll animado: enquanto a página rola, a GPU fica só para a rolagem.
    // Na versão parada (celular e PC) também: a caveira para enquanto rola e volta quando o dedo/roda para.
    let scrolledAt = -1e9;
    const onScroll = () => (scrolledAt = performance.now());
    {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
    io.observe(host);

    const INTRO = 2.2; // segundos da entrada
    const LAUGH = 1.5; // segundos da risada
    const clock = new THREE.Clock();
    let raf = 0;
    let t = still ? INTRO + 0.6 : 0; // parada: já começa no lugar, sem entrada
    // Ri logo que aparece: no celular quando a tela de carregamento abre; no PC ao fim da entrada.
    let laughAt = still ? Infinity : INTRO - 0.2;
    let p = progress.get();
    let target = p;
    const unsub = progress.on("change", (v) => (target = v));

    // Celular: 30 quadros por segundo bastam e deixam a rolagem lisa.
    let last = 0;
    // Versão parada do celular: 20 quadros por segundo para um balanço lento, que não pesa.
    const minGap = mobile ? (still ? 1000 / 20 : 1000 / 31) : 0; // PC: 60 qps
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const rolling = now - scrolledAt < 250;
      if (now - last < minGap) return;
      if (still) {
        if (staticFrames <= 0) return;
        staticFrames--;
      }
      if (mobile && !still && rolling) return;
      last = now;
      p = mobile ? lerp(p, target, 0.35) : target;
      // Tempo acumulado com passo máximo: em aparelho lento a entrada não é pulada.
      t += Math.min(clock.getDelta(), still ? 1 / 10 : 1 / 20);
      const intro = easeOut(t / INTRO);
      pointer.x = lerp(pointer.x, pointer.tx, 0.05);
      pointer.y = lerp(pointer.y, pointer.ty, 0.05);
      // mola sub-amortecida: passa um pouco e assenta
      const dt = mobile ? (still ? 1 / 20 : 1 / 30) : 1 / 60;
      nudge.v += (-60 * nudge.a - 9 * nudge.v) * dt;
      nudge.a += nudge.v * dt;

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
        (layout.yaw + Math.sin(t * 0.55) * (still ? 0.14 : layout.yaw ? 0.3 : 0.22)) * intro +
        pointer.x * 0.35 +
        spinEase * Math.PI * 2 +
        nudge.a;
      skull.rotation.x = pointer.y * 0.12 + lerp(0.25, 0, intro);
      skull.rotation.z = lerp(0.35, 0, intro);

      if (laughAt === Infinity && laughRef.current) laughAt = t + 0.35;
      // Risada: a mandíbula bate 4 vezes (abre e morde), forte no meio e assentando no fim.
      const u = (t - laughAt) / LAUGH;
      const open = u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 4)) * Math.sin(u * Math.PI) : 0;
      jaw.rotation.x = -open * 0.32; // queixo vem para a frente e desce
      jaw.position.y = hingeY - open * 0.07;

      // Olhos pulsam a 120 bpm.
      const beat = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      eyeMat.opacity = (0.72 + 0.23 * beat) * intro;
      if (haloMat) haloMat.uniforms["uOpacity"]!.value = (0.75 + 0.2 * beat) * intro;
      for (const l of eyeLights) {
        l.intensity = (2.2 + 1.2 * beat) * intro;
        l.distance = 0.9 * s; // alcance acompanha o tamanho: só ilumina o latão em volta da órbita
      }

      // O pedestal fica no lugar; quando a caveira sai para o centro, ele some.
      pedestal.position.set(layout.x, layout.pedestalY, 0);
      pedestal.rotation.y = -0.32;
      pedestal.scale.setScalar(layout.scale * 0.95);
      pedestal.visible = toCenter < 0.98;
      pedestalMat.transparent = toCenter > 0;
      pedestalMat.opacity = 1 - toCenter;

      renderFrame();
      drawn = true;
      if (!told) {
        told = true;
        readyRef.current?.();
      }
    };
    let told = false;
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      unsub();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onTap);
      window.removeEventListener("scroll", onScroll);
      geoms.forEach((g) => g.dispose());
      [brass, neonMat, eyeMat, pedestalMat].forEach((m) => m.dispose());
      pedestalGeo.dispose();
      env.dispose();
      pmrem.dispose();
      post?.dispose();
      haloMat?.dispose();
      haloGeo?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, still]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
