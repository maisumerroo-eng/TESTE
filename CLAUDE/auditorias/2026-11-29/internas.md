# Auditoria interna da skill fabrica-sites (régua: Doce Vício e construtora)

### I01 · F0 a F7 versus fluxo por partes
- Tipo: alterar
- Onde: SKILL.md linhas 36-57 (Fluxo), 38
- Problema: o SKILL.md diz "As fases F0 a F7 abaixo valem dentro de cada parte", mas F0 (briefing), F1 (pesquisa), F2 (conceito, GATE 2) e F3 (produção em paralelo, copy inteira) são do site inteiro e brigam com "hero primeiro, questionário, pesquisa por seção" e com "não adiantar a próxima seção".
- Proposta: reescrever o Fluxo em 3 etapas (Briefing leve do site, Etapa 1 hero, Etapa 2 seção por seção, Etapa 3 pronto) e dizer que F-números são só rótulo de gates; mover F4 a F7 para "dentro de cada parte" com 1 linha cada.
- Recomendação: fazer

### I02 · Copy do site inteiro na F3 contra copy por parte
- Tipo: alterar
- Onde: SKILL.md F3 (linha 48); agents/copywriter.md
- Problema: F3 manda o agente copywriter gerar `docs/copy.md` do site todo antes de qualquer board, mas hero-primeiro pede "Prompt com o texto real em português" só do hero e dados por seção ("2 a 4 perguntas clicáveis do que falta").
- Proposta: copy por parte: copywriter recebe a ficha da parte e grava `docs/copy.md` incrementalmente; só o hero tem copy antes do board.
- Recomendação: fazer

### I03 · Briefing completo (GATE 1) mais questionário do hero duplicam perguntas
- Tipo: unir
- Onde: templates/briefing.md; templates/questionario-hero.md; SKILL.md F0 linha 40
- Problema: briefing.md (A UMA ação, diferencial, logo, tom, paleta/fontes) e questionario-hero.md (ação principal, logo e nome, promessa, paleta) perguntam a mesma coisa; o usuário responderia duas vezes.
- Proposta: briefing.md vira só os campos fixos do negócio (nome, tipo, cidade, dados reais, hospedagem) e o questionário do hero herda e pula o que já está preenchido; GATE 1 passa a ser "briefing + questionário aprovados".
- Recomendação: fazer

### I04 · Questionário do hero: pergunta 10 manda o oposto da regra
- Tipo: alterar
- Onde: templates/questionario-hero.md linha 10 (opção "objeto em cima do texto")
- Problema: oferece "objeto em cima do texto" como opção de celular, mas o usuário reprovou empilhar (Doce Vício) e image-to-html.md linha 80 e board-para-codigo-3d.md E.8 chamam pôster lado a lado de regra.
- Proposta: remover a pergunta 10 (pôster lado a lado é fixo) ou trocar por "pôster lado a lado (único)" só como aviso; economiza um clique.
- Recomendação: fazer

### I05 · Modo "Higgsfield" com scrub/vídeo como padrão contra hero idêntico ao board
- Tipo: alterar
- Onde: modos/higgsfield.md linhas 1-3, 76-82, 86-107; SKILL.md linha 31 e 34; negocios/*.md "Ideias de hero" item 3
- Problema: o modo é descrito como "hero cinematográfico revelado no scroll" com vídeo de 6 a 8 s (N1 "padrão"), mas o fluxo aprovado nas duas entregas foi board + imagem editada + ação na hero (CSS/WebGL), sem vídeo de scrub; a mesma página diz "Padrão: hero primeiro" logo depois.
- Proposta: renomear o modo para "Higgsfield (boards e mídia)" e tornar o scrub um caminho opcional "N1 vídeo" explicitamente fora do padrão; o padrão do modo passa a ser: boards nano_banana_pro + hero idêntico + ação na hero.
- Recomendação: fazer

### I06 · Descrição e tabela de modos contradizem o que é padrão
- Tipo: alterar
- Onde: SKILL.md frontmatter linha 3 e tabela linhas 27-34
- Problema: "Híbrido (padrão)" e "Higgsfield: hero de impacto revelado no scroll" não refletem o fluxo real (hero primeiro com board em Image to HTML + ação). A combinação "típica" (linha 34) cita Higgsfield faz hero em vídeo.
- Proposta: dizer na tabela que o fluxo padrão é "boards no Higgsfield/Runway + Image to HTML"; Híbrido só para loja com catálogo (CSS por Lovable); scrub só se o usuário pedir.
- Recomendação: fazer

### I07 · Higgsfield.md manda ler leis-de-prompt e usa vídeo no passo 1
- Tipo: alterar
- Onde: modos/higgsfield.md passo 1 (linha 87) e passos 4-8
- Problema: o primeiro passo obrigatório é ler `leis-de-prompt.md` (101 linhas, 15 KB, sobre vídeo hero) mesmo quando o projeto só gera boards de imagem, custo de leitura sem uso.
- Proposta: marcar "só se for gerar vídeo"; para boards, apontar para a receita de prompt de board de `image-to-html.md` e para o prompt-base de nano_banana_pro.
- Recomendação: fazer

### I08 · Duas tabelas de "como gerar board" (hero-primeiro e image-to-html)
- Tipo: unir
- Onde: referencias/hero-primeiro.md Etapa 1 passo 4; modos/image-to-html.md "Boards gerados"
- Problema: hero-primeiro diz 2 a 3 conceitos, nano_banana_pro 2 créditos 2K 16:9; image-to-html diz "modelo forte, qualidade HIGH, generate_image_batch, um board por seção, 6 seções = 6 boards, até 2 re-rolls" e exige a escolha combinatória gravada no briefing antes de qualquer prompt. As duas regras não se conciliam (boards "só do hero" versus "6 boards de uma vez").
- Proposta: image-to-html.md passa a ter "Boards por parte": 2 a 3 boards do hero, depois 1 board por seção na rodada dela, referenciando o board do hero; remover "mande todos juntos" para sites por partes.
- Recomendação: fazer

### I09 · Modelo de board: "modelo forte, HIGH" versus nano_banana_pro
- Tipo: alterar
- Onde: modos/image-to-html.md linha 22 (Modelo forte de imagem, qualidade HIGH) versus hero-primeiro.md etapa 1.4 e aprendizados.md "Higgsfield grátis"
- Problema: image-to-html manda explorar modelos e usar HIGH, enquanto o que funcionou foi nano_banana_pro (e gpt_image_2_6 pede plano Basic).
- Proposta: fixar o padrão: nano_banana_pro (Higgsfield) ou Nano Banana Pro (Runway); `models_explore` só se esses falharem.
- Recomendação: fazer

### I10 · Escolha combinatória de 7 categorias não aparece no fluxo por partes
- Tipo: alterar
- Onde: modos/image-to-html.md linhas 25-33
- Problema: exige gravar tema, fundo, tipografia, hero, sistema de seções, fio narrativo e segundo momento antes do primeiro prompt, mas o questionário do hero (10 perguntas) e a ação na hero cobrem metade disso; o resultado são dois sistemas de decisão.
- Proposta: cruzar as 7 categorias com o questionário (tom do título, estilo das camadas, paleta) e deixar só "sistema de seções" e "fio narrativo" para decidir ao fim do hero.
- Recomendação: opcional

### I11 · Proibição "hero em texto à esquerda e imagem à direita" versus pôster lado a lado
- Tipo: alterar
- Onde: qualidade.md linha 16; modos/image-to-html.md linha 36; hero-primeiro etapa 1.7 (celular: título | objeto)
- Problema: no desktop o hero é proibido de ser texto-esquerda/imagem-direita, e no celular o pôster é título | objeto (texto à esquerda, objeto à direita). A regra do celular parece contradizer a do desktop.
- Proposta: esclarecer: a proibição vale para o hero genérico em 2 colunas; pôster do celular é composição do board (objeto grande sobreposto ao título), não coluna de texto + foto.
- Recomendação: fazer

### I12 · "Paletas banidas" contra paleta tricolor guiada por teoria das cores
- Tipo: alterar
- Onde: qualidade.md linha 14; ux-retencao.md §1; hero-primeiro etapa 1.3
- Problema: qualidade bane bege/creme + latão/bordô e quase-preto + neon, enquanto o fluxo aprovado usa tricolor 60-30-10 com complementar na ação; a Doce Vício (base creme/marrom de café) quase cai na banida. Duas listas de cor sem hierarquia.
- Proposta: dizer "a paleta nasce do questionário (logo, objeto-símbolo, 60-30-10); a lista de banidas serve para conferir o resultado, não para escolher".
- Recomendação: fazer

### I13 · Regra antiga "uma página, uma ação" versus ação na hero
- Tipo: alterar
- Onde: SKILL.md "Regras de ouro" linha 62; qualidade.md "Um momento interativo desenhado" linha 9
- Problema: "uma ação principal" e "um elemento assinatura por site" convivem com "ação na hero obrigatória" e "no máximo 1 momento forte por parte"; o limite é por site em uma regra e por parte em outra.
- Proposta: texto único: 1 assinatura do site (a ação na hero), 1 momento forte por parte, o resto sutil; CTA de conversão continua sendo 1 por página.
- Recomendação: fazer

### I14 · Pesquisa duplicada: F1 do site inteiro e mini-pesquisa por seção
- Tipo: unir
- Onde: SKILL.md F1; hero-primeiro etapas 1.2 e 2.1; agents/pesquisa-negocio.md
- Problema: três pesquisas separadas (F1 completa, hero focada, uma por seção) sem dizer o que reaproveitar; gasto de token e de tempo.
- Proposta: uma pesquisa de nicho no início grava `docs/negocio.md`; hero e seções só leem os trechos relevantes e pesquisam só o que falta (lacuna), com teto de 10 linhas.
- Recomendação: fazer

### I15 · Passo 5 duplicado e numeração quebrada em hero-primeiro
- Tipo: alterar
- Onde: referencias/hero-primeiro.md linhas 205-206 (dois itens "5.") e Etapa 1 numeração
- Problema: "5. Antes de codar" e "5. Montagem idêntica" repetem o número; a lista salta e "7. Celular" e "8. QA" ficam errados; um agente que cita "passo 6" pega o item errado.
- Proposta: renumerar 1 a 9.
- Recomendação: fazer

### I16 · hero-primeiro obriga ler 3 seções de outro arquivo mais carregar a skill animate
- Tipo: alterar
- Onde: referencias/hero-primeiro.md etapa 1.5; board-para-codigo-3d.md (59 linhas, ~8 KB)
- Problema: obrigatório ler board-para-codigo-3d A, D e E e carregar `animate` em todo hero; D (animação) e a skill `animate` repetem curvas, durações e "transform e opacity"; E repete a sobreposição de image-to-html.
- Proposta: manter só a regra "inventário de camadas (A) + checklist (E)"; D vira "decida com `animate`" com 5 linhas só do que é nosso (hero entra uma vez, scroll volta, reduced motion em 3 níveis).
- Recomendação: fazer

### I17 · Checklist de fidelidade repetido em 4 lugares
- Tipo: unir
- Onde: hero-primeiro 1.5 (sobreposição 50% e mapa de diferença); image-to-html "Laço de fidelidade" e "Regras anti-deriva"; board-para-codigo-3d E; ficha-da-parte (teste de pronto)
- Problema: o mesmo teste (lado a lado, sobreposição, 1% das caixas, 390 px, reduced motion) aparece em 4 arquivos com números levemente diferentes (meta 85 em print, "a menos de 1%", "máximo 3 voltas", "borda de 1 a 3 px").
- Proposta: um bloco "Teste de pronto da parte" único (na ficha) e os outros arquivos só apontam para ele.
- Recomendação: fazer

### I18 · Laço de fidelidade usa `compara.py` com similaridade, mas o método vencedor foi sobreposição a 50% e mapa de diferença
- Tipo: promover
- Onde: modos/image-to-html.md linhas 48-54; scripts/compara.py; hero-primeiro 1.5
- Problema: `compara.py` (similaridade 0-100, 85 de meta) existe; o que deu certo foi correlação de fase, sobreposição a 50% e mapa de diferença, feitos ad hoc e sem script na skill (só `fonte/linhas.py` e `mede.py`).
- Proposta: criar `scripts/sobrepoe.py` (alinha por correlação de fase, gera overlay 50% e mapa de diferença) e citar no lugar de/ao lado de `compara.py`; ajustar a meta de "85" para "sobra só borda de 1 a 3 px".
- Recomendação: fazer

### I19 · Método "board editado como base" só vive em hero-primeiro, sem receita nem script
- Tipo: promover
- Onde: referencias/hero-primeiro.md 1.5 (Base, Peças, Estados); aprendizados.md linha 37 ("Edição do board desloca 8 px")
- Problema: a técnica que deu certo (edição remove texto/botão, correlação de fase, igualar cor por média e desvio + regressão, máscara suave, recorte por cor/forma) está em 3 frases; o deslocamento de 8 px e o tom do azul só estão em aprendizados.md; não há script de alinhar e igualar cor.
- Proposta: criar `referencias/hero-identico.md` com a receita passo a passo e prompts de edição ("remova só o texto, mantenha tudo igual"), mais `scripts/alinha_cor.py`; promover a linha de aprendizados.
- Recomendação: fazer

### I20 · Prompts de edição do board não estão escritos
- Tipo: adicionar
- Onde: referencias/hero-primeiro.md; aprendizados.md
- Problema: a regra "peça cada estado a partir da mesma base, não em cadeia" está só em aprendizados; falta o modelo do prompt de edição (remover texto, remover fita, estado vazio, estado em linhas) que funcionou.
- Proposta: adicionar 3 modelos de prompt de edição em inglês ao novo hero-identico.md (ou à leis-de-prompt) e exemplo de custo (3 edições = 6 créditos Higgsfield, 60 Runway).
- Recomendação: fazer

### I21 · Ação na hero: só exemplos de 2 nichos, nenhum playbook de negócio sugere
- Tipo: adicionar
- Onde: negocios/*.md "Ideias de hero" (9 arquivos); hero-primeiro 1.6; questionario-hero.md pergunta 4
- Problema: "Ideias de hero" nos playbooks ainda descrevem hero de vídeo/scrub ("girando e revelando detalhes no scroll") e nenhum traz "ação na hero" nem "objeto-símbolo do nicho"; só construtora e confeitaria têm exemplo; o questionário depende de o modelo inventar 3 ideias a cada vez.
- Proposta: em cada playbook, trocar "Ideias de hero" por "Hero (fluxo por partes)": objeto-símbolo + 2 ações candidatas + clichê a evitar + fato de confiança no topo; ex. saúde (check-up que "acende" o selo CRM), advocacia (balança que equilibra ao clicar, só se não for clichê), serviços locais (chave/ferramenta que "aperta" o parafuso), educação (certificado que se carimba), eventos (ingresso que destaca), SaaS (tela que se monta), portfólio (obra que se revela).
- Recomendação: fazer

### I22 · Playbook de imobiliária/construção desatualizado frente ao que foi feito
- Tipo: alterar
- Onde: negocios/imobiliaria-construcao.md "Ideias de hero" (linha 113-116)
- Problema: sugere "vídeo real ao entardecer" e "maquete em mármore girando", mas a construtora entregue usou a fita EM OBRA, "do papel à chave" (planta > linhas > pronto), objeto-símbolo planta/fita/chave e selo "Inaugurado!"; o aprendizado não voltou ao playbook (regra de F7).
- Proposta: acrescentar a ideia vencedora, o objeto-símbolo (planta, fita, chave, maquete), a promessa "Do papel à chave" como exemplo e "ação: cortar a fita" como padrão para construção.
- Recomendação: fazer

### I23 · Playbook de restaurante: hero e vitrine/cardápio sem ligação com confeitaria entregue
- Tipo: alterar
- Onde: negocios/restaurante.md linhas 5-6 e 40-43
- Problema: já tem vitrine + /cardapio (bom), mas "Ideias de hero" não cita a caneca 3D com vapor, a ação do mouse e do giroscópio, nem a confeitaria/Natal (encomenda, prazo de Natal, sinal) como caso próprio; o `/cardapio` com busca e `<dialog>` não aparece em `modos/hibrido-lovable.md` (estrutura lista categoria.html/produto.html).
- Proposta: acrescentar "Hero: objeto-símbolo (caneca, prato) + ação (vapor que segue o dedo)" e mapear no Híbrido: vitrine na home + `cardapio/index.html` + `<dialog>`; tornar a estrutura do cardápio a "página de categoria" padrão de qualquer catálogo grande.
- Recomendação: fazer

### I24 · Estrutura do Híbrido (categoria.html/produto.html) versus `<dialog>` com endereço próprio
- Tipo: alterar
- Onde: modos/hibrido-lovable.md §5 (linhas 38-58); negocios/restaurante.md linha 6
- Problema: o Híbrido lista `categoria.html` e `produto.html` como páginas separadas e `cart.js` etc. como esqueletos TODO; o padrão que o usuário aprovou é vitrine na home + página única de cardápio + item em `<dialog>` com `#p-id` e pedido pronto no WhatsApp.
- Proposta: acrescentar ao §5 a variante "catálogo grande" (vitrine 3 colunas também no celular + `/cardapio` + dialog) e dizer quando usar cada uma; mover os detalhes do restaurante para lá e deixar só o link no playbook.
- Recomendação: fazer

### I25 · Vitrine na home: regra restrita a restaurante
- Tipo: promover
- Onde: negocios/restaurante.md linha 6; negocios/ecommerce.md linha 7 ("vitrine curta de 6 a 12 itens")
- Problema: a regra "mais de ~15 itens: vitrine com 1 foto por categoria, 3 colunas no celular, página própria com busca" serve para e-commerce, clínica com muitos serviços, educação (cursos) e imobiliária; está só no restaurante.
- Proposta: mover para `qualidade.md` (ou novo bloco "Catálogo grande") como regra geral e deixar nos playbooks só o item específico.
- Recomendação: fazer

### I26 · Modo Híbrido ainda não diz como entra o fluxo por partes
- Tipo: alterar
- Onde: modos/hibrido-lovable.md inteiro
- Problema: o fluxo é "Lovable gera style.css e todas as imagens" (rodízio de créditos, remix, etc.), mas as duas entregas aprovadas não usaram Lovable (boards no Higgsfield/Runway, CSS à mão a partir do board); o modo parece obrigatório para qualquer site.
- Proposta: no topo do modo: "Use quando o usuário pede loja com catálogo e quer deixar o visual para o Lovable; em site por partes com board, o CSS vem do board". Cortar o rodízio de créditos para `aprendizados.md` ou deixar em 4 linhas.
- Recomendação: fazer

### I27 · Rodízio de créditos Lovable, 15 linhas para evento raro
- Tipo: remover
- Onde: modos/hibrido-lovable.md §3 e §4 (linhas 27-36); aprendizados.md linha 106 repete ("Pedido novo vai para outro workspace via remix") e contradiz (§3 diz NÃO fazer remix de projeto parado)
- Problema: aprendizados diz "via remix", o modo diz "não faça remix de projeto que parou"; contradição direta sobre a mesma situação.
- Proposta: apagar a frase em aprendizados.md e deixar a regra só em hibrido-lovable.md.
- Recomendação: fazer

### I28 · Créditos de Runway inconsistentes
- Tipo: alterar
- Onde: modos/higgsfield.md linha 124 ("500 créditos grátis"); extensoes.md linha 25 ("125 uma vez, marca d'água"); hero-primeiro "20 créditos"
- Problema: dois números diferentes para o plano grátis do Runway; um dos dois está errado (ou o plano mudou).
- Proposta: um número só, com data, no `extensoes.md`, e os outros arquivos apontam para lá.
- Recomendação: fazer

### I29 · extensoes.md usa numeração de fases antiga (F1, F3, F5)
- Tipo: alterar
- Onde: extensoes.md linhas 121-124 ("rodízio (F1)", "deploy (F5)", "qa.mjs (F3)")
- Problema: no SKILL.md o QA é F5 e o deploy F7; F1 é a pesquisa. Referências cruzadas erradas.
- Proposta: tirar os rótulos F-N da tabela e dizer só a tarefa.
- Recomendação: fazer

### I30 · extensoes.md: 70% é material fora do escopo (free-claude-code, router, ccusage, repomix)
- Tipo: remover
- Onde: extensoes.md linhas 145-185
- Problema: ferramentas de custo zero, roteadores de modelo e empacotadores não são usados em nenhum fluxo da skill, e a "Regra de instalação" diz "na dúvida, não instale"; ocupa 40 linhas e é lido em F0/F3 se alguém seguir "ler extensoes".
- Proposta: mover para `CLAUDE/memoria/` ou apagar; manter só conectores de imagem/vídeo e Spaces do Hugging Face (usados na Doce Vício); mesclar com higgsfield.md "Sem crédito".
- Recomendação: fazer

### I31 · "Sem crédito no Higgsfield" duplicado em 3 lugares
- Tipo: unir
- Onde: modos/higgsfield.md linhas 123-124; extensoes.md "Vídeo grátis" e conectores; aprendizados.md "Higgsfield grátis", "Vídeo sem crédito", "Foto de produto com logo"
- Problema: a cadeia de reserva (Higgsfield > Runway Nano Banana Pro > Krea; Wan 2.2 no Hugging Face; Depth Anything local) está espalhada em 3 arquivos com dados diferentes.
- Proposta: criar uma seção única "Cadeia de reserva de mídia" em `modos/higgsfield.md` (ou `referencias/reservas.md`) e remover as repetições.
- Recomendação: fazer

### I32 · aprendizados.md tem regras já promovidas e vira depósito
- Tipo: promover
- Onde: aprendizados.md linhas 13-37
- Problema: o próprio cabeçalho diz "Regra que se provou em 2 projetos sobe para o modo ... e sai daqui", mas 2+ projetos já provaram: "Alfa de verdade" (recorta_fundo e quadros_alfa, citados no modo), "Produto quase 3D" (Doce Vício; base do hero), "Reveal com .js", "Movimento no scroll com animation-timeline", "Header por #header", "Fileira de miniaturas", "Catálogo real/Checkout sem backend/Admin" (BRAVO + Doce Vício). 
- Proposta: promover "Reveal", "animation-timeline" e "miniaturas" para `qualidade.md` > Técnica; "foto 3D por profundidade" para board-para-codigo-3d C (já tem menção curta, completar com Depth Anything V2 Small ONNX, normalizar só no objeto, zerar RGB transparente); "Catálogo/Checkout/Admin" já estão no Híbrido (apagar daqui). O arquivo cai para ~15 linhas.
- Recomendação: fazer

### I33 · Linha do aprendizado "Header por #header" e "Reveal" sem regra no checklist
- Tipo: promover
- Onde: aprendizados.md linhas 17-19; qualidade.md "Técnica"
- Problema: bugs reais (seletor `[data-header]` casa o body; `.js .reveal` sem JS some o site) são pegadinhas que qualquer novo site repete; só `qa.mjs` não pega.
- Proposta: acrescentar 2 linhas à seção Técnica de qualidade.md e uma checagem "sem JS o conteúdo aparece" em qa.mjs.
- Recomendação: opcional

### I34 · aprendizados.md: Higgsfield grátis "plano Basic mesmo com saldo" é dado volátil dentro de regra
- Tipo: alterar
- Onde: aprendizados.md linha 31
- Problema: informação de plano/modelo muda sem aviso e fica escrita como regra ("MAGI-2, Seedance Mini, Kling 4 Flash pedem plano Basic"); decisão do fluxo depende dela (nano_banana_pro como padrão).
- Proposta: marcar a data (nov/2026) e "reconferir com `models_explore` antes de decidir"; mover para a seção de reserva de mídia.
- Recomendação: opcional

### I35 · Vídeo de apresentação: `cues.py` com cenas fixas da Doce Vício
- Tipo: alterar
- Onde: scripts/video/cues.py linhas 5-9; referencias/video-apresentacao.md linha 20
- Problema: o script traz `CENAS` hardcoded (palavras "nutella", "agua", "cardapio", "selo"), que só servem àquele roteiro; quem for usar em outro projeto vai ter que reescrever e a doc não avisa.
- Proposta: `cues.py` lê as cenas de `docs/video-roteiro.md` ou de um `cenas.json` por projeto; documentar o formato; o modelo `stage.html` mora em `projetos/docevicio-natal`, copiar para `templates/video/stage.html` para a skill não depender de uma pasta de cliente.
- Recomendação: fazer

### I36 · Vídeo de apresentação: lacunas do que deu certo
- Tipo: adicionar
- Onde: referencias/video-apresentacao.md (32 linhas)
- Problema: a régua cita legenda cobrindo o elemento circulado, voz desanimada, Higgsfield/ElevenLabs com contas diferentes; faltam: posição da legenda (onde não cobre), número de cenas e duração-alvo por cena, 9:16 como 2º arquivo checado, nome dos arquivos de entrega e onde guardar (`docs/video/`, fora do git).
- Proposta: acrescentar bloco "Pegadinhas" de legenda (legenda abaixo do elemento circulado, nunca sobre ele), e "Entrega": nomes, tamanho máximo, local.
- Recomendação: fazer

### I37 · Gatilho "o projeto tá pronto": 3 descrições diferentes
- Tipo: unir
- Onde: SKILL.md "Pronto quando" e Gatilho (linhas 17-25); referencias/hero-primeiro.md Etapa 3; referencias/video-apresentacao.md "Quando"
- Problema: SKILL.md lista (1) QA, (2) publicar, (3) vídeo, (4) mostrar no celular, (5) prints; hero-primeiro resume em outra ordem; `Pronto quando` tem 6 itens que se sobrepõem (velocidade medida, celular na rede dele, o usuário disse que ficou como imaginou).
- Proposta: uma só lista "Entrega pronta" em SKILL.md e os outros arquivos apenas apontam.
- Recomendação: fazer

### I38 · "Pronto" exige celular do usuário e velocidade medida em toda parte
- Tipo: alterar
- Onde: SKILL.md linhas 19-21; referencias/publicacao.md Passo 5 e 6
- Problema: "Funciona no celular do usuário, na rede dele" e "Velocidade medida e mostrada" só fazem sentido no fim, mas "Pronto quando" é lido junto com cada parte; e `publicacao.md` só trata HostGator (os dois projetos foram publicados na Vercel pelo conector).
- Proposta: quebrar "Pronto da parte" (teste da ficha) e "Pronto do projeto"; dividir `publicacao.md` em `publicacao-vercel.md` (curto, 15 linhas, caminho que deu certo) e o resto HostGator.
- Recomendação: fazer

### I39 · publicacao.md: 138 linhas só HostGator, com "Fase 10" de outra skill
- Tipo: alterar
- Onde: referencias/publicacao.md linhas 5 e 13 ("Fase 10"); referencias/pacote-de-design.md "Fase 5/8"; pipeline-scrub
- Problema: restos de uma skill anterior (Fases 5, 8 e 10) em arquivos que não têm essas fases; a leitura do agente fica confusa e as referências cruzadas quebram.
- Proposta: trocar "Fase N" pelo nome do passo desta skill (ex.: "na publicação (F7)") e revisar `pacote-de-design.md`, `publicacao.md`, `pipeline-scrub.md`, `solucao-de-problemas.md`.
- Recomendação: fazer

### I40 · pipeline-scrub.md (518 linhas, 42 KB) é carregado por qualquer hero de vídeo, mas o padrão agora não usa scrub
- Tipo: alterar
- Onde: referencias/pipeline-scrub.md; modos/higgsfield.md passo 8; SKILL.md F4 (linha 51)
- Problema: SKILL.md F4 manda "Hero de scrub: pipeline-scrub.md" sem lembrar que o scrub não é mais o padrão; o arquivo tem 42 KB e as seções genéricas de qualidade (piso de qualidade, direção de design, checklist de autoteste, linhas 459-518) valem para todo site mas estão enterradas aqui.
- Proposta: extrair "Overflow e movimento reduzido", "Direção de design", "Piso de qualidade" e "Checklist de autoteste" (linhas ~459-518) para `qualidade.md` ou `referencias/piso.md` e deixar o pipeline-scrub só com o motor de scrub; no SKILL.md dizer "só se o hero for scrub".
- Recomendação: fazer

### I41 · Regra de reduced motion em 5 lugares com formulações diferentes
- Tipo: unir
- Onde: qualidade.md linha 19; ux-retencao.md §4; board-para-codigo-3d D; pipeline-scrub "Overflow e movimento reduzido"; aprendizados linha 19; ficha-da-parte
- Problema: reduzido = "troca por fade", "3 níveis", "estado final visível", "desligue giroscópio", "nenhuma requisição de vídeo"; sem fonte única, e a régua exige "movimento reduzido sempre".
- Proposta: um bloco "Movimento reduzido" em `qualidade.md` com os 3 níveis + giroscópio/WebGL + estado final sem JS; os outros arquivos linkam.
- Recomendação: fazer

### I42 · Regras do celular espalhadas e uma delas ainda manda empilhar
- Tipo: alterar
- Onde: modos/higgsfield.md linha 104 ("o celular recebe o still ... revelação leve") e solucao-de-problemas; pipeline-scrub cinco portões; image-to-html linha 54 (pôster lado a lado); hero-primeiro 1.7; board-para-codigo-3d E.8; ficha-da-parte; questionario 10
- Problema: não há empilhamento explícito remanescente fora do questionário (I04), mas a regra "pôster lado a lado, nunca empilhar objeto em cima do texto" aparece em 5 lugares e não está em `qualidade.md`, que é a "fonte única de proibidos".
- Proposta: acrescentar a frase em `qualidade.md` > Proibido no visual ("objeto empilhado sobre o texto no celular") e no `qa.mjs` não dá para checar, então no teste da ficha; deixar as outras como link.
- Recomendação: fazer

### I43 · `qa.mjs` não cobre o que a régua exige
- Tipo: adicionar
- Onde: scripts/qa.mjs; SKILL.md F5
- Problema: o QA checa overflow, imagem quebrada, alt, emoji, travessão, clichê e erro JS, mas não: movimento reduzido (emulação `reducedMotion`), foco visível, alvo de toque de 44 px, `<title>`/description/OG, link de WhatsApp com mensagem pronta, console sem erro com JS desligado, nem tamanho total da página (orçamento de peso). SKILL.md pede tudo isso "à mão".
- Proposta: acrescentar ao `qa.mjs`: rodada com `reducedMotion: 'reduce'`, checagem de meta tags, `a[href^="https://wa.me"]` com `text=`, alvos < 44 px em 390 e soma de bytes de imagens; saída continua 1 linha por falha.
- Recomendação: fazer

### I44 · F5 manda "no máximo 2 voltas" e image-to-html "máximo 3 voltas"
- Tipo: alterar
- Onde: SKILL.md F5 linha 53; modos/image-to-html.md linha 52; board-para-codigo-3d E.1
- Problema: limites diferentes para a mesma coisa (QA corrige em 2 voltas, fidelidade em 3); e a régua aprovou "repetir até sobrar só borda de 1 a 3 px" sem limite.
- Proposta: um limite só ("até 3 voltas por parte; na 4ª, mostrar ao usuário e decidir").
- Recomendação: opcional

### I45 · Ficha da parte e teste de pronto não estão amarrados ao `qa.mjs` nem ao Artifact
- Tipo: alterar
- Onde: templates/ficha-da-parte.md; hero-primeiro etapa 1.8
- Problema: o teste (desfoque, diferencial em 1 frase, motivo de cada animação, sobreposição) é manual; a ficha não tem o campo "prévia (link do Artifact)" nem a decisão do usuário ("posso seguir?: sim/não/ajuste"), então o histórico das aprovações se perde entre sessões.
- Proposta: acrescentar à ficha "Prévia: <link>" e "Aprovação do usuário: <data, frase>"; marcar que a ficha é a fonte do `memoria-projetos` ao retomar o projeto.
- Recomendação: fazer

### I46 · Prévia dentro do Claude (Artifact) não está na skill
- Tipo: adicionar
- Onde: SKILL.md F6 (linha 55: "sirva com servidor local e dê o link; file:// mostra só o hero estático"); hero-primeiro 1.8 menciona "prévia (Artifact)"
- Problema: a régua diz que prévia sempre dentro do Claude (Artifact), mas o F6 manda servidor local; o fluxo de como embrulhar uma pasta estática multi-arquivo num Artifact (`files`, `root`) não está escrito; a regra "prévia sempre no Claude" não consta nos aprendizados.
- Proposta: F6 e hero-primeiro: "prévia = Artifact (publicar com `files`, vídeo/imagens pesadas por URL), servidor local só para depurar"; incluir limites (16 MB por arquivo, 255 arquivos) e quando cair para link da Vercel preview.
- Recomendação: fazer

### I47 · Questionário clicável: regra repetida e sem limite
- Tipo: unir
- Onde: SKILL.md "Papel e voz" linha 12; templates/questionario-hero.md; hero-primeiro 2.2
- Problema: "toda decisão é pergunta clicável, uma por vez" e o questionário tem 10 perguntas uma por vez + 2 a 4 por seção: o hero pode custar 10 rodadas de clique antes de qualquer trabalho.
- Proposta: agrupar em até 4 AskUserQuestion com 2 a 3 perguntas cada (a ferramenta aceita), pular as que o briefing já responde, ordem: ação, promessa, objeto/ação, paleta/estilo.
- Recomendação: fazer

### I48 · Scripts sem citação ou sem uso declarado
- Tipo: alterar
- Onde: scripts/__pycache__/ (68 bytes pyc dentro da skill); scripts/fonte/casa.js; scripts/quadros_alfa.py; SKILL.md "Arquivos" linha 76
- Problema: `__pycache__` está dentro da skill (gitignored, mas é copiado por `instalar.sh`); `casa.js` só aparece como "triagem" dentro de uma frase; `SKILL.md` lista scripts mas não cita `fonte/` nem `recorta_fundo.py`/`quadros_alfa.py`, só `qa`, `comprimir`, `compara`, `deploy_vercel`, `video/`.
- Proposta: apagar `__pycache__`; completar a lista em SKILL.md com `fonte/` (folha, linhas, mede, casa), `recorta_fundo.py`, `quadros_alfa.py`; ou `scripts/README.md` de 10 linhas com uso de cada um.
- Recomendação: fazer

### I49 · Scripts citados com caminho vago ou inexistente
- Tipo: alterar
- Onde: referencias/video-apresentacao.md linha 21 ("modelo em `projetos/docevicio-natal/docs/video/`"); modos/image-to-html.md linha 36 (`scripts/fonte/folha.js ... "Fonte:peso|..."` sem argumento de saída; o script exige `saida.png` como 7º argumento)
- Problema: a skill depende de um projeto de cliente para o modelo `stage.html` (pode não existir em outra máquina); o uso de `folha.js` em image-to-html omite o argumento de saída que o cabeçalho do script exige (`... saida.png`).
- Proposta: copiar `stage.html` e `duracoes.json` para `templates/video/`; corrigir a linha de uso de `folha.js` com `saida.png`.
- Recomendação: fazer

### I50 · SKILL.md grande demais e lido por inteiro em todo turno de projeto
- Tipo: alterar
- Onde: SKILL.md (76 linhas, 9,5 KB; descrição de 1.000 caracteres)
- Problema: contém papel, regras, três modos, F0-F7, regras de ouro, economia e índice; a descrição do frontmatter (entra em todo turno) repete a tabela dos modos e as frases de uso; "Uniu: operacao-site, ..." (linha 8) é histórico sem uso.
- Proposta: descrição em 300 caracteres (gatilhos + "trabalha por partes"), apagar a linha "Uniu", mover a tabela dos modos e as F0-F7 antigas para o rodapé "Gates" (4 linhas); meta: SKILL.md abaixo de 55 linhas.
- Recomendação: fazer

### I51 · Ordem de leitura não é dita; leitura obrigatória cresce a cada arquivo
- Tipo: adicionar
- Onde: SKILL.md "Arquivos" e "Economia de tokens"
- Problema: a skill diz "leia só o arquivo do modo em uso", mas hero-primeiro obriga ler 3 seções de board-para-codigo, image-to-html (Fonte idêntica), `animate`, `negocios/<tipo>`, `qualidade.md` e `ux-retencao.md`; somados passam de 40 KB só no hero.
- Proposta: tabela "Fase > ler" no SKILL.md: hero = hero-primeiro + board-para-codigo A/E + image-to-html "Fonte idêntica"; seção = ficha + playbook; QA = qualidade.md checklist; pronto = video-apresentacao + publicacao-vercel. Nada fora da linha.
- Recomendação: fazer

### I52 · ux-retencao.md: "ler na F2 e na F5" não existe mais como momento
- Tipo: alterar
- Onde: SKILL.md linha 76; ux-retencao.md inteiro
- Problema: a F2 (conceito do site inteiro) virou "conceitos do hero" e cada seção tem sua ficha; o arquivo tem 44 linhas densas, mas as partes mais usadas (60-30-10 e teoria das cores para o questionário, foco único, teste do borrão) já estão em hero-primeiro e na ficha.
- Proposta: dizer "ler §1 (cor) antes do questionário de paleta e §5 (checklist) no QA"; promover "tricolor 60-30-10 explicada pela teoria das cores (complementar só na ação)" de forma literal para §1.
- Recomendação: fazer

### I53 · 60-30-10: ux-retencao diz "60% neutro, 30% cor da marca", hero-primeiro usa tricolor de cores fortes
- Tipo: alterar
- Onde: ux-retencao.md linha 3-4; questionario-hero.md pergunta 5; hero-primeiro 1.3
- Problema: ux-retencao define o 60 como "base neutra, croma quase zero"; nos dois projetos (Doce Vício, construtora) o 60 foi cor do material do nicho (papel/creme, azul de planta) e o 10 complementar na ação; o texto da skill descreve outra paleta que a que deu certo.
- Proposta: reescrever §1 com a versão aprovada: 60 = cor do material do nicho (pode ter croma), 30 = cor da marca/painel, 10 = complementar só na ação.
- Recomendação: fazer

### I54 · Playbooks: nenhuma referência a "seções que convertem" em ordem de partes e à ficha
- Tipo: alterar
- Onde: negocios/*.md "Seções que convertem"; hero-primeiro Etapa 2 (ordem vem de lá)
- Problema: as seções são listas de 7-8 itens sem a mensagem única, o diferencial típico e o teste por seção que a ficha exige; o agente reinventa a ficha de cada seção.
- Proposta: acrescentar ao final de cada item "Mensagem: ..." (1 frase) e "Dado a pedir ao cliente: ..." (para as 2 a 4 perguntas clicáveis da Etapa 2); começar por restaurante e imobiliária.
- Recomendação: opcional

### I55 · Playbooks: cada arquivo ainda cita "Modo Higgsfield" na hero com "sem texto na imagem"
- Tipo: alterar
- Onde: negocios/ecommerce.md linha 169; restaurante.md 67; imobiliaria 116; saas-app 39 (e demais)
- Problema: contradiz o fluxo aprovado, em que o board tem o texto real em português e a conferência é por sobreposição; "sem texto na imagem" vale só para o vídeo de scrub.
- Proposta: trocar por "board com texto real; o objeto-símbolo recortado do próprio board" ou marcar "(só no scrub)".
- Recomendação: fazer

### I56 · Cada playbook cabe 50-56 linhas mas repete lei no fim; fontes legais repetidas em 8 arquivos
- Tipo: unir
- Onde: negocios/*.md "Regras legais" e "Fontes" (CDC, LGPD, Decreto 7.962 em ecommerce, restaurante, saúde etc.)
- Problema: CDC arts. 31/37 e LGPD repetidos em quase todos, com os mesmos links; qualquer correção (ex.: norma nova) obriga 8 edições.
- Proposta: criar `negocios/_comum-legal.md` (CDC, LGPD, Decreto 7.962, Lei 10.962) e nos playbooks listar só o específico do setor.
- Recomendação: opcional

### I57 · Agentes citam fluxo antigo
- Tipo: alterar
- Onde: /home/user/TESTE/CLAUDE/agents/copywriter.md, pesquisa-negocio.md, qa-site.md, ref-estrutura.md
- Problema: os agentes foram escritos para F1/F3/F5 (tudo de uma vez); nenhum aceita a ficha da parte nem o escopo "só o hero" nem "só esta seção".
- Proposta: acrescentar a cada agente a entrada opcional `docs/partes/<nn>.md` e a regra "se vier ficha, limite ao escopo da parte, máximo 10 linhas".
- Recomendação: fazer

### I58 · cliches.txt: lista curta e sem uso na régua do hero
- Tipo: adicionar
- Onde: cliches.txt (33 linhas)
- Problema: a lista foi pensada para copy corrida e deixa passar o vocabulário do fluxo por partes (títulos de hero e selo: "Do papel à chave" aprovado, mas "O melhor do Brasil", "qualidade que você merece", "feito com amor", "sabor inesquecível", "momento especial", "paixão por" não estão); `qa.mjs` só confere o texto visível.
- Proposta: acrescentar 10 a 15 clichês de nicho (confeitaria, obra, clínica) e conferir `alt` e `title` no `qa.mjs`.
- Recomendação: opcional

### I59 · Regra "nunca usar nome de marca de referência" sem exceção para o logo do cliente
- Tipo: alterar
- Onde: SKILL.md linha 61 ("Nome e logo de marca de referência nunca aparecem") ; hero-primeiro 1.4 ("logo como placeholder sem nome")
- Problema: a frase pode ser lida como proibindo o logo do cliente; os dois fluxos aprovados usaram logo do cliente como referência no Runway (Doce Vício); falta dizer "logo do próprio cliente sim, de terceiros nunca".
- Proposta: reescrever: "Nome e logo de marca de terceiros nunca. Logo do cliente: usar o arquivo dele; sem arquivo, placeholder PENDENTE".
- Recomendação: fazer

### I60 · Custo: números de crédito soltos em 4 arquivos
- Tipo: unir
- Onde: hero-primeiro "Custos de referência"; leis-de-prompt linha 56 (54 créditos); publicacao.md linha 7-8 (2 e 10 a 55 créditos); aprendizados (2 créditos, 20 créditos); video-apresentacao (1 crédito por caractere)
- Problema: os mesmos custos aparecem com valores e datas diferentes; "diga o custo antes de gastar" depende de quem decorou qual vale.
- Proposta: tabela única "Custos (nov/2026)" em `modos/higgsfield.md` com data, e dizer "reconferir por `estimate_*` / saldo antes de gastar".
- Recomendação: opcional
