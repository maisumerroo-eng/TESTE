# Hero primeiro, depois seção por seção (fluxo padrão desde 2026-11-29)

O site é feito por partes. Primeiro só o hero, com foco total, até o usuário aprovar. Depois cada seção, do hero ao footer, uma por rodada, sob medida e pesquisada para o nicho. Todas as regras da skill (sem dado inventado, 60-30-10, QA, celular, GATE) continuam valendo dentro de cada parte. Origem: construtora "Do papel à chave" e Doce Vício.

## Etapa 1: o hero
1. **Questionário** (`templates/questionario-hero.md`): perguntas clicáveis, uma por vez, só o que ainda não se sabe. Grave em `docs/hero-briefing.md`.
2. **Pesquisa do nicho focada no hero** (subagente `pesquisa-negocio`, 10 linhas): o que os 3 concorrentes mostram no topo, a promessa que o comprador quer ouvir, o objeto-símbolo do nicho (planta e fita de obra, caneca, chave, maleta) e o clichê a evitar.
3. **Conceitos**: 2 ou 3 ideias de hero, cada uma com elemento 3D, faixas/camadas, paleta tricolor explicada pela teoria das cores e uma **ação na hero** (abaixo). Recomende 1.
4. **Boards**: Higgsfield `nano_banana_pro` (2 créditos, 2K, 16:9). Higgsfield sem autorização ou sem saldo: Runway Nano Banana Pro (20 créditos). Prompt com o texto real em português, palavra por palavra; logo como placeholder sem nome se não houver. Mande os boards e pergunte qual (clicável). **GATE: board aprovado.**
5. **Montagem idêntica ao board** (o usuário cobra "exatamente assim"):
   - Base = o próprio board editado: uma edição remove só texto, botão, logo e elementos que vão animar, reconstruindo o fundo. Meça o deslocamento contra o board (correlação de fase) e compense.
   - Peças que animam saem do próprio board: recorte por cor/forma (fitas: amarelo + texto escuro cercado, com borda acolchoada; logo: chave de cor). Nunca redesenhe em CSS o que o board já tem pronto.
   - Estados da animação (ex.: "vazio" e "em linhas") = edições da base, alinhadas e com a cor igualada à base (média e desvio do fundo + regressão no azul do painel). Troca só dentro de uma máscara suave na região que muda.
   - Texto em HTML (SEO e acessibilidade) com fonte identificada e calibrada (`modos/image-to-html.md` › Fonte idêntica). Meta: caixas a menos de 1% do board.
   - Conferir: board e site sobrepostos a 50% + mapa de diferença. Repetir até sobrar só borda de 1 a 3 px.
6. **Ação na hero** (obrigatória, a assinatura do site): um momento curto, físico e ligado ao nicho, feito para print e compartilhamento. Exemplos: construtora corta a fita "EM OBRA" no botão (tesoura, metades caem, papel picado, selo "Inaugurado!", depois segue o link e a fita volta); confeitaria tem a caneca 3D com vapor que segue o dedo. Mais: entrada "do papel à chave" (estado vazio > linhas > pronto), profundidade por camadas no mouse e no giroscópio, balanço quando parado. Tudo some com movimento reduzido.
7. **Celular**: pôster lado a lado (título | objeto), com o quadro do board recortado na região do objeto; ações em largura total embaixo.
8. QA (`qa.mjs`), prévia (Artifact), e pergunta clicável: **"O hero ficou como você imaginou? Posso seguir para o resto do site?"** Sem sim, não começa outra seção.

## Etapa 2: seção por seção até o footer
Ordem: `negocios/<tipo>.md` › Seções que convertem, ajustada pela pesquisa. Para cada seção, numa rodada só:
1. Mini-pesquisa do nicho para aquela seção (o que converte ali, objeção que ela responde, prova que o comprador aceita).
2. 2 a 4 perguntas clicáveis do que falta (dados reais: preço, fotos, depoimentos; sem dado = PENDENTE).
3. Board da seção com a **mesma linguagem do hero aprovado** (passar o board do hero como referência: mesma tricolor, faixas, fonte, ritmo). Uma seção por board.
4. Montagem idêntica (mesmo método da Etapa 1), QA, prévia, aprovação. Só então a próxima.
5. Footer por último: dados reais (CNPJ, endereço, WhatsApp, redes) ou PENDENTE.

## Etapa 3: "o projeto tá pronto"
Gatilho do `SKILL.md`: QA, publicação, vídeo narrado 16:9 + 9:16 (`referencias/video-apresentacao.md`), prints e pendências.

## Custos de referência (nov/2026)
Board: Higgsfield 2 créditos, Runway 20. Base + 2 estados de animação: 3 edições (60 no Runway). Narração do vídeo: cerca de 1 crédito ElevenLabs por caractere.
