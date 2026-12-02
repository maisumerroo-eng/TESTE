# Pesquisa de tendências 2026: hero infantil premium (odontopediatra)

Data da pesquisa: 2026-12-02. Método: WebSearch standard + WebFetch. Regra: só consta aqui o que apareceu nas fontes. Lacuna = `PENDENTE`.

Limite honesto: as buscas não retornaram um relatório próprio da Awwwards, Smashing, Creative Bloq, Muzli ou Framer sobre 2026. Entraram guias de Figma, Bubble, Ionos, Elementor, Lovable, Digidop. Exemplos de sites vieram quase todos da lista do Figma.

## 1. Tendências de web design 2026

| Tendência | O que é | Exemplo com URL | Serve para site infantil premium? |
|---|---|---|---|
| 3D tátil / claymorphism | Visual macio, plástico, "tangível"; Ionos descreve efeitos 3D imersivos com look quase plástico; outra fonte chama claymorphism de linguagem tátil e alegre de produtos de consumo | Lista Figma cita 3D em Nike e IKEA (sem URL de hero 3D confiável). Exemplo claymorphism: `PENDENTE` | Sim, é o núcleo do briefing. Usar com moderação para não virar genérico |
| 3D imersivo e interativo | Modelos 3D, animação ligada ao scroll, objetos reagindo ao cursor | Figma: https://www.figma.com/resource-library/web-design-trends/ ; Really Good Designs cita Awwwards para 3D com hover: https://reallygooddesigns.com/web-design-trends-2026/ | Sim, em objetos ao redor da foto |
| Tipografia cinética / bold | Título gigante, letras fluidas, variable fonts; Bubble recomenda 1 headline só e respeitar reduced-motion | Glossier https://www.glossier.com/ (citado pelo Figma como bold type) | Sim no título do hero, só ele |
| Scrollytelling | Narrativa guiada pelo scroll (Figma). Bubble diz que scroll-jacking está perdendo força | Ralph Lauren timeline https://www.ralphlauren.com/rl-50-timeline-feat | Parcial: usar scroll suave, sem sequestrar rolagem |
| Micro-interações | Animação que confirma ação, guia atenção, mostra progresso (Lovable); reforça feedback (Elementor) | Duolingo https://www.duolingo.com/ (citado em gamificação) | Sim, é onde mora o "vivo" |
| Stickers e colagem | Layout scrapbook com recortes, stickers e fontes manuscritas (Figma) | La Palatine https://www.ensemblelapalatine.com/ | Sim, combina com infantil. Cuidado com poluição |
| Maximalismo lúdico | Composição densa, cor rica, camadas (Figma) | Spotify e Liquid Death citados, sem URL | Sim em doses; hero precisa deixar a foto da dentista respirar |
| Cores vibrantes | Paletas saturadas e gradientes | Headspace https://www.headspace.com/ , Lush https://www.lush.com/us/en_us , Starface https://starface.world | Sim |
| Grain / textura tátil | Bubble cita texturas granuladas como reação ao visual "limpo demais" | `PENDENTE` | Sim, dá cara de papel/brinquedo |
| Cursor customizado | Ponteiro próprio ou animação ligada ao movimento do mouse (Ionos). Awwwards lista "Morphing Hero with Custom Red Cursor" | https://www.awwwards.com/inspiration_search/typescript/ (listagem) | Sim no desktop; no celular vira toque |
| Bento | Não apareceu nas fontes desta busca | `PENDENTE` | Útil nas seções abaixo do hero, não no hero |
| Gamificação | Pontos, streaks, desafios (Figma) | Duolingo, Sephora https://www.sephora.com/beauty/challenges | Sim: "escovômetro", conquistas |
| Sustentável / leve | Código enxuto, imagens otimizadas (Figma) | n/a | Obrigatório: hero pesado derruba LCP |

Contexto: as fontes enquadram essas tendências como reação ao design "limpo e competente" genérico feito por IA (Bubble).

Fontes: https://www.figma.com/resource-library/web-design-trends/ , https://bubble.io/blog/web-design-trends/ , https://www.ionos.com/digitalguide/websites/web-design/webdesign-trends/ , https://elementor.com/blog/web-design-trends-2026/ , https://lovable.dev/guides/website-design-trends-2026 , https://www.digidop.com/blog/5-web-design-trends-2025/index.md , https://dev.to/riteshkokam/5-web-design-trends-of-2026-6cp

## 2. Objetos 3D na hero e custo de desempenho

Não achei um estudo de caso de "objetos 3D ao redor de pessoa real fotografada". Abaixo, só técnicas documentadas.

| Técnica | Como funciona | Custo / observação | Fonte |
|---|---|---|---|
| PNG/WebP com alfa em camadas + parallax | Cada objeto vira camada recortada, move com mouse/giroscópio em velocidades diferentes | Custo baixo, só transform/opacity. Não achei número medido nas fontes | (técnica comum, sem fonte específica nesta busca) |
| Depth map + shader WebGL (foto quase 3D) | Vertex shader empurra a malha pelo mapa de profundidade; fragment shader desloca a imagem. Entrada de mouse e giroscópio num estado compartilhado, com suavização | Fragment shader roda por pixel a cada frame (alerta da fonte); perfilar em celular. Alternativa: malha em grade deslocada (TensorFlow.js) | https://flavioow.github.io/threejs-depth-portrait/docs/en/guide/creating-the-parallax-effect.html , https://flavioow.github.io/threejs-depth-portrait/docs/en/guide/adding-user-input.html , https://tympanus.net/codrops/2019/02/20/how-to-create-a-fake-3d-image-effect-with-webgl/ , https://blog.tensorflow.org/2022/05/portrait-depth-api-turning-single-image.html |
| Spline | Cena 3D exportada e embutida | Problemas em aparelho antigo e rede lenta (Tutsplus). Exemplo Codrops: export estimado 1,84 MB, score de carregamento 79/100. Compressão de textura pode reduzir até 4x em alguns casos (docs Spline). Lazy load levou Lighthouse de 30 para 90 em um caso | https://webdesign.tutsplus.com/how-to-optimize-spline-3d-scenes-for-speed-and-core-web-vitals--cms-108749a , https://docs.spline.design/doc/how-to-optimize-your-scene/doczPMIye7Ko , https://tympanus.net/codrops/?p=123114 , https://dev.to/tolumen/optimizing-web-performance-how-lazy-loading-spline-assets-took-our-build-from-30-to-90-in-4ne2 |
| three.js puro | Mais controle de tamanho e carga | Consumo alto se mal usado (opinião de blogs, não medição) | https://svilenkovic.com/3d/spline-vs-three-js |

Lacunas: sem fonte sobre permissão de giroscópio no iOS, custo de bateria ou throttling de DeviceOrientation. Verificar em MDN/WebKit antes de implementar (`PENDENTE`).

Recomendação derivada (julgamento, não dado): objetos clay renderizados como PNG/WebP alfa em camadas (zero 3D em tempo real) + 1 shader de profundidade só na foto; Spline/three.js completo só se o orçamento de peso permitir.

## 3. Ultracustomização em 2026 sem dado pessoal

- Personalização contextual lê a sessão atual: categoria da página, tipo de dispositivo, origem do clique, hora do dia, sem identificador persistente (Usercentrics, Sitecore).
- Regra prática de vendor: parâmetro UTM ou busca anônima normalmente não é dado pessoal; nome, e-mail, telefone, ID de conta ou de dispositivo são. Heurística, não parecer jurídico.
- Cuidado: localização fina e IP podem ser dado pessoal; Google restringe IP a geo em nível de cidade.
- Lacuna: nenhuma fonte LGPD específica. Confirmar com ANPD ou advogado (`PENDENTE`).
- Figma lista tendências de IA: chatbots proativos, voz, formulários que adaptam perguntas (sem exemplos). Exemplos reais de odontopediatria: `PENDENTE`.

Fontes: https://usercentrics.com/guides/cookieless-marketing/cookieless-personalization/ , https://www.personizely.net/glossary/cookieless-personalization , https://www.sitecore.com/resources/insights/personalization/cookieless-personalization-in-a-privacy-first-era , https://www.zoho.com/pagesense/conversion-playbook/ai-personalization-data-privacy-cro-2026.html

Ideias aplicáveis (propostas, não dado de pesquisa):
1. Saudação por período do dia (Date local do navegador, nada sai do aparelho): "Bom dia", "Boa tarde", "Boa noite".
2. Quiz "quantos anos tem seu pequeno?" (faixas) monta a mensagem do WhatsApp com a faixa escolhida; a resposta fica só na URL do wa.me, sem guardar nada.
3. Origem do clique (utm_source) troca a frase de apoio do hero.
4. Mascote reage à hora: bocejo à noite, "escovou os dentes?" de manhã.
5. Celular vs desktop: giroscópio e toque vs mouse.

## 4. Deixar a página viva, com acessibilidade

- `prefers-reduced-motion: reduce` não exige remover toda animação; o usuário espera desligar movimento não essencial, incluindo o disparado por interação (MDN). Fonte: https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries_for_accessibility
- web.dev recomenda oferecer também um botão na própria página para ligar/desligar animação, em vez de depender só da media query. Fonte: https://web.dev/learn/accessibility/motion
- WCAG 2.3.3 (AAA) trata movimento não essencial vindo de interação e deve ser desativável; 2.2.2 se aplica a animação automática. Fonte: https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions (conferir texto oficial antes de citar).
- Bubble: kinetic type em uma headline só e respeitar reduced-motion.

Checklist proposto (julgamento):
- Entrada: camadas entram em sequência com mola; foto primeiro.
- Idle: flutuação lenta dos objetos, piscar do mascote; pausar com aba oculta (`visibilitychange`).
- Toque: tocar num objeto faz pop/som opcional; arrastar inclina a foto.
- Som: desligado por padrão, botão visível.
- Easter egg: tocar 5 vezes no mascote solta confete de bolhas.
- Reduced-motion: estático, sem parallax, sem giroscópio; botão "pausar animações" sempre visível.
- Giroscópio só após toque do usuário (permissão iOS: confirmar na MDN, `PENDENTE`).

## 5. Oito ingredientes para o prompt do board (inglês)

1. Layered composition: "wide hero board, empty central space left for a real portrait of a smiling woman pediatric dentist, foreground, midground and background objects on separate clean layers with soft depth of field"
2. Materials: "soft matte clay and glossy inflated vinyl 3D objects, rounded chunky shapes, subtle fingerprint texture, frosted translucent glass accents"
3. 3D objects: "floating oversized friendly tooth character with a tiny smile, inflated toothbrush, toothpaste tube, sparkles, bubbles, star, cloud, crown, each isolated with clean edges for cutout"
4. Lighting: "soft studio lighting, warm key light from upper left, gentle rim light, pastel bounce light, soft contact shadows, no harsh contrast"
5. Palette: "pastel candy palette: baby blue, mint, peach, butter yellow, hot pink accent, off-white background, high saturation only on small objects"
6. Typography: "big rounded bubbly display headline lettering, chunky inflated 3D letters, friendly sans-serif subtitle, generous spacing, text area clearly reserved"
7. Texture and collage: "subtle paper grain, sticker-style die-cut shapes with white borders, tiny hand-drawn doodles, confetti dots"
8. Quality and constraints: "premium editorial toy-brand look, 2026 playful maximalism with breathing room, ultra clean, 16:9, no text artifacts, no extra people, no hands, plain background behind objects for easy background removal"
