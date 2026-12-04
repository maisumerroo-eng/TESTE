# Celular: composição dinâmica, testada no 390

Vale para a hero e para cada parte. O celular é parte do design, não consequência do desktop.

## Composição
- O pôster lado a lado (título | objeto, com sobreposição) é uma possibilidade FORTE, não regra. Use quando o objeto e o texto cabem juntos e a sobreposição fica legível (deu certo na Doce Vício e na construtora; o recorte vem da região do objeto no board).
- Quando não couber, proponha outra composição (objeto sangrando pela borda, título menor sobre a base do objeto, faixa de cor separando) e teste as duas no 390 antes de escolher.
- A regra a evitar é empilhar o objeto em cima do texto POR PADRÃO, sem testar (o usuário reprovou na Doce Vício: perdeu impacto). Empilhar só se vencer o teste lado a lado.
- Isto não contradiz a proibição do hero genérico em 2 colunas: pôster é composição do board, com sobreposição.
- Ações (botões) em largura total embaixo, alvo de 44 px ou mais. A hero cabe numa tela (CTA e objeto inteiro dentro da dobra) em 390x844; `qa.mjs` mede o CTA também a 1280x720, 1024x768 e 820x1180.

## Base técnica (todo site)
- `min-height: 100svh` (nunca `100vh`; `dvh` só em casca de app). `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` e `env(safe-area-inset-*)` em barra fixa.
- `-webkit-tap-highlight-color: transparent`; `touch-action: manipulation` em controles; campos com `font-size: 16px` (senão o iOS dá zoom); `user-select: none` só em controles; `theme-color` por esquema claro e escuro.
- `:hover` só em `(hover:hover) and (pointer:fine)`; feedback no `:active` ou `pointerdown`.
- Canvas e WebGL: `touch-action: pan-y` (não rouba a rolagem), sem canvas pesado (WebGL vira still), 0x0 guardado na primeira carga.
- Gaveta, sheet e carrossel arrastáveis: limiar de 10 px, arraste 1:1, soltura com velocidade e destino projetado, borda elástica (`modos/fluido.md`).
- Fileira de miniaturas: `flex: 1 1 0; min-width: 0`. Overflow horizontal zero a 320 px (`qa.mjs`).
- Teste em aparelho de verdade quando possível; emulação não pega barra de endereço nem teclado.

## Teste
Marque na ficha da parte: composição escolhida, a alternativa testada e por que uma venceu (1 linha). `qa.mjs` cobre overflow, toque e dobra; "o pôster ficou legível" só o olho confere (print do 390).
