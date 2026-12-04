# Qualidade: o site não pode ter cara de IA

Fonte única de proibidos e checklist. Lista de palavras: `cliches.txt` (o `qa.mjs` confere).

## Antes de desenhar
- Negócio: o que vende, para quem, qual a UMA ação (WhatsApp, agendar, comprar, orçamento), cidade/região.
- Referência do usuário: siga com fidelidade (estrutura, ritmo, tipografia, clima). Não "melhore" trocando por layout padrão.
- Identidade do cliente (logo, cores, fotos, Instagram) quando existir. Sem identidade: direção visual numa frase ("editorial, creme e verde-musgo, serifada") e mantenha até o fim.
- Um elemento assinatura por site. Um momento interativo desenhado que o visitante executa no meio da página.

## Proibido no visual
- Emoji em qualquer lugar. Ícone só SVG de biblioteca (Lucide etc.), traço consistente, e só quando ajuda.
- Gradiente roxo/azul/rosa, texto em gradiente, glow, blobs flutuando, glassmorphism por padrão, sombra pesada e tudo muito arredondado.
- **Paletas banidas como padrão.** A paleta nasce do questionário (logo, objeto-símbolo, 60-30-10, `ux-retencao.md` §1); esta lista serve para CONFERIR o resultado, não para escolher. Cor que é o material do nicho (creme de papel, marrom de café, azul de planta) passa; combinação de reflexo não. Assinaturas conhecidas de IA, só se a marca do cliente pedir: grafite + laranja/âmbar; quase preto + neon ciano/verde/azul; bege/creme + latão/argila/bordô; roxo/violeta brilhando em qualquer coisa. Também: repetir a família de paleta do site anterior. Prefira: cor sólida de estúdio, claros cromáticos com um acento inesperado, duotone fotográfico. Um acento, decidido, defendido em uma linha.
- Grade de 3 cards iguais (ícone, título, duas linhas) repetida em várias seções.
- Hero centralizado com título, subtítulo e dois botões lado a lado como única composição; hero genérico em 2 colunas (bloco de texto de um lado, foto solta do outro). Isto NÃO proíbe o pôster do board, em que título e objeto grande se sobrepõem na mesma composição, no desktop e no celular.
- No celular: objeto empilhado em cima do texto sem ter testado o pôster lado a lado no 390 (`referencias/celular.md`).
- Paleta e componente padrão de framework sem personalização (indigo do Tailwind, botão azul padrão).
- Escuro com neon por padrão. Tela pura `#000` ou `#fff`: use um quase-preto ou quase-branco da marca.
- Animação em tudo (fade-up em todo elemento, card pulando no hover). Poucas, com motivo nomeado (`templates/ficha-da-parte.md`) e movimento reduzido (bloco abaixo).
- Imagem de banco genérica, placeholder cinza, imagem quebrada.

## Proibido no texto
- Tudo em `cliches.txt`. Botão vago ("Saiba mais", "Clique aqui"): use verbo + objeto ("Pedir orçamento no WhatsApp", "Ver cardápio").
- Travessão no meio de frase. Lista de três adjetivos. Pergunta retórica de abertura. Frase de efeito vazia.
- **Sinais quietos** (releia o corpo procurando): "não é só X, é Y"; falsas faixas "de X a Y" que são só lista; atribuição vaga ("muitos especialistas dizem"); final grandioso genérico ("o futuro é promissor").
- Exceção que importa: recurso de marca **escolhido de propósito** no briefing (um trio desenhado "Colher. Coar. Servir.", um staccato planejado) é ofício, não sinal.
- **Sinais de segunda geração** (aviso no `qa.mjs`; o conserto é fato ou decisão, nunca sinônimo): tira de 3 números acima de rótulos de uma palavra; título "X. Y." repetido; par "Quatro projetos, quatro problemas"; palavra de virtude sobre si (honesto, genuíno, de verdade, sem enrolação, com carinho); fecho de piada em todo parágrafo; rodapé "Feito com amor desde 2019" (data inventada); detalhe inventado para parecer específico (lote, horário exato).
- Lorem ipsum, texto de enchimento, seção só para "completar".
- **Dado inventado**: depoimento, número ("+500 clientes", "98%"), avaliação, selo, preço, endereço, horário. Falta = fora da página ou `PENDENTE` + aviso.

## Fazer
- **Estrutura**: seções escolhidas pelo que converte este negócio (`negocios/<tipo>.md`), não por receita. Ritmo variado: larga e estreita, texto à esquerda e à direita, lista e editorial. Pelo menos 3 âncoras de composição. Escala fixa de espaço (4/8/16/24/48/96).
- **Tipografia**: no máximo 2 famílias (mais uma mono para rótulos, se fizer sentido). Nunca Inter/Roboto/Arial como display. Hierarquia por tamanho, peso e entrelinha juntos, não por cor e sombra. Espaçamento por tamanho, nunca um valor só: display grande negativo (cerca de -0,02em), corpo 0, texto pequeno levemente positivo; entrelinha inversa (título 1,0 a 1,1, corpo 1,5). Espaços em `rem` para o texto ampliado não quebrar o layout.
- **Cor**: tricolor 60-30-10 explicada pela teoria das cores (60 = cor do material do nicho, 30 = marca ou painel, 10 = complementar só na ação; `ux-retencao.md` §1). Contraste AA, inclusive texto sobre objeto ou faixa. Tokens no `:root`; nenhuma cor solta no meio do CSS.
- **Texto**: específico do negócio (serviço real, bairro, diferencial verificável), na voz da marca e nas palavras dos compradores (`docs/negocio.md`). Frases curtas. Uma luxuosa e uma streetwear são ambas simples, mas não soam iguais.
- **Imagem**: fotos reais do cliente sempre que houver; geradas no mesmo mundo (paleta, luz, tratamento) entre si; `object-position` por imagem para o celular não cortar o rosto; `width`/`height` ou `aspect-ratio`; `loading="lazy"` abaixo da dobra.
- **CTA com identidade**: nada de `.btn-primary` carimbado na página toda. Cada CTA desenhado no componente dono dele, com interação própria (link cuja seta percorre uma linha, rótulo que se abre revelando o destino, carimbo que "imprime" no clique, cupom que "rasga" no hover, alvo de visor que fecha em volta do rótulo). Teste: cubra o rótulo, dá para saber de qual site é o botão?
- **Microinteração** discreta que mostra o que é clicável (hover, foco, transição curta). Feedback no `pointerdown` (`:active`), não no fim do clique. Menu e popover nascem do botão (`transform-origin` no gatilho) e saem pelo mesmo caminho que entraram. Gesto de arrastar: `modos/fluido.md`.

## Técnica
- HTML semântico, títulos em ordem, `alt` em toda imagem, foco visível, área de toque de 44 px (`qa.mjs` mede), Esc fecha drawer e modal. Marcos: `<nav>`, `<main id="main" tabindex="-1">`, `<footer>`, link de pular para `#main`, `aria-hidden="true"` em decoração.
- **Armadilhas que todo site novo repete**: header selecionado por `#header` (nunca `[data-header]`: o `body` casa junto); reveal sempre como `.js .reveal`, com a classe `js` posta no `<head>` (sem JS o conteúdo aparece); movimento de scroll com `animation-timeline: view()` dentro de `@supports` e `@media (prefers-reduced-motion: no-preference)`, animando `scale`/`translate` individuais para não brigar com o `transform` do hover; fileira de miniaturas no celular com `flex: 1 1 0; min-width: 0` (largura fixa estoura 390 px).
- **Base de celular** (`referencias/celular.md`): hero com `min-height: 100svh` (nunca `100vh`), `viewport-fit=cover` + `env(safe-area-inset-*)`, `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, campos com 16 px, `:hover` só em `(hover:hover) and (pointer:fine)`, feedback no `:active`, `theme-color` por esquema; canvas com `touch-action: pan-y`.
- **Orçamento de peso** (`qa.mjs` mede e mostra ao usuário): hero até 400 KiB, demais fotos até 250 KiB (reprova acima de 800), imagens somando até 2400 KiB, no máximo 4 arquivos de fonte (2 famílias, `display=swap`), imagem com largura natural acima de 2,2x a exibida pede reexportar, `<img>` com `width`/`height` e `loading="lazy"` abaixo da dobra, no máximo 4 canvas WebGL vivos, CLS abaixo de 0,1. Compressão: `scripts/comprimir.py`.
- Contraste medido, não chutado: 4.5:1 texto, 3:1 texto grande e borda de controle. Texto sobre objeto, faixa ou foto leva scrim ou máscara (degradê da cor do fundo, máscara lateral) e é medido no pior ponto, nunca opacidade solta.
- Dimensione bloco de texto em `ch` no próprio elemento de texto, não no contêiner. `overflow-x: clip` no `html` e no `body` (com `hidden` antes como recuo). Decoração absoluta nunca colide com conteúdo. Linha de texto alinha pela linha de base.
- `<title>`, description, favicon SVG e Open Graph com o texto real do cliente (`og:image` e `og:url` absolutos: `<!-- DEPLOY STEP -->` e ajuste na publicação). Link de WhatsApp sempre com `?text=` pronto.
- Formulário: diga onde a mensagem termina (WhatsApp, mailto, Formspree, só tela de sucesso) e faça o sucesso combinar com a verdade. LGPD: formulário que coleta dado pessoal leva aviso curto e link de privacidade (`PENDENTE` se o cliente não tiver).
- **Pior caso** antes de entregar (restaurante, e-commerce, catálogo): título longo no pôster 390 ("Apartamentos", "Confeitaria artesanal"), item de 60 caracteres, preço `null`, categoria vazia, item sem foto, 60 itens, "R$ 1.234,56". Defesas: `overflow-wrap: anywhere`, `min-width: 0` em coluna de texto, `-webkit-line-clamp` em card, alvo mínimo de 165 px na grade de 3 colunas.

## Movimento reduzido (fonte única; os outros arquivos só apontam para cá)
- Escreva o efeito elaborado dentro de `@media (prefers-reduced-motion: no-preference)` (opt-in). Rede global com `0.01ms`, nunca `0s` (quebra JS que espera `transitionend`). Nunca `transform: none !important` geral: reaplique os transforms posicionais por breakpoint.
- Três níveis: remove parallax, zoom grande, rotação 3D, pino, marquee, giroscópio e rotação automática; encurta o resto para fade de até 200 ms; mantém fade de cor e foco. Vídeo e WebGL pesado não carregam: vale o still.
- Estado final visível: sem JS e com movimento reduzido nada fica invisível (`qa.mjs` confere os dois). Mecanismo e relógio de segurança: `referencias/acao-na-hero.md`.
- Vale ao vivo, nas duas direções: ouça `matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', ...)`; ao ligar, fixe os estados finais e pare os motores JS; ao desligar, desfaça o que fixou. Vidro e blur: trate `prefers-reduced-transparency` (vira sólido) e `prefers-contrast: more` (fundo quase sólido e borda marcada); nunca vidro claro sobre vidro claro (`modos/fluido.md` §8).

## Direção e piso (vale para todo site, vídeo ou não)
- Uma direção tirada do mundo do assunto comanda paleta, tipo, movimento e imagem. Um elemento assinatura: se o removesse e a página mal mudasse, não é assinatura. Duas seções vizinhas nunca com o mesmo esqueleto. Acento em dose rara (ação, foco, 1 ou 2 ênfases). Tela nunca `#000` ou `#fff` puros.
- Fontes enxutas aos pesos usados, com `preconnect`. Alvos de toque sob `(pointer: coarse)` sem trocar o `display` do elemento (um `inline-flex` solto desalinha o rótulo). `:focus-visible` estilizado no acento.
- Os visuais de reflexo de IA só valem quando SÃO o mundo do assunto (ateliê de cerâmica vive em creme e terracota); diga o desvio em voz alta.

## Checklist de entrega (único; SKILL.md e agentes apontam para cá)
- [ ] `qa.mjs` sem falha em 1440, 390, 320 e 768 (overflow, toque, imagem, alt, emoji, travessão, clichê, erro JS, meta, WhatsApp com texto, peso, sem JS, movimento reduzido, CTA na dobra a 1280, 1024, 820). Avisos lidos e decididos. Falso positivo: `docs/qa-renuncias.md` com motivo.
- [ ] Teste de pronto da parte feito (`templates/ficha-da-parte.md`): desfoque, diferencial, motivo de cada animação, sobreposição com o board.
- [ ] Corpo relido atrás dos sinais quietos e de segunda geração; nenhum dado inventado; pendências listadas ao usuário.
- [ ] Cores e fontes seguem a identidade ou o questionário; paleta banida só com pedido.
- [ ] Seções sem o mesmo layout de cards repetido; ritmo variado.
- [ ] Links reais (WhatsApp, Instagram, mapa) funcionando. Regra legal do setor cumprida (`negocios/<tipo>.md`).
- [ ] Movimento reduzido testado também ao vivo; celular 390 conferido (`referencias/celular.md`), de verdade quando possível.
- [ ] Passe de olhos frescos por último: algum elemento flutua sem lugar, um passo sem imagem, um card estilizado diferente dos irmãos, trecho que lê como enchimento?
