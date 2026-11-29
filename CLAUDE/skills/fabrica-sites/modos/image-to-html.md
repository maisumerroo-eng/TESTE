# Modo Image to HTML (imagem vira HTML fiel)

Três entradas, um método:
1. **Print ou mockup do usuário** (site que ele gostou, Figma exportado, foto de rascunho).
2. **Print de site de referência** (você tira com Playwright a 1440 e a 390).
3. **Boards gerados** (você desenha a página como imagens antes de codar: o passo de maior alavanca do Higgsfield). Um board genérico garante um site genérico.

Saída: HTML + CSS + JS puro, encaixado na estrutura do modo Híbrido quando for loja.

## Boards gerados (entrada 3)
- **Um board horizontal por seção** (16:9 ou 3:2), nunca uma página inteira alta (o detalhe vira mingau). 6 seções = 6 boards.
- Modelo forte de imagem (`models_explore` type image; prefira o de melhor qualidade de layout), qualidade HIGH explícita. Orce com `estimate_image_cost` e mande todos juntos com `generate_image_batch`.
- **Escolha combinatória, gravada em `docs/briefing.md` antes do primeiro prompt** (uma opção por categoria, a mesma em todos os boards):
  - Tema: claro imaculado (papel, creme, tinta escura) · escuro profundo (o mais gasto; precisa de um desvio) · cor sólida de estúdio (verde-garrafa, bordô, azul royal, vermelhão) · neutro premium quieto (osso, areia, pedra).
  - Fundo: grade técnica · sólido com profundidade suave · imagem cinematográfica sangrada · textura tátil de papel/material.
  - Tipografia: grotesca limpa · grotesca refinada · display expressiva · condensada de impacto · serifa editorial + sans · suíça racional.
  - Hero: minimalista centralizado · dividido assimétrico · polaroids espalhadas · tipografia gigante em linha · editorial deslocado · imagem enorme com texto contido.
  - Sistema de seções: bento modular · blocos editoriais alternados · pôsteres empilhados · galeria · grade suíça · fluxo premium assimétrico.
  - Fio narrativo (1, em tudo): artefato/colecionável · jornada/marcos · ferramenta de precisão · sistema vivo · palco/holofote · arquivo/dossiê.
  - Momento de segunda leitura (exatamente 1): sangria assimétrica · numeral gigante como estrutura · troca de material · nota lateral vertical · macro na cor da marca.
- Variedade obrigatória: pelo menos 3 âncoras de composição diferentes no site. O hero **não** abre em texto à esquerda e imagem à direita (o padrão mais gasto de IA).
- Receita do prompt: `website design mockup, desktop landing page section, [PAPEL DA SEÇÃO], [tema + palavras exatas da paleta], [tipografia] typography, [âncora de composição], [fundo], [fio narrativo], professional layout, clear hierarchy and spacing, award-winning web design, no watermark, no browser chrome`, com o título real que vai ser usado.
- Hero: no máximo 4 elementos de texto, um ponto focal, nada de dashboard falso.
- **Re-roll** (olhe cada board uma vez, em folha de contato): "sobreviveria no Dribbble de um estúdio ou parece template?" Genérico = re-role com direção mais forte. Até 2 re-rolls; falhou 2 vezes, troque a escolha da categoria.
- Boards ficam em `referencias/boards/` (fora da publicação e do git).

## Análise antes de codar (por seção, olhando a imagem de novo)
- **Texto**: o que está escrito, quantas linhas, alinhamento. Adapte para copy real (`docs/copy.md`), nunca lorem.
- **Tipografia**: proporção entre display, título e corpo; contraste de peso; serifa ou sans; tom calmo ou agressivo.
- **Espaço**: título↔sub, texto↔CTA, gap entre cards, padding da seção, margem lateral. Fiel à lógica do espaçamento, não a pixel. Nunca comprima um board generoso.
- **Cor**: fundo, painel, onde o acento aparece, hierarquia de cor do texto, clima de borda e sombra.
- **Componentes**: tamanho, forma, raio, preenchido ou contorno dos botões; estrutura de card; divisórias. Detalhe pequeno ilegível: gere um close daquela região em vez de chutar.
- **Ritmo**: motivos repetidos (linhas finas, numerais, molduras de corte) que carregam a identidade.

## Fonte idêntica ao board (obrigatório)
1. `scripts/fonte/folha.js <board> x0,y0,x1,y1 "texto" "Fonte:peso|..."`: recorte do board em cima e as candidatas do Google Fonts embaixo; escolha no olho pelo desenho de "a", "g", "j", "ç" e "R" (a sobreposição de pixels de `casa.js` só serve para triagem de títulos grossos).
2. Calibre pelo board, não pelo olho: `linhas.py` mede a altura da maiúscula de cada linha e o espaço entre linhas; `mede.py` compara as caixas do menu, texto e botão. Ajuste `font-size` pela largura e `line-height` pelo passo entre linhas, até ficar a menos de 1%.
3. Pegadinha: acento colado (À, É) entra na medida da linha de cima e sugere fonte "mais estreita" que não existe. Meça linha por linha. Construtora (nov/2026): o board era Anton + Poppins puras.

## Regras anti-deriva (durante a montagem)
- Não simplifique seção diferente em linha genérica. Não junte sistemas de seção diferentes num padrão repetido.
- Não troque a paleta do board pelos tokens de costume. Quando seu hábito discorda do board, **o board ganha**.
- Chrome de página desenhado dentro do board de uma seção (menu, rodapé, pedaço da seção vizinha) não vale: só o conteúdo da própria seção.
- Sem caixa dentro de painel dentro de moldura que o board não mostra. Sem selinho, ponto, pílula ou confete de ícone que o board não mostra.
- CTA: o board decide posição e composição; o briefing decide o rótulo. Cada CTA com identidade própria (ver `qualidade.md` › CTA).
- Ambiguidade, nesta ordem: preserve a linguagem visual, a lógica de layout, a família de componentes, o nível de polimento; gere um close; regenere o board; só então escolha a leitura fiel mais fácil de implementar. Nunca preencha dúvida com padrão genérico.

## Laço de fidelidade (entradas 1 e 2 sempre; 3 quando o board é a especificação)
1. Monte a seção.
2. `python3 <esta skill>/scripts/compara.py <imagem.png> <url> --saida docs/compara-<secao>` dá a similaridade (0-100), as faixas mais diferentes e uma imagem lado a lado (referência | render | diferença).
3. Abra **só** o lado a lado, corrija as faixas apontadas, rode de novo. Máximo 3 voltas por seção.
4. Meta: 85 ou mais em print do usuário. Boards gerados são direção, não pixel: meta é "parece o mesmo site", com o lado a lado conferido por você.
5. Depois, 390 px: o board é desktop; o celular mantém a composição do foco lado a lado (título | produto, menor, como pôster) e só empilha o que vem depois (ações, confiança). Empilhar produto em cima do texto foi rejeitado: "desceu" o impacto (Doce Vício).

## Limites honestos
- Print de site real: copie estrutura e ritmo, nunca textos, fotos, logo ou nome da marca.
- Fontes do print podem ser pagas: escolha a mais próxima no Google Fonts e diga qual.
- Ferramenta externa opcional (no PC, com chave própria): `abi/screenshot-to-code` no GitHub. O método acima já cobre sem custo extra.
