# Board do Higgsfield para código de verdade (camadas, 3D leve, animação)

Procedimento para o modo Higgsfield + Image to HTML: o que a imagem mostra (faixas, cores de bloco, objeto 3D, texto atrás e na frente, ornamentos) vira camada real em HTML/CSS/JS. Origens entre parênteses: (taste) taste-skill e imagegen-skills, (emil) emilkowalski/skills, (iart) iart-ai, (3dweb) skill 3d-web-experience, (nosso) regra desta fábrica sem fonte externa. O board ganha de qualquer hábito seu (image-to-html.md).

## A. Ler o board: inventário antes de codar
1. Um board horizontal por seção, grande e legível. Detalhe ilegível: gere um close novo SÓ dele. Base, fitas, logo e peças saem do próprio board (`hero-identico.md`), nunca refeitas ou redesenhadas.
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
- Texto gigante que passa sobre o objeto ou sobre a faixa de cor: scrim ou máscara de fade (degradê da cor do fundo, máscara lateral, desfoque suave atrás) e contraste medido na pior região amostrada (4.5:1; 3:1 em texto grande), nunca opacidade solta (imagegen, taste).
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
- Foto quase 3D (receita aprovada, caneca da Doce Vício): foto do produto com fundo recortado (alfa) + mapa de profundidade do Depth Anything V2 Small em ONNX na CPU (`onnx-community/depth-anything-v2-small`). Normalize a profundidade só DENTRO do objeto e some um cilindro suave para dar volume. Zere o RGB dos pixels transparentes (evita borda colorida no WebGL). Shader com 3 passos de parallax por `depth * ponteiro` (amplitude 2 a 4% do lado, para não rasgar a borda) mais uma faixa de brilho que corre. Entrada: mouse, giroscópio (iOS pede permissão) e balanço quando parado. Vapor e partículas em canvas 2D separado. Fallback = a foto. Camada de fundo andando ao contrário (`--tx`/`--ty`) dobra a sensação de profundidade.
- three.js só para objeto girável de verdade: GLB abaixo de 5 MB, até 100 mil triângulos no celular, Draco + WebP, pixel ratio 1 no celular, carregamento preguiçoso (3dweb).
- Todo canvas WebGL tem fallback: detectar WebGL e mostrar o still do board; indicador de carregamento; canvas nunca captura o scroll (3dweb).
- Câmera e canvas guardados contra tamanho 0x0 na primeira carga, e pré-aquecer shader antes do primeiro momento grande (rebuild).
- Celular: composição dinâmica, testada no 390 (`celular.md`); still em alta resolução + revelação leve por transform; WebGL pesado vira imagem (taste, rebuild).

## D. Animação
- Decida cada movimento com a skill `animate` (deve animar? propósito, propriedade, curva, duração, interrupção). Regras de execução, ação da hero e laço de convite: `acao-na-hero.md`. Movimento reduzido: `qualidade.md`.
- Motivo, lista fechada (um por movimento, registrado na ficha): feedback, consistência espacial, indicar estado, evitar mudança brusca, explicação (a mensagem da parte), delight (só em momento raro: hero, selo, sucesso). Registre a frequência (visto uma vez pode durar mais; hover quase imperceptível) e até 3 candidatos rejeitados.
- Só `transform` e `opacity`; `clip-path` e `filter` só em momento dedicado; nunca width, height, top, left, margin. Curvas: entrada `cubic-bezier(.23,1,.32,1)`; nunca `ease-in` nem `scale(0)` (comece em .95 com opacity 0). Hover só com `(hover:hover) and (pointer:fine)`; `will-change` só durante a animação.
- Entrada do hero orquestrada (líder, apoio, decoração): título linha a linha (700 ms, 80 ms entre linhas), depois apoio sobe 12 px (520 ms); imagem principal nunca começa escondida; uma vez por visita.
- Limite: a hero tem a ação; cada parte tem no máximo 1 momento forte (nunca dois seguidos, nunca em card). Proibido revelar card, linha ou foto genérica a cada rolagem.
- Scroll: rolagem nativa por padrão, com `animation-timeline: view()` ou `scroll()` e fallback leve (IntersectionObserver ou `scroll` passivo escrito em variável CSS uma vez por quadro). Pino só com `position: sticky` dentro da própria seção; estado final nos dois extremos. Lenis ou smooth-scroll só quando uma seção pinada exigir, com motivo na ficha, desligado em movimento reduzido e no celular.

## E. Fidelidade board x HTML
Teste de pronto (desfoque, diferencial, motivo, sobreposição 50%, 390): `templates/ficha-da-parte.md`. Método de montagem e conferência numérica: `hero-identico.md` (`scripts/hero/`). Só extra de camadas: cada camada do inventário existe no DOM com o z-index certo; nenhuma virou imagem achatada com texto; faixas com ângulo, largura e cor iguais, corte seco onde o board tem corte seco; nenhum elemento extra nem seção simplificada em "linha genérica". Conferir também o celular (`celular.md`) e o peso (`qa.mjs`).

## Recusado de propósito (não propor de novo)
- E33 Sem parallax, sem inclinação, nada se move no scroll: recusado; a régua usa profundidade por camadas (mouse, giroscópio) e `animation-timeline: view()` num site mega estilizado.
- E34 WebGL e efeito só em negócio tech: recusado; a escada de custo (PNG, parallax, foto quase 3D, three.js) é decidida pelo board, não pelo setor (a caneca da Doce Vício foi aprovada).
- E35 No celular, texto primeiro e objeto embaixo: recusado como regra; o pôster lado a lado é uma possibilidade forte, testada no 390, e empilhar sem testar é o que se evita (`celular.md`).
- E36 Fato "plausível" marcado como assumido e foto de banco de substituição: recusado; sem dado é `PENDENTE` visível, risco real de horário ou preço inventado.
- E37 Alvo "empresa profissional neutra" e hero sempre calma: recusado; a régua é faixas, painel de cor, palavra gigante, selo físico, CTA com identidade.
- E38 "Nunca recorte imagem antiga, gere de novo": recusado; recortar e editar o próprio board é o método aprovado (regenerar muda a perspectiva e a peça).
- E39 Tabela do Animate.css (bounceIn, tada, fadeInUp em tudo): recusado; é a "animação em tudo" proibida e quebra a regra de propósito nomeado.
- E40 Sorteio de hero, paleta e momento; pipeline Godot/Meshy: recusado; o usuário é o gosto (escolha clicável) e o 3D é leve (foto, profundidade, WebGL), sem PC local nem geração paga.
