# Board do Higgsfield para código de verdade (camadas, 3D leve, animação)

Procedimento para o modo Higgsfield + Image to HTML: o que a imagem mostra (faixas, cores de bloco, objeto 3D, texto atrás e na frente, ornamentos) vira camada real em HTML/CSS/JS. Origens entre parênteses: (taste) taste-skill e imagegen-skills, (emil) emilkowalski/skills, (iart) iart-ai, (3dweb) skill 3d-web-experience, (nosso) regra desta fábrica sem fonte externa. O board ganha de qualquer hábito seu (image-to-html.md).

## A. Ler o board: inventário antes de codar
1. Um board horizontal por seção, grande e legível. Detalhe ilegível: gere um close novo da região, não recorte o board velho (imagegen).
2. Escreva o inventário em `docs/camadas-<secao>.md`, de trás para a frente: fundo (cor, gradiente, textura, grão), faixas e blocos de cor, painéis, tipografia gigante de fundo, objeto 3D/produto, tipografia da frente, sombras e reflexos, ornamentos (linhas finas, numerais, molduras, selos) (nosso).
3. Medir em proporção, não em pixel: largura de cada faixa em % da tela, altura do título em vw, margens, ângulo das faixas inclinadas, posição do objeto (centro em %), quanto do objeto vaza para fora do quadro (imagegen, nosso).
4. Cores: pegue hex do board com amostra de pixel (ffmpeg/PIL), nunca "parecido". Uma variável CSS por cor, nomeada pelo papel (imagegen, nosso).
5. Texto: transcreva o que está legível e troque por copy real; conte linhas, alinhamento, peso, serifa ou sans, calmo ou agressivo (imagegen).
6. Separe o que é asset do que é CSS: objeto, foto e textura rica = imagem recortada (alfa); faixa, bloco, linha, selo, gradiente = CSS ou SVG (nosso). Texto de verdade nunca fica dentro de imagem.
7. Pergunta de corte: o elemento aparece em mais de uma seção? Vira componente com variável (nosso).

## B. Reconstruir camada a camada
- Cada seção é um `position: relative; isolation: isolate` com camadas absolutas e `z-index` por papel: 0 fundo, 1 faixas, 2 texto gigante de fundo, 3 objeto, 4 texto da frente, 5 ornamentos (nosso).
- Texto atrás e na frente do objeto: o mesmo título em dois elementos, o de trás no z 2, o objeto PNG/WebP com alfa no z 3, e só a parte que deve cobrir o objeto repetida no z 4 com `clip-path` (nosso).
```css
.titulo--tras{z-index:2} .obj{z-index:3} .titulo--frente{z-index:4;clip-path:inset(0 0 55% 0)}
```
- Mix de fontes: no máximo 2 famílias; display gigante com `clamp(4rem, 14vw, 16rem)` e `line-height` .85; entrelinha e tracking copiados do board, nunca o padrão do navegador (imagegen, nosso).
- Faixas e ribbons inclinados: `clip-path: polygon()` no bloco de cor, não `rotate` no container, para o texto interno ficar reto; fita dobrada = 2 polígonos mais um triângulo escuro de dobra (nosso).
- Faixa de texto em loop (marquee) só se o board mostra; senão é estática (taste: sem marquee gratuito).
- Cores diferentes por seção: tokens por seção (`--bg`, `--ink`, `--accent`) no `<section>`, a troca acontece na borda da faixa e não em degradê, se o board mostra corte seco (nosso).
- Sombra do objeto: elipse com `radial-gradient` + `blur`, não `drop-shadow` pesado; reflexo = cópia espelhada com `mask-image` (nosso).
- Grão e vidro: ruído SVG `feTurbulence` com opacidade no máximo .06 contra banding; vidro = blur + alfa + borda mais clara + sombra interna, só sobre fundo cheio (iart).
- Nada que o board não mostra: sem caixa dentro de caixa, sem pílula, sem selo, sem confete de ícone (imagegen, taste).
- Altura de seção: 1 ou 2 telas a 1440x900, bordas esquerda e direita iguais (taste).

## C. Profundidade e 3D leve
- Ordem de custo: 1) PNG com alfa em camadas, 2) parallax por camada em CSS/transform, 3) foto 3D com mapa de profundidade (WebGL 2D), 4) three.js com GLB. Só suba um degrau se o board exigir (nosso, 3dweb: "3D só quando serve").
- Parallax por camada: cada camada recebe `--p` (0 a 1) vindo de scroll ou ponteiro; `translate3d` proporcional à profundidade (fundo .02, objeto .06, texto da frente .10). Só `transform` (emil, iart).
- Foto 3D: recorte o objeto, gere o mapa de profundidade (Depth Anything ou o modelo de profundidade do Higgsfield), shader de deslocamento de UV por `depth * ponteiro`, amplitude pequena (2 a 4% do lado) para não rasgar a borda (nosso).
- three.js só para objeto girável de verdade: GLB abaixo de 5 MB, até 100 mil triângulos no celular, Draco + WebP, pixel ratio 1 no celular, carregamento preguiçoso (3dweb).
- Todo canvas WebGL tem fallback: detectar WebGL e mostrar o still do board; indicador de carregamento; canvas nunca captura o scroll (3dweb).
- Câmera e canvas guardados contra tamanho 0x0 na primeira carga, e pré-aquecer shader antes do primeiro momento grande (rebuild).
- Celular: still em alta resolução + revelação leve por transform; WebGL pesado vira imagem (taste, rebuild).

## D. Animação
- Antes de animar: com que frequência o usuário vê isto? Sem propósito nomeado (feedback, orientação espacial, estado, explicação), não anima (emil).
- Propriedades: `transform` e `opacity`; `clip-path` e `filter` só em momento dedicado; nunca width, height, top, left, margin (emil, taste, iart).
- Curvas: entrada com `cubic-bezier(.23,1,.32,1)` ou `(.22,1,.36,1)`; movimento na tela `(.77,0,.175,1)`; linear só para loop e para scrub; nunca `ease-in` e nunca `scale(0)`: comece em .95 com opacity 0 (emil, taste).
- Durações: hover 120 a 180 ms, painel 200 ms, entrada de hero total cerca de 1,1 s, foto assentando de 1.05 para 1 em 1,1 s (emil, taste).
- Entrada orquestrada do hero: papéis líder, apoio, decoração. Título sobe linha a linha (700 ms, 80 ms entre linhas), depois subtítulo e botões sobem 12 px (520 ms, 60 ms de passo); decoração só dá fade; imagem principal nunca começa escondida; uma vez por visita (choreograph, taste).
- Stagger: 30 a 80 ms em produto, 100 a 150 ms em hero; atrasos que encolhem; saídas juntas e mais curtas (emil).
- Scroll: scrub ligado à barra (volta ao rolar para cima), estado final nos dois extremos, pino só com `position: sticky` dentro da própria seção (taste). `animation-timeline: view()` nativo quando houver; fallback com IntersectionObserver ou `scroll` passivo escrito em variável CSS uma vez por quadro. GSAP ScrollTrigger só se a seção pedir; com Lenis, um único loop no ticker do GSAP (iart).
- Não revele card, linha ou foto a cada seção ao rolar: só o hero e 1 ou 2 momentos dedicados por página (taste).
- Reduced motion em três níveis: remove parallax, zoom grande, rotação 3D, pino e marquee; encurta o resto para fade de até 200 ms; mantém fades de cor e foco (iart). Estado final sempre visível sem JS (taste).
- Hover só com `(hover:hover) and (pointer:fine)`; `will-change` só durante a animação (emil, iart).

## E. Checklist de fidelidade board x HTML
1. Lado a lado a 1440 e 390 (`scripts/compara.py`); máximo 3 voltas por seção; meta "parece o mesmo site" (image-to-html.md).
2. Cada camada do inventário existe no DOM com o z-index certo; nenhuma virou imagem achatada com texto.
3. Cores batem por amostra; fontes batem em proporção e peso; texto do board substituído por copy real.
4. Objeto: mesma posição, escala, vazamento e sombra; texto passa atrás e na frente como no board.
5. Faixas: ângulo, largura e cor iguais; corte seco onde o board tem corte seco.
6. Sem elemento extra e sem seção simplificada em "linha genérica" (imagegen).
7. Movimento: só transform/opacity, hero entra uma vez, scroll volta ao rolar para cima, reduced-motion testado.
8. Celular 390 px: pôster lado a lado (título | objeto), como pede o usuário, sem canvas pesado, sem rolagem horizontal; peso total dentro do orçamento.
9. Quadros-chave em contact sheet (início, meio, fim) conferidos antes de entregar (iart: seek-shot/contact-sheet como ideia; rodar só scripts nossos).
