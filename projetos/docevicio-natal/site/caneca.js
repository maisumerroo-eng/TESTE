/* ===== Caneca 3D: parallax por profundidade (WebGL) + vapor + brilho =====
   Mouse/dedo sobre o hero inclina a caneca; celular usa o giroscópio quando o navegador libera;
   parada, ela balança bem devagar. Movimento reduzido ou sem WebGL: fica a foto parada. */
(() => {
  const box = document.querySelector("[data-mug3d]");
  if (!box) return;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = box.querySelector("canvas.gl"), vap = box.querySelector("canvas.vapor");
  const gl = !reduz && cv.getContext("webgl", { premultipliedAlpha: false, alpha: true, antialias: true });
  if (!gl) return;

  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p*.5+.5; uv.y = 1.-uv.y; gl_Position = vec4(p,0.,1.); }`;
  const FS = `precision mediump float; varying vec2 uv;
    uniform sampler2D cor, prof; uniform vec2 tilt; uniform float forca;
    void main(){
      vec2 o = tilt * forca;
      // parallax em 3 passos: amostra a profundidade no ponto deslocado para reduzir esticamento
      vec2 q = uv; float d = texture2D(prof, q).r;
      q = uv - o * (d - .5); d = texture2D(prof, q).r;
      q = uv - o * (d - .5); d = texture2D(prof, q).r;
      q = uv - o * (d - .5);
      vec4 c = texture2D(cor, q);
      // brilho da cerâmica que corre com o ângulo
      float faixa = smoothstep(.10, 0., abs(q.x - (.30 + tilt.x * .18))) * d * .16;
      c.rgb += faixa;
      // luz lateral bem leve: lado virado para a luz clareia
      c.rgb *= 1. + (tilt.x * (q.x - .45)) * .18 * d;
      gl_FragColor = vec4(c.rgb * c.a, c.a);
    }`;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uTilt = gl.getUniformLocation(pr, "tilt"), uForca = gl.getUniformLocation(pr, "forca");

  const textura = (src, unidade, nome) => new Promise((ok, erro) => {
    const im = new Image(); im.decoding = "async";
    im.onload = () => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unidade); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(pr, nome), unidade); ok();
    };
    im.onerror = erro; im.src = src;
  });

  // ---- vapor: partículas macias subindo da boca da caneca (2D, barato) ----
  const vx = vap.getContext("2d");
  const fios = Array.from({ length: 18 }, (_, i) => ({ t: i / 18 }));
  const desenhaVapor = (agora, tilt) => {
    const w = vap.width, h = vap.height; vx.clearRect(0, 0, w, h);
    // canvas do vapor começa 24% acima da caneca: boca (21,3% da caneca) = (24 + 21,3) / 124 da altura
    const bocaX = w * .40, bocaY = h * .365, larg = w * .30;
    for (const f of fios) {
      const t = (f.t + agora / 9000) % 1;            // 9 s por ciclo: bem lento
      const y = bocaY - t * h * .30;
      const x = bocaX + Math.sin(t * 6 + f.t * 12) * larg * .18 * t + (f.t - .5) * larg * .5 - tilt.x * w * .02 * t;
      const r = w * (.025 + t * .06);
      const a = Math.sin(t * Math.PI) * .2;
      const g = vx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,252,246,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
      vx.fillStyle = g; vx.beginPath(); vx.arc(x, y, r, 0, Math.PI * 2); vx.fill();
    }
  };

  // ---- entrada: mouse/dedo no hero, giroscópio, balanço parado ----
  const hero = document.querySelector(".hero"), arte = box.closest(".hero__art");
  let alvo = { x: 0, y: 0 }, atual = { x: 0, y: 0 }, ultimoToque = -1e9;
  hero.addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    alvo.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * .9)));
    alvo.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * .9)));
    ultimoToque = performance.now();
  });
  hero.addEventListener("pointerleave", () => { ultimoToque = -1e9; });
  addEventListener("deviceorientation", e => {
    if (e.gamma == null) return;
    alvo.x = Math.max(-1, Math.min(1, e.gamma / 25)); alvo.y = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    ultimoToque = performance.now();
  });

  const ajusta = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = box.getBoundingClientRect();
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const rv = vap.getBoundingClientRect(); vap.width = Math.round(rv.width * dpr); vap.height = Math.round(rv.height * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
  };
  new ResizeObserver(ajusta).observe(box);

  let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) requestAnimationFrame(loop); }).observe(box);

  function loop(agora) {
    if (!visivel) return;
    const parado = agora - ultimoToque > 2500;
    const balanco = parado ? { x: Math.sin(agora / 2600) * .55, y: Math.sin(agora / 3700) * .25 } : alvo;
    atual.x += (balanco.x - atual.x) * .06; atual.y += (balanco.y - atual.y) * .06;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uTilt, atual.x, -atual.y); gl.uniform1f(uForca, .055);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    desenhaVapor(agora, atual);
    arte.style.setProperty("--tx", atual.x.toFixed(3)); arte.style.setProperty("--ty", atual.y.toFixed(3));
    requestAnimationFrame(loop);
  }

  Promise.all([textura("img/caneca-3d.webp", 0, "cor"), textura("img/caneca-3d-profundidade.webp", 1, "prof")])
    .then(() => { ajusta(); box.classList.add("gl-on"); requestAnimationFrame(loop); })
    .catch(() => {});
})();
