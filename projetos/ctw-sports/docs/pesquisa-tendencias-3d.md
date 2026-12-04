# Pesquisa: tendências 2026, 3D leve e ação na hero (CTW Sports)

Marca: letreiro neon ciano #00F5FF sobre azul-marinho. Goiânia. Data da pesquisa: 2026-12-04.
Aviso de fonte: quase tudo abaixo vem de blogs de empresas (Bubble, Webflow, Figma, DesignRush etc.), com interesse comercial. Tratar como direção, não como regra. Item marcado `SEM FONTE FORTE` não achei evidência sólida.

## 1. Design web moderno de 2026

| Tendência | O que dizem as fontes | Como usar na CTW |
|---|---|---|
| Tipografia gigante | É a tendência mais citada: texto como arquitetura da página, fonte grande e pesada, não só legibilidade | Título condensado, caixa alta, enorme, cortado ou sobreposto ao letreiro |
| Grão e textura | Reação ao visual de IA "perfeito perfeito": ruído e imperfeição passam a sensação de feito por gente. Fontes recomendam grão via CSS leve ou imagem pequena, não arquivo grande | Overlay de ruído 3 a 6% sobre o azul-marinho, em PNG/SVG pequeno ou CSS |
| Neon e cor saturada | Gradientes neon e alto contraste voltam, forte em marcas jovens e lifestyle. As fontes divergem em quanto exagerar | Ciano só no letreiro e em 1 acento. Resto escuro, para o neon ser o ponto de luz |
| Bento grid | Tratado como consolidado: um bloco por mensagem, CSS Grid assimétrico | Seção de planos/modalidades/horários em bento logo abaixo da hero |
| Camadas | Aparece como estilo retrô/scrapbook. Corrente oposta: cards com borda de 1px e sem sombra | Camadas de profundidade: fundo, foto recortada, letreiro, grão. Bordas finas ciano nos cards |
| Custo | Uma fonte afirma que a maioria das tendências é barata de desenhar e cara de rodar | Orçamento de peso por hero (ver seção 3) |

Fontes:
- [Bubble: Web Design Trends 2026](https://bubble.io/blog/web-design-trends/)
- [Figma: Web design trends](https://www.figma.com/resource-library/web-design-trends/)
- [DesignRush: 17 Web Design Trends for 2026](https://www.designrush.com/agency/website-design-development/trends/web-design-trends)
- [Line25: Web Design Trends 2026](https://line25.com/articles/web-design-trends-2026/)
- [Webflow: 8 web design trends 2026](https://webflow.com/blog/web-design-trends-2026) (página não abriu no fetch; só o trecho da busca)
- [Netguru: o que adotar, testar ou pular](https://www.netguru.com/blog/top-web-design-trends)
- [Fireart: Tactile Brutalism](https://fireart.studio/blog/the-best-web-design-trends/)

## 2. Ultracustomização com IA em heros

Achado honesto: só achei guias de fornecedores. Nada sólido sobre personalização por visitante, recorte ou foto estilizada como tendência medida. O que se repete:
- Gerar o fundo/base por prompt e deixar área vazia para o texto já no prompt (composição pensada para copy). [CapCut](https://www.capcut.com/resource/ai-tools-for-website-hero-images)
- Gerar um mockup inteiro da dobra de cima como imagem, antes de ir para código. [MuleRun](https://blog.mulerun.com/p/how-to-design-a-website-hero-section-with-ai-2026/)
- Tamanhos citados: 1920x1080 desktop, 750x1334 mobile; fixar um estilo (foto realista ou render 3D) para manter consistência. [Trickle](https://trickle.so/tools/ai-generated-hero-image-page-builder)
- Salvar fundos como ativos reutilizáveis para as seções seguintes ficarem coerentes. [LTX Studio](https://ltx.studio/blog/create-website-backgrounds-with-ai)
- Personalização por anúncio/visitante existe como produto (Fibr), sem detalhe verificável. [Fibr](https://fibr.ai/faq/how-can-ai-help-create-unique-and-engaging-hero-images-for-my-website)

Receita sugerida para a CTW (é proposta minha, não achado de fonte):
1. Board gerado: sala escura, azul-marinho, letreiro ciano ao fundo, espaço livre à esquerda para o título.
2. Foto real da academia (PENDENTE, cliente fornece) com recorte do aluno/equipamento e estilização leve (duotone azul + rim light ciano) para encaixar na paleta.
3. Recorte vira camada PNG/WebP com transparência, entre o fundo e o letreiro (efeito de profundidade).
4. Peças soltas (anilha, halter) geradas ou recortadas viram sprites para a ação da hero.
5. Regra: pessoa de foto de IA só como ambientação, nunca como "aluno da CTW".

## 3. Elementos 3D que cabem em academia e como fazer leve

Candidatos: anilha (disco), halter, barra com anilhas, letreiro neon 3D, kettlebell.

| Técnica | Quando usar | Peso/risco | Fonte |
|---|---|---|---|
| Sprite / imagem PNG-WebP com parallax | Anilha, halter, foto recortada. Resolve 90% do efeito | Mais leve. Anima só `transform` e `opacity` | [web.dev](https://web.dev/articles/animations-and-performance) |
| CSS 3D transforms | Anilha girando, card inclinando, letreiro em camadas com `translateZ` | Sem segundo contexto de render; sem iluminação real | [DEV: CSS no lugar de WebGL](https://dev.to/thexper_f46a597a4e23988d2/why-i-rebuilt-my-rpg-map-editor-landing-page-with-css-instead-of-webgl-55gf), [LogRocket: CSS vs three.js](https://blog.logrocket.com/gpu-style-sheets-vs-three-js-building-a-3d-hero/) |
| three.js com modelo GLB | Só se precisar de rotação real e reflexo. Uma anilha ou halter, poucos polígonos | Renderer + loop + (bloom = vários passes). Pausar fora da tela e respeitar reduced-motion | [LogRocket](https://blog.logrocket.com/gpu-style-sheets-vs-three-js-building-a-3d-hero/) |
| Física 2D (Matter.js) | Ação da hero com objetos caindo e arrastáveis | ~25 kB gzip; cai de desempenho acima de centenas de corpos (ficar em menos de 20) | [Guia Matter.js](https://learnwithhasan.com/js-libraries/matter-js/) |

Notas de produção para three.js:
- Modelo de academia low-poly existe pronto: pacote de pesos no CGTrader cita cerca de 1.470 faces por anilha e 1.490 por halter, texturas 2048px. Conferir licença antes de uso comercial. [CGTrader pack](https://www.cgtrader.com/3d-model-packs/gym-weights-8630a7c4-615e-4772-a4c6-487bb3bace49), [Sketchfab barra](https://sketchfab.com/3d-models/power-lifting-barbell-weights-058485a236f84de3966d42b312b6d393)
- Draco reduz download, não melhora render; há relatos de crash em mobile (iOS Safari). Meshopt é citado como mais leve de decodificar. Textura grande costuma ser o peso real: evitar acima de 2048px, comprimir. Testar em aparelho real. [Fórum three.js: Draco](https://discourse.threejs.org/t/anyone-using-draco/3074.md), [Draco mobile](https://discourse.threejs.org/t/wasm-memory-access-out-of-bounds-using-dracoloader-on-mobile-browsers/22930.md), [grandes GLB](https://discourse.threejs.org/t/considerations-for-loading-large-glb-files/65842.md)
- Letreiro neon 3D: caminho usual é bloom seletivo com material emissivo acima do threshold (ponto de partida citado: strength 0.9, radius 0.5, threshold 0.8; testar). Bloom em three.js custa vários passes. [Fórum: selective bloom](https://discourse.threejs.org/t/selective-bloom-in-three-js/35345), [Neon materials](https://discourse.threejs.org/t/neon-illuminating-materials/55522), [Neon sign generator](https://discourse.threejs.org/t/create-a-neon-sign-generator/81521)
- Alternativa barata para o letreiro: SVG/PNG do logo com `filter: drop-shadow` ciano em camadas e `text-shadow`, animando só opacidade por tubo. Sem WebGL.
- Exemplo de gym em three.js: só achei o showcase "Boxing Gym Project" no fórum, sem código. [Fórum](https://discourse.threejs.org/t/boxing-gym-project/35369/4). `SEM FONTE FORTE` para um site de academia leve em 3D real.

Recomendação de peso: hero em sprites/CSS + (opcional) Matter.js. three.js só se o cliente exigir 3D giratório; nesse caso carregar depois do primeiro paint e com fallback de imagem estática.

## 4. Página viva: 5 ideias de ação na hero

Critério: curta (menos de 5 s), com física/peso, ligada a academia, rende print/vídeo para compartilhar, funciona com toque no celular.

| # | Ação | Como funciona | Peso técnico | Compartilhável |
|---|---|---|---|---|
| 1 | Puxar a barra, anilha cai com peso | Barra no topo da hero; usuário arrasta para baixo/solta; anilha desprende, cai, quica, treme a tela 2 frames, poeira ciano. Letreiro acende no impacto | Matter.js + 2 sprites, ou só CSS keyframes com easing de queda | Alto: som de "clang" opcional, frame do impacto é o print |
| 2 | Letreiro acende tubo por tubo ao toque | Logo apagado; toque/hover acende cada tubo em sequência com flicker real de neon, depois fica aceso | CSS/SVG, só opacity. Mais leve de todas | Médio-alto: marca em destaque, mas sem "peso" físico |
| 3 | Contador de repetições | Cada toque/arrasto é 1 rep: a anilha sobe e desce, número grande conta; na rep 10 o letreiro acende e aparece oferta | JS simples + CSS | Médio: gamifica, bom para story ("fiz 10 reps no site da CTW") |
| 4 | Empilhar anilhas na barra | Anilhas caem do topo, usuário arrasta e encaixa na barra; carga total (kg) vira número | Matter.js, mais UI e regras | Alto, mas mais trabalho e mais risco de bug em mobile |
| 5 | Lançar halter no chão | Segurar e soltar um halter: quica, rola, para; a sombra e um "boom" ciano marcam o impacto | Matter.js, 1 corpo | Médio: bonito, menos ligado à marca |

### Recomendação: ideia 1 (puxar a barra, anilha cai com peso), com o letreiro acendendo no impacto

Motivos:
1. Junta as duas coisas que definem a CTW: peso (academia) e o neon (marca). O ciano acende no momento do impacto, então o logo é o final da ação, não decoração.
2. Tem um momento fotografável claro (anilha no chão + letreiro aceso), que é o que as pessoas printam e compartilham.
3. Funciona com 1 gesto (arrastar/tocar), serve em celular, e dá para entregar em versão leve: 2 sprites + CSS, ou Matter.js com 1 a 3 corpos.
4. Degrada bem: sem JS ou com reduced-motion, mostra o estado final (anilha no chão, letreiro aceso), então a hero nunca fica vazia.
5. A ideia 2 (tubo por tubo) entra de graça como a sequência de acender no fim da ação 1, reaproveitando o trabalho.

Cuidados: peso percebido vem de easing (aceleração, quique curto, tremor de 2 a 4 frames), não de modelo 3D; pausar fora da tela; respeitar `prefers-reduced-motion`; som só depois de toque do usuário e desligado por padrão.

## Pendências
- Fotos reais da CTW e do espaço: PENDENTE (cliente).
- Licença de qualquer modelo 3D/sprite de terceiros: conferir antes de uso.
- Teste em celular real de qualquer versão com Matter.js ou three.js: não feito.
