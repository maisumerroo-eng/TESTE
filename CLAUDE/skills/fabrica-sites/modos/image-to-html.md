# Modo Image to HTML (imagem vira HTML fiel)

Três entradas, um método:
1. **Print ou mockup do usuário** (site que ele gostou, Figma exportado, foto de rascunho).
2. **Print de site de referência** (você tira com Playwright a 1440 e a 390).
3. **Boards gerados** (você desenha a página como imagens antes de codar: o passo de maior alavanca do Higgsfield). Um board genérico garante um site genérico.

Saída: HTML + CSS + JS puro, encaixado na estrutura do modo Híbrido quando for loja.

## Boards por parte (entrada 3)
- **Hero primeiro**: 2 ou 3 boards do hero; depois **um board por seção, na rodada dela**, em tamanho grande, com o board do hero aprovado como referência (mesma paleta, faixas, fonte e tratamento). Horizontal (16:9 ou 3:2), nunca uma página alta (o detalhe vira mingau). Lote com `generate_image_batch` só se o usuário pediu o site inteiro de uma vez, com o custo dito antes.
- **Modelo fixo**: Higgsfield `nano_banana_pro` (2 créditos, 2K), ou Runway Nano Banana Pro se o Higgsfield cair. `models_explore` só se esses falharem. Orce com `estimate_image_cost`.
- **Decisões (7 categorias) vêm do questionário do hero**, uma opção por categoria, a mesma em todos os boards, gravadas em `docs/hero-briefing.md`:
  - Tema, fundo, tipografia e hero: saem das perguntas de paleta, camadas e tom do título (tema: claro imaculado · escuro profundo, o mais gasto, pede um desvio · cor sólida de estúdio · neutro premium quieto).
  - Sistema de seções (bento modular · blocos editoriais alternados · pôsteres empilhados · galeria · grade suíça · fluxo assimétrico) e fio narrativo (artefato · jornada · ferramenta de precisão · sistema vivo · palco · dossiê): decida ao fim do hero.
  - Momento de segunda leitura (exatamente 1): sangria assimétrica · numeral gigante · troca de material · nota lateral vertical · macro na cor da marca.
- **Por seção**: âncora de composição e modo de fundo na ficha da parte (`templates/ficha-da-parte.md`), com a regra de reprovar repetição. O hero não abre em texto à esquerda e imagem à direita em 2 colunas genéricas.
- Receita do prompt: `website design mockup, desktop landing page section, [PAPEL DA SEÇÃO], [tema + palavras exatas da paleta], [tipografia] typography, [âncora de composição], [fundo], [fio narrativo], professional layout, clear hierarchy and spacing, award-winning web design, no watermark, no browser chrome`, com o título real. **Prompt longo e detalhado, nunca curto** (prompt curto sai fraco e genérico; o usuário reprovou): 150 a 300 palavras em inglês descrevendo cada camada da esquerda para a direita e de trás para a frente, posição de cada elemento (terço, canto, sobreposição), as 3 cores com hex e onde cada uma entra (60-30-10), fonte por estilo e peso, todo texto real em português entre aspas palavra por palavra, o objeto 3D (material, luz, sombra, ângulo), faixas e camadas (cor, inclinação, texto nelas), luz e clima, e no fim a lista do que não pode aparecer (marca real, URL falsa, texto extra, marca d'água). Economia de token vale para leitura e conversa, nunca para o prompt. Hero: no máximo 4 elementos de texto, um ponto focal, nada de dashboard falso.
- **Re-roll** (olhe cada board uma vez, em folha de contato): "sobreviveria no Dribbble de um estúdio ou parece template?" Genérico = re-role com direção mais forte, até 2 re-rolls; falhou 2 vezes, troque a escolha da categoria.
- Boards ficam em `referencias/boards/` (fora da publicação e do git).

## Análise antes de codar (por seção, olhando a imagem de novo)
- **Texto**: o que está escrito, quantas linhas, alinhamento. Adapte para copy real (`docs/copy.md`), nunca lorem.
- **Tipografia**: proporção entre display, título e corpo; contraste de peso; serifa ou sans; tom calmo ou agressivo.
- **Espaço**: título↔sub, texto↔CTA, gap entre cards, padding da seção, margem lateral. Fiel à lógica do espaçamento, não a pixel. Nunca comprima um board generoso.
- **Cor**: fundo, painel, onde o acento aparece, hierarquia de cor do texto, clima de borda e sombra.
- **Componentes**: tamanho, forma, raio, preenchido ou contorno dos botões; estrutura de card; divisórias. Detalhe pequeno ilegível: gere um close daquela região em vez de chutar.
- **Ritmo**: motivos repetidos (linhas finas, numerais, molduras de corte) que carregam a identidade.

## Fonte idêntica ao board (obrigatório)
1. `scripts/fonte/folha.js <board> x0,y0,x1,y1 "texto" "Fonte:peso|..." saida.png`: recorte do board em cima e as candidatas do Google Fonts embaixo; escolha no olho pelo desenho de "a", "g", "j", "ç" e "R" (a sobreposição de pixels de `casa.js` só serve para triagem de títulos grossos).
2. Calibre pelo board, não pelo olho: `linhas.py` mede a altura da maiúscula de cada linha e o espaço entre linhas; `mede.py` compara as caixas do menu, texto e botão. Ajuste `font-size` pela largura e `line-height` pelo passo entre linhas, até ficar a menos de 1%.
3. Pegadinha: acento colado (À, É) entra na medida da linha de cima e sugere fonte "mais estreita" que não existe. Meça linha por linha. Construtora (nov/2026): o board era Anton + Poppins puras.

## Regras anti-deriva (durante a montagem)
- Não simplifique seção diferente em linha genérica. Não junte sistemas de seção diferentes num padrão repetido.
- Não troque a paleta do board pelos tokens de costume. Quando seu hábito discorda do board, **o board ganha**.
- Chrome de página desenhado dentro do board de uma seção (menu, rodapé, pedaço da seção vizinha) não vale: só o conteúdo da própria seção.
- Sem caixa dentro de painel dentro de moldura que o board não mostra. Sem selinho, ponto, pílula ou confete de ícone que o board não mostra.
- CTA: o board decide posição e composição; o briefing decide o rótulo. Cada CTA com identidade própria (ver `qualidade.md` › CTA).
- Ambiguidade, nesta ordem: preserve a linguagem visual, a lógica de layout, a família de componentes, o nível de polimento; gere um close; regenere o board; só então escolha a leitura fiel mais fácil de implementar. Nunca preencha dúvida com padrão genérico.

## Laço de fidelidade
O teste e o limite de rodadas moram na ficha: `templates/ficha-da-parte.md` › Teste de pronto (até 3 rodadas por parte). Aqui só o que é específico:
- Print ou mockup do usuário: `python3 <esta skill>/scripts/compara.py <imagem.png> <url> --saida docs/compara-<secao>` dá similaridade (meta 85 ou mais), as faixas mais diferentes e o lado a lado; abra só o lado a lado.
- Board gerado é a especificação visual: vale o teste da ficha, não a similaridade.
- Celular: o board é desktop. O celular segue a pergunta 10 do questionário (testar lado a lado e outra composição a 390 px); só empilha o que vem depois (ações, confiança).

## Limites honestos
- Print de site real: copie estrutura e ritmo, nunca textos, fotos, logo ou nome da marca.
- Fontes do print podem ser pagas: escolha a mais próxima no Google Fonts e diga qual.
- Ferramenta externa opcional (no PC, com chave própria): `abi/screenshot-to-code` no GitHub. O método acima já cobre sem custo extra.
