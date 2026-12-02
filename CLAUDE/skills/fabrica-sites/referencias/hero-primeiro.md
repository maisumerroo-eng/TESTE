# Hero primeiro, depois seção por seção (o fluxo da skill)

Só o hero, com foco total, até o usuário aprovar. Depois cada seção, do hero ao footer, uma por rodada, sob medida para o nicho. Nunca se pede o site inteiro de uma vez. Regras da skill (sem dado inventado, 60-30-10, QA, celular, GATE) valem em cada parte. Origem: construtora "Do papel à chave" e Doce Vício.

## Foco 100% na parte (hero e cada seção)
Antes de gerar ou codar, preencha `docs/partes/<nn>-<nome>.md` com `templates/ficha-da-parte.md` e mostre em 5 linhas: mensagem, gancho, diferencial (tem que aparecer, não ficar só no texto), coreografia com motivo (movimento decorativo, genérico ou repetido de outra parte: corta), design 100%. O teste de pronto está só na ficha. Não trabalhe em duas partes ao mesmo tempo nem adiante a próxima de bônus.

## Etapa 1: o hero
1. **Questionário** (`templates/questionario-hero.md`): até 4 rodadas clicáveis, pulando o que o briefing e a pesquisa já responderam. Grave em `docs/hero-briefing.md`.
2. **Pesquisa antes do board (obrigatória, pedido fixo do usuário)**: além do nicho, pesquise e salve em `docs/pesquisa-*.md`: teoria das cores para o nicho (3 paletas 60-30-10 com hex e porquê), referências de sites do nicho com hero animado, ultracustomização com IA, design moderno do ano, elementos 3D e como deixar a página viva; os ingredientes viram o prompt. Dois subagentes em paralelo (cor+referências+nicho; tendências+3D+vida). Régua: Doce Vício, construtora, Domingarden (super animados, camadas, ultracustomizados).
   **Pesquisa do nicho**: `docs/negocio.md` já existe (feita uma vez no briefing). Subagente `pesquisa-negocio` só completa a lacuna do topo (10 linhas): o que os 3 concorrentes mostram, a promessa que o comprador quer ouvir, o objeto-símbolo, o clichê a evitar.
3. **Conceitos**: 2 ou 3 ideias, cada uma com elemento 3D, faixas/camadas, a paleta proposta (3 cores com contraste forte e a explicação) e uma **ação na hero**. Recomende 1. Hero não abre em texto à esquerda e imagem à direita em 2 colunas genéricas.
4. **Boards**: 2 ou 3 no Higgsfield `nano_banana_pro` (2 créditos, 2K, 16:9); sem acesso ou saldo, Runway Nano Banana Pro (20 créditos). Prompt com o texto real em português, palavra por palavra; logo como placeholder sem nome se não houver. Receita do prompt e re-roll em `modos/image-to-html.md` › Boards por parte. Mande e pergunte qual (clicável). **G2: board aprovado.**
5. **Antes de codar**: `referencias/board-para-codigo-3d.md` seções A (inventário de camadas) e E (checklist), e decida cada movimento com a skill `animate` (hero entra uma vez, o scroll volta, movimento reduzido em 3 níveis). Travou: `animation-performance`.
6. **Montagem idêntica ao board** (o usuário cobra "exatamente assim"):
   - Base = o próprio board editado: uma edição remove só texto, botão, logo e o que vai animar, reconstruindo o fundo. Meça o deslocamento contra o board (correlação de fase) e compense.
   - Peças que animam saem do board: recorte por cor/forma (fitas: amarelo + texto escuro cercado, borda acolchoada; logo: chave de cor). Nunca redesenhe em CSS o que o board já tem.
   - Estados da animação = edições da base, alinhadas e com cor igualada (média e desvio do fundo, regressão no azul do painel), trocando só dentro de máscara suave.
   - Texto em HTML com fonte identificada e calibrada (`modos/image-to-html.md` › Fonte idêntica).
   - Conferência: teste de pronto da ficha.
7. **Ação na hero** (obrigatória, a assinatura do site): momento curto, físico, ligado ao nicho, feito para print e compartilhamento. Construtora corta a fita "EM OBRA" no botão (metades caem, papel picado, selo "Inaugurado!", segue o link, a fita volta); confeitaria tem a caneca 3D com vapor que segue o dedo. Outras: entrada "do papel à chave", profundidade por camadas no mouse e giroscópio, balanço parado. Some com movimento reduzido.
8. **Celular**: dinâmico. Teste a 390 px o pôster lado a lado (título | objeto, com o quadro do board recortado na região do objeto) e, se o objeto e o texto não couberem juntos, outra composição; escolha a que fica legível. Ações em largura total embaixo. **Opção, só se o pôster não couber**: 1 board 9:16 (2 créditos) com o board aprovado de referência (mesma paleta, faixas e fonte) como especificação da composição; o objeto continua recortado do board desktop para não mudar a perspectiva.
9. **QA, prévia e aprovação**: `qa.mjs`, prévia em Artifact (`SKILL.md`), fecho da ficha e a pergunta clicável **"O hero ficou como você imaginou? Posso seguir para o resto do site?"** Sem sim, não começa outra seção.

## Etapa 2: seção por seção até o footer
Ordem de `negocios/<tipo>.md` › Seções que convertem, ajustada pela pesquisa. Cada seção, numa rodada:
1. Leia o trecho de `docs/negocio.md` que serve a ela; pesquise só a lacuna (objeção que responde, prova que o comprador aceita), no máximo 10 linhas.
2. 2 a 4 perguntas clicáveis do que falta (preço, fotos, depoimentos; sem dado = PENDENTE).
3. Ficha da parte, copy só desta seção (agente `copywriter`, que lê a ficha) e **um board por rodada**, grande, com a linguagem do hero aprovado como referência (mesma paleta, faixas, fonte, ritmo). Lote de boards só se o usuário pediu o site inteiro de uma vez, com o custo dito antes.
4. Variedade: âncora e fundo da ficha, objeto-herói em no máximo 2 seções, 1 momento forte do catálogo da ficha.
5. Montagem idêntica (método da Etapa 1), QA, prévia, fecho, aprovação. Só então a próxima. Footer por último, com dados reais ou PENDENTE.

## Etapa 3: pronto
Lista "Entrega pronta" do `SKILL.md`.

## Custos de referência (nov/2026)
Board: Higgsfield 2 créditos, Runway 20. Base + 2 estados: 3 edições (60 no Runway). Narração do vídeo: cerca de 1 crédito ElevenLabs por caractere.
