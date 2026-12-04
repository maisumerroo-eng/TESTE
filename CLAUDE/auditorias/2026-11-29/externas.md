# Auditoria Fonte A (externas) contra a fabrica-sites

Escopo: leitura de taste-skill, imagegen-skills, emilkowalski/skills, animate-css-skill, web-animation-skills (iart), claude-animation-skills (artemnovitckii) e image-to-3d-rebuild. Nada executado. O que `referencias/board-para-codigo-3d.md` já cobre (camadas, z-index, clip-path, curvas, entrada orquestrada do hero, reduced motion em 3 níveis, câmera 0x0 e prewarm) não foi repetido. Itens E01 a E32 servem à régua; E33 a E40 são para recusar.

### E01 · Ação na hero como função pura do tempo e máquina de estados
- Tipo: adicionar
- Onde entraria: referencias/board-para-codigo-3d.md (nova subseção em D) e referencias/hero-primeiro.md (passo 6)
- Proposta: escreva cada beat da ação (cortar a fita, metades caem, papel picado, selo) como `pose(t_ms)` pura, sem encadear tweens, com estados `parado > antecipação > ação > assentar` e botão ignorando clique enquanto ocupado. O mesmo código serve para o site, para congelar quadros no QA e para gravar o vídeo.
- Por quê: undeadpickle/image-to-3d-rebuild SKILL.md (passo 6, "Write each hero beat as a pure timeline function") e references/effects-and-physics.md ("One tap = one beat... ignore input while busy"). Nossa ação hoje é só descrita em prosa e não tem estrutura que impeça disparo duplo nem permita medir.
- Recomendação: fazer

### E02 · Mostrador de intensidade com números (antecipação, impacto, sobra)
- Tipo: adicionar
- Onde entraria: referencias/board-para-codigo-3d.md (D, Animação)
- Proposta: para a ação na hero, fixe 50% de intensidade: antecipação de 5 a 15% do movimento principal por 150 a 400 ms em direção oposta; impacto acelera para dentro do contato (potência 2,6 a 3,2), nunca ease-out; 1 a 3 quadros de golpe (flash com opacidade máxima 0,85 e queda em 40 a 90 ms, tremor curto); sobra (follow-through) de 60 a 150 ms; atraso por peça de 0 a 150 ms e amplitude ±30%, com semente fixa para o vídeo.
- Por quê: image-to-3d-rebuild references/animation-principles.md ("The dial in numbers", "Organic, weighty motion") e effects-and-physics.md ("Brief and not blinding"). Resolve "animação com motivo" sem cair em genérica nem em desenho animado.
- Recomendação: fazer

### E03 · Reentrada e interrupção da ação (clicar de novo, voltar, repetir)
- Tipo: adicionar
- Onde entraria: referencias/hero-primeiro.md (passo 6) e templates/ficha-da-parte.md (teste de pronto)
- Proposta: a ficha da ação lista 4 testes: clicar duas vezes seguidas, clicar no meio da animação, sair e voltar à seção, repetir depois de pronta (repetição pula a antecipação e a fita volta). Cada execução cancela a anterior em vez de empilhar.
- Por quê: emilkowalski/skills choreograph/SKILL.md (seção "Interruption" e "A repeat action skips the buildup") e image-to-3d-rebuild effects-and-physics.md ("The hero effect re-fires on the closing bounce"). Nossa ficha não testa estado, só aparência.
- Recomendação: fazer

### E04 · Laço de convite sem cansar (espera, repete raro, para na interação)
- Tipo: adicionar
- Onde entraria: referencias/board-para-codigo-3d.md (D)
- Proposta: o balanço "quando parado" e qualquer dica de clique (tesoura que treme, selo que pulsa) esperam cerca de 2,5 s, repetem a cada uns 6 s, param enquanto a pessoa interage, só retomam depois do reset e pausam fora da tela (IntersectionObserver). Não ocupar a viewport inteira nem oscilar perto de 0,2 Hz (1 ciclo a cada 5 s).
- Por quê: emilkowalski/skills choreograph/SKILL.md ("Attention Loops": espera ~2,5 s, `repeatDelay` ~6 s) e apple-design/SKILL.md §14 (evitar fundos em movimento de tela cheia e oscilações lentas perto de 0,2 Hz, gatilho vestibular).
- Recomendação: fazer

### E05 · Congelar a ação em qualquer instante (`?t=N`) para QA e prints
- Tipo: adicionar
- Onde entraria: referencias/board-para-codigo-3d.md (E, item 9) e templates (trecho padrão da hero)
- Proposta: toda ação/entrada da hero expõe um relógio mestre; `?t=0.8` pausa e posiciona nesse instante, `window.__ready` avisa o headless. QA tira 3 quadros (início, impacto, fim) em 1440 e 390 e monta folha de contato, em vez de depender de tempo real.
- Por quê: iart-ai/web-animation-skills gsap-web/SKILL.md ("Seek harness") e scripts/seek-shot.sh e contact-sheet.sh. Nosso item E9 só cita a ideia ("rodar só scripts nossos"), sem o mecanismo; o aprendizado do rolamento suave atrapalhando medição some com relógio controlado.
- Recomendação: fazer

### E06 · Verificação numérica do WebGL em headless (relógio falso, programas, pior quadro)
- Tipo: adicionar
- Onde entraria: referencias/board-para-codigo-3d.md (E, nova linha) e scripts/qa.mjs (opção)
- Proposta: testar o canvas com Chromium swiftshader e relógio falso (`performance.now`, `requestAnimationFrame` controlados), conferir câmera finita começando em 0x0, e que `renderer.info.programs` não muda depois da primeira ação (prewarm funcionou); pior quadro do momento forte no máximo 1,5 vezes a média. Tempo do swiftshader não diz nada de GPU, contagem de compilação diz.
- Por quê: image-to-3d-rebuild SKILL.md (passo 7, "Verify") e references/web-and-video.md ("Testing the web viewer headlessly"). Nossa seção C já pede prewarm e 0x0, mas sem como provar.
- Recomendação: fazer

### E07 · Blur curto na troca entre estados editados da base
- Tipo: adicionar
- Onde entraria: referencias/hero-primeiro.md (passo 5, estados da animação)
- Proposta: na troca "vazio > em linhas > pronto" (edições do board, mesmo alinhadas), somar `filter: blur(2px a 4px)` durante o crossfade dentro da máscara suave, voltando a 0; sempre abaixo de 20 px e só no momento dedicado. Esconde resíduo de 1 a 3 px de desalinhamento e de tom.
- Por quê: emilkowalski/skills emil-design-eng/SKILL.md ("Use blur to mask imperfect transitions": sem blur se veem dois objetos sobrepostos). Resolve exatamente o resíduo que aprendizados.md registra nas edições do Nano Banana Pro (desloca ~8 px, muda tom).
- Recomendação: fazer

### E08 · Linha de base de celular de verdade (svh, toque, viewport, tema)
- Tipo: adicionar
- Onde entraria: qualidade.md (Técnica) e referencias/hero-primeiro.md (passo 7, celular)
- Proposta: bloco fixo para todo site: hero com `min-height:100svh` (nunca `100vh`; `dvh` só em casca de app), `viewport-fit=cover` mais `env(safe-area-inset-*)`, `-webkit-tap-highlight-color:transparent`, `touch-action:manipulation`, campos com 16px, `user-select:none` só em controles, `theme-color` por esquema claro/escuro, `:hover` só em `(hover:hover) and (pointer:fine)`, feedback no `:active`/pointerdown. Canvas com `touch-action:pan-y` para não roubar rolagem.
- Por quê: emilkowalski/skills mobile-native/SKILL.md ("Baseline" e "Never Ship"). Nossa skill não tem nenhuma menção a svh/dvh, safe-area ou tap-highlight (busca no repositório), e o pôster do celular depende de a hero caber na altura visível.
- Recomendação: fazer

### E09 · Hero com exatamente uma tela, conferida em 5 larguras, CTA dentro da dobra
- Tipo: adicionar
- Onde entraria: scripts/qa.mjs (VIEWPORTS) e referencias/hero-primeiro.md (passo 8)
- Proposta: QA mede a hero em 1440x900, 1280x720, 1024x768, 820x1180 e 390x844: o CTA principal e o objeto inteiro dentro da primeira tela, nenhum pedaço da seção seguinte aparecendo, e a hero não termina cortada pela dobra. Laptop pequeno (1280x720) passa a ser caso de teste.
- Por quê: Leonxlnx/taste-skill references/layout-v4.md ("Exactly the first screen, 100svh... Nothing of the next section shows at 1440, 1280, 1024, 820, 768 and 390"; checks `hero-fold`, `fold-card`) e imagegen-skills image-to-code §15 (primeira tela em laptop pequeno). Nosso qa.mjs só roda 1440x900 e 390x844.
- Recomendação: fazer

### E10 · Board vertical próprio para o pôster do celular
- Tipo: adicionar
- Onde entraria: referencias/hero-primeiro.md (passo 7) e templates/questionario-hero.md (pergunta 10)
- Proposta: depois do board desktop aprovado, gerar 1 board 9:16 (390x844) com o board aprovado como referência (mesma tricolor, faixas, fonte; título | objeto lado a lado) e usar como especificação de composição do celular; o objeto continua recortado do board desktop para não mudar perspectiva. Custo: 2 créditos no Higgsfield.
- Por quê: imagegen-skills imagegen-frontend-mobile/SKILL.md §3 (tela primeiro) e image-to-code §5 (não recortar para obter layout legível, gerar fresco). Hoje o celular é um recorte do desktop e a composição é improvisada no código. Risco: deriva de perspectiva, por isso só a composição vem do board novo.
- Recomendação: opcional

### E11 · QA ampliado: toque, 320 px, colisão, contraste, sem JS e movimento reduzido
- Tipo: adicionar
- Onde entraria: scripts/qa.mjs e agents/qa-site.md
- Proposta: acrescentar ao qa.mjs, sem mudar o formato "1 linha por falha": alvos de toque abaixo de 44 px fora de texto corrido; overflow a 320 px; elementos se sobrepondo no celular; contraste de texto medido no pixel (inclui texto sobre objeto); página carregada com JS desligado e com `prefers-reduced-motion: reduce` conferindo que nenhum conteúdo ficou invisível.
- Por quê: Leonxlnx/taste-skill references/gate.md (checks `tap-size`, `collide`, `off-viewport` a 320, `hidden-content` com scripts desligados, `reduced-motion`, `text-contrast`). Nosso qa.mjs checa overflow, imagem, alt, emoji, travessão e clichê, mas não vê nada disso; o "reveal sempre com classe js" de aprendizados.md hoje depende de memória.
- Recomendação: fazer

### E12 · Texto sobre o objeto com máscara e contraste medido
- Tipo: adicionar
- Onde entraria: ux-retencao.md (§1, contraste) e referencias/board-para-codigo-3d.md (B, texto atrás e na frente)
- Proposta: onde o título gigante passa sobre o objeto ou sobre a faixa de cor, aplicar scrim/máscara de fade (degradê da cor do fundo, máscara lateral ou desfoque suave atrás do texto) e conferir o contraste na pior região amostrada (AA 4.5:1 ou 3:1 em texto grande), nunca opacidade solta.
- Por quê: imagegen-skills imagegen-frontend-mobile/SKILL.md §18 ("Image-behind-text": scrim, máscara lateral, "raw image under text with no readability support" proibido) e taste-skill `text-contrast`. Nosso ux-retencao fala de AA mas não de texto sobre imagem, que é a estética dos boards do Higgsfield.
- Recomendação: fazer

### E13 · Orçamento de peso com números e medição
- Tipo: adicionar
- Onde entraria: qualidade.md (Técnica) e scripts/qa.mjs (ou script novo perf)
- Proposta: tabela de limites com aviso e reprovação: hero até 400 KiB e demais fotos até 250 KiB, imagens somando até 2400 KiB, no máximo 4 arquivos de fonte, imagem com largura 2,2x a exibida reprova, `<img>` sem width/height e fora da dobra sem lazy, WebGL com no máximo 4 contextos vivos, CLS abaixo de 0,1, LCP abaixo de 2,5 s a 4,5 s (CPU). Medido em 1440 e 390 e mostrado ao usuário.
- Por quê: Leonxlnx/taste-skill references/perf.md (tabela WARN/FAIL e "Usual fixes"). O SKILL.md exige "velocidade medida e mostrada" mas não define limite; com hero em WebGL, scrub e mapa de profundidade o peso estoura sem alarme.
- Recomendação: fazer

### E14 · Teste de pior caso para título do pôster, cardápio e catálogo
- Tipo: adicionar
- Onde entraria: qualidade.md (Checklist) e negocios/restaurante.md, negocios/ecommerce.md
- Proposta: antes de entregar, rodar um "dados ruins" com palavra longa de título em português no pôster 390 (ex.: "Apartamentos", "Confeitaria artesanal"), nome de item de 60 caracteres, preço `null`, 0 itens na categoria, item sem foto, 60 itens, "R$ 1.234,56" e acentos; defesas: `overflow-wrap:anywhere`, `min-width:0` em colunas de texto, `-webkit-line-clamp` em cards, alvo mínimo 165 px na grade de 3 colunas.
- Por quê: emilkowalski/skills break-ui/SKILL.md ("Failure signatures", "Truncate, wrap, or clamp") e CATALOG.md. O aprendizado das miniaturas que estouram 390 px por 2 px (aprendizados.md) é a mesma família; hoje só o qa.mjs pega e só em dado atual.
- Recomendação: fazer

### E15 · Ficha da parte com tabela de coreografia e "o que não se move"
- Tipo: alterar
- Onde entraria: templates/ficha-da-parte.md
- Proposta: trocar a linha livre "Animações sutis e o motivo" por tabela (elemento, papel Líder/Apoio/Decoração/Estático, início, duração, movimento, relação Junto/Sobreposto/Sequência) e uma linha "Não se move e por quê" com até 5 itens. Decoração só dá fade; um só líder por parte.
- Por quê: emilkowalski/skills choreograph/SKILL.md ("Required Output Format", partes 1 e 2). Hoje a ficha aceita "animação sutil" sem hora nem papel, e o teste de pronto (c) "cada animação tem motivo escrito" fica subjetivo.
- Recomendação: fazer

### E16 · Motivo de animação em lista fechada, com frequência e rejeitados
- Tipo: alterar
- Onde entraria: referencias/board-para-codigo-3d.md (D, primeira linha) e templates/ficha-da-parte.md
- Proposta: o motivo precisa ser uma de: feedback, consistência espacial, indicar estado, evitar mudança brusca, explicação (marketing), ou delight (só em momento raro: hero, selo, sucesso). Registrar a frequência de uso (vista uma vez = pode ser mais longa; hover = quase imperceptível) e listar até 3 candidatos que foram rejeitados e por quê.
- Por quê: emilkowalski/skills find-animation-opportunities/SKILL.md ("The Gate": frequência, propósito, velocidade, função; Parte 2 "Rejected candidates"). Nossa D já pede propósito nomeado, mas a lista é aberta e sem registro de recusa.
- Recomendação: fazer

### E17 · Catálogo de momentos de seção prontos (um por parte, nunca na hero)
- Tipo: adicionar
- Onde entraria: nova referencias/momentos-de-secao.md, citada em hero-primeiro.md (Etapa 2, passo 4)
- Proposta: lista curta de momentos nomeados com quando usar e versão estática: frase que acende palavra por palavra no scroll (`word-highlight`), foto que revela do cinza (`picture-develops`, 1,6 s, uma vez), capítulos com foto que cobre a anterior por baixo (`photo-chapters`, 3 a 5), passos ao lado de um quadro fixo (`pinned-chapters`), palavra de 2 a 5 letras que se monta (`letters-assemble`), linha que sobe trocando a cor do fundo (`line-carries-colour`), barra de letra que inunda o fundo. Cada um ocupa só a própria seção e termina em estado final visível.
- Por quê: Leonxlnx/taste-skill references/moments.md (tabela "Where each fits") e assets/moments/*/moment.js (2 a 9 KB cada, usam tokens `--bg/--ink/--accent`). Resolve "ficha da parte exige 1 momento forte" sem reinventar a cada seção; reaproveitar o método, não o código copiado sem leitura.
- Recomendação: fazer

### E18 · Regra de estado estático e relógio de segurança em todo momento
- Tipo: alterar
- Onde entraria: referencias/board-para-codigo-3d.md (D, linha "Estado final sempre visível sem JS")
- Proposta: acrescentar o mecanismo: classe `mo-js` no `<head>`, com `setTimeout` de uns 2,5 s marcando `mo-safe` que mostra o estado final se o módulo falhar; entrada da hero com guarda de ~700 ms (palavras não ficam escondidas esperando o JS); cada momento tem versão fixa para celular e para movimento reduzido, que pode rodar leve no celular quando for só transform/clip/cor.
- Por quê: taste-skill references/moments.md ("The still rule", `mo-safe`, "phoneRuns") e motion.md (script de `m-enter` com 700 ms). Nossa regra diz o resultado ("sem JS fica visível") sem dar o mecanismo que o garante.
- Recomendação: fazer

### E19 · Movimento reduzido: consulta positiva, rede de segurança 0,01 ms, mudança ao vivo
- Tipo: alterar
- Onde entraria: referencias/board-para-codigo-3d.md (D, linha de reduced motion) e ux-retencao.md
- Proposta: escrever o efeito elaborado dentro de `(prefers-reduced-motion: no-preference)` (opt-in), rede global com `0.01ms` e não `0s` (quebra JS que espera `transitionend`), ouvir `matchMedia(...).addEventListener('change')` para valer sem recarregar, e tratar `prefers-reduced-transparency` e `prefers-contrast: more` onde houver vidro/blur.
- Por quê: iart-ai/web-animation-skills accessible-animation/SKILL.md ("CSS layer", "JS layer") e emilkowalski/skills apple-design/SKILL.md §14. Nossa D tem os 3 níveis mas não esses detalhes que falham em silêncio.
- Recomendação: opcional

### E20 · Combinatória por seção: âncora de composição e modo de fundo, com regra de rejeição
- Tipo: alterar
- Onde entraria: modos/image-to-html.md (Boards gerados) e templates/ficha-da-parte.md
- Proposta: além das escolhas por site, cada seção declara 1 âncora (centrada, topo-esquerda com apoio embaixo-direita, texto embaixo sobre imagem, off-grid editorial, imagem-como-tela com área segura, 40/60 invertido) e 1 modo de fundo (sólido com ativo, textura, sangrado com tom, duotone, bloco de cor + detalhe, diptico). Registrar num log e reprovar o conjunto se a mesma âncora repetir mais de 2 seguidas, o mesmo fundo mais de 3, ou não houver nenhuma seção mini e nenhum fundo sangrado; variar a intensidade (claro, rico, calmo) ao menos 2 vezes.
- Por quê: imagegen-skills imagegen-frontend-web/SKILL.md ("Composition Anchor", "Background Mode", §5 "Section size variety", §18 "Composition variety check"). Nossa image-to-html só exige "pelo menos 3 âncoras" no site inteiro, o que permite seções repetidas na sequência quando o fluxo é seção por seção.
- Recomendação: fazer

### E21 · Componentes assinatura e linguagem de movimento implícita na combinatória
- Tipo: adicionar
- Onde entraria: modos/image-to-html.md (lista "Escolha combinatória") e templates/questionario-hero.md (pergunta 6)
- Proposta: acrescentar duas categorias às escolhas gravadas no briefing: "componentes assinatura" (exatamente 4, ex.: masonry diagonal, baralho de cards em 3D, fatias que se expandem ao passar o mouse, bento sem vão, arco de polaroids, moldura de recorte em camadas, faixa de números gigantes) e "linguagem de movimento" (exatamente 2: texto que revela com o scroll, seção fixa narrativa, flutuar escalonado, deriva de imagem, acordeão suave, atravessar em fade) que o board deve sugerir visualmente, para a animação já nascer com motivo.
- Por quê: imagegen-skills image-to-code §12 e imagegen-frontend-web §2 ("Signature Component Set", "Motion-Implied Language": "not coding instructions, visual-direction cues"). Nossa combinatória tem fio narrativo e momento de segunda leitura, mas deixa movimento e componentes soltos.
- Recomendação: opcional

### E22 · Objeto-herói no máximo em 3 seções; cada promessa do título em imagem
- Tipo: adicionar
- Onde entraria: referencias/hero-primeiro.md (Etapa 2) e templates/ficha-da-parte.md
- Proposta: o objeto da hero (caneca, chave, maquete) aparece inteiro na hero e em no máximo 2 seções; as outras mostram outra coisa (uso, detalhe, ingrediente, processo), cada seção com imagem diferente da anterior, cada promessa do título ilustrada, e nenhum fato repetido em duas seções (CTA e prova ficam em lugares distintos).
- Por quê: taste-skill SKILL.md §2 ("One object never carries the page", "a different picture each section", "every headline promise pictured", "no fact twice") e references/sections.md §1. Evita o site de seção por seção virar 8 cópias da mesma caneca.
- Recomendação: fazer

### E23 · Entrada para a página do item com View Transitions e `<dialog>` animado em CSS
- Tipo: adicionar
- Onde entraria: negocios/restaurante.md (vitrine + página do item) e negocios/ecommerce.md
- Proposta: foto da vitrine e foto da página do item compartilham `view-transition-name` (elemento compartilhado), com `@view-transition { navigation: auto }` como melhoria progressiva; o `<dialog>` do item abre com `@starting-style` e `transition-behavior: allow-discrete`, crescendo a partir do cartão tocado (origem consciente). Sem suporte, abre direto.
- Por quê: iart-ai/web-animation-skills page-transition-animation/SKILL.md (Solução B, View Transitions) e micro-interaction/SKILL.md ("Pure CSS path": `@starting-style` e `allow-discrete`). Nossa skill menciona `<dialog>` com endereço próprio só em restaurante.md e sem nenhuma transição, e a busca por `view-transition`/`starting-style` nos .md não acha nada.
- Recomendação: opcional

### E24 · Ficha de fatos e cartão de voz antes da copy
- Tipo: adicionar
- Onde entraria: templates/briefing.md (seção Direção) e agents/copywriter.md
- Proposta: acrescentar ao briefing: o que o cliente faz hoje em vez do nosso serviço, o que o negócio não faz (um limite admitido), um "inimigo" (hábito, não o leitor), 3 detalhes verdadeiros e um pouco inconvenientes, frases reais dos compradores, e o registro de voz escolhido entre 4 ou 5 opções (só fatos, técnica e seca, carta do fundador, brincalhona, sensorial em segunda pessoa). Cada artifício retórico (tríade, "X, não Y") só uma vez na página.
- Por quê: taste-skill references/copy-voice.md (§1 fact sheet, §2 voice card, §5 device budget) e copy-registers.md. O briefing só pede "Tom de voz (3 palavras)", o que gera a mesma voz morna para todo cliente; a causa é falta de insumo e não falta de regra.
- Recomendação: fazer

### E25 · Sinais de cópia que faltam (tira de 3 números, título em dois fragmentos, virtude, fecho de piada)
- Tipo: alterar
- Onde entraria: qualidade.md (Sinais quietos) e cliches.txt (aviso, não bloqueio)
- Proposta: somar aos sinais quietos: tira de 3 números acima de rótulos de uma palavra; título "X. Y." mais de 1 vez; "Quatro projetos, quatro problemas" (par de números); palavras de virtude sobre si mesmo (honesto, genuíno, de verdade, sem enrolação, com carinho); fecho de piada no fim de cada parágrafo; assinatura de rodapé tipo "Feito com amor desde 2019" (data inventada); detalhe inventado para parecer específico (lote, horário exato). Virtude e tira de números como aviso no qa.mjs.
- Por quê: taste-skill references/copy-tells.md ("Second generation: the tells now" e a regra "fix is facts and decisions, never synonyms"). Nosso cliches.txt cobre a primeira geração de clichês e 4 sinais quietos; os tiques novos passam batido.
- Recomendação: fazer

### E26 · Histórico anti-repetição entre projetos (hero, paleta, fonte, momento, ação)
- Tipo: adicionar
- Onde entraria: CLAUDE/memoria/ (arquivo de histórico) e SKILL.md (F2 Conceito)
- Proposta: cada projeto grava num único arquivo curto (`memoria/fabrica-historico.md`) hero, paleta, fonte display, âncoras, momento de seção e ação na hero usados; na F2, os 3 últimos de cada categoria ficam fora das propostas, salvo pedido do cliente. O usuário continua escolhendo, só some a repetição.
- Por quê: taste-skill SKILL.md §4 passo 4 ("Each command keeps a history, so pages differ") e moments.md ("the three dealt last stay out"). qualidade.md já proíbe "repetir a família de paleta do site anterior" mas sem nenhuma memória que permita cumprir.
- Recomendação: fazer

### E27 · Vídeo de apresentação: faixa de legenda segura, gancho no quadro 1, loudnorm
- Tipo: alterar
- Onde entraria: referencias/video-apresentacao.md (Roteiro e Sincronia) e referencias/receitas-ffmpeg.md
- Proposta: na versão 9:16, reservar a faixa de legenda (cerca de y 950 a 1030 de 1280) e manter o elemento circulado e o objeto fora dela; abrir já com o gancho em ação no quadro 1; cortes a cada 2 a 4 s com o tempo mais longo na explicação do mecanismo; `loudnorm=I=-14:TP=-1.5` ao mixar a narração, com `apad` e `-shortest`.
- Por quê: artemnovitckii/claude-animation-skills skills/zach-d-films/SKILL.md (passos 5 e 7: faixa de legenda, "Start the hook in action on frame 1", `loudnorm`). Ataca o erro já registrado na régua ("legenda do vídeo cobrindo o elemento circulado").
- Recomendação: fazer

### E28 · Gravação do vídeo por tempo controlado em vez de captura em tempo real
- Tipo: alterar
- Onde entraria: referencias/video-apresentacao.md (Sincronia, passo 4) e scripts/video/grava.js
- Proposta: o palco avança por `renderAt(t)`/relógio falso passo a passo (30 fps) e fotografa cada quadro, em vez de CDP screencast em tempo real; as marcas (círculo na palavra) e a ação da hero (E01) viram funções do tempo, o resultado é idêntico a cada passada e o regravar de um trecho não deriva.
- Por quê: artemnovitckii zach-d-films/SKILL.md ("`update(t)` must depend only on `t`: a render can start in the middle of a shot") e image-to-3d-rebuild web-and-video.md ("Fake clock... `__step(ms, dt)`", "use a game-time clock, never wall time"). Nossas pegadinhas (scroll suave, marcas que variam) vêm do tempo real.
- Recomendação: opcional

### E29 · Rolagem nativa por padrão; Lenis só por exceção documentada
- Tipo: alterar
- Onde entraria: referencias/board-para-codigo-3d.md (D, linha de Scroll) e referencias/pipeline-scrub.md
- Proposta: trocar "com Lenis, um único loop no ticker" por: padrão é rolagem nativa com `animation-timeline: view()` ou `scroll()` e fallback leve; Lenis/smooth-scroll só quando uma seção pinada exigir, com motivo escrito na ficha, desligado em movimento reduzido e no celular, e `ScrollTrigger.refresh()` após fontes e imagens.
- Por quê: iart-ai accessible-animation/SKILL.md (Tier 1: "smooth-scroll hijacking (Lenis/Locomotive)" removido sob movimento reduzido), taste-skill motion.md ("scroll-jacking, smooth-scroll libraries" nunca) e nosso aprendizados.md (rolagem suave atrapalhou medição). Hoje a D autoriza Lenis sem custo declarado.
- Recomendação: fazer

### E30 · Harmonizar o limite de momentos (por página x por parte)
- Tipo: alterar
- Onde entraria: referencias/board-para-codigo-3d.md (D, "Não revele card, linha ou foto a cada seção... só o hero e 1 ou 2 momentos dedicados por página")
- Proposta: reescrever para a régua do projeto: a hero tem a ação; cada seção pode ter 1 momento forte (E17), nunca dois seguidos nem em card; o que proíbe é revelar card/linha/foto genérico a cada rolagem.
- Por quê: contradição interna. A D copia a regra do taste-skill (references/motion.md: "Scrolling moves nothing but the dealt moment", 1 a 2 por página) e hero-primeiro.md pede "no máximo 1 momento forte por parte" em site seção por seção. Quem aplica D corta momentos que a ficha exige.
- Recomendação: fazer

### E31 · Boards "todos juntos" x uma seção por rodada
- Tipo: alterar
- Onde entraria: modos/image-to-html.md (Boards gerados, 3a linha)
- Proposta: trocar "mande todos juntos com `generate_image_batch`" por "no fluxo por partes gere um board por rodada, em tamanho grande; lote só em projeto que o usuário pediu inteiro de uma vez", mantendo a continuidade (mesma tricolor, faixas, fonte e tratamento do hero) e deixando explícito que o custo de lote é decidido antes.
- Por quê: o padrão do imagegen-skills imagegen-frontend-web/SKILL.md §5 ("Generate one separate horizontal image PER section... 6 seções = 6 imagens", "default high") foi copiado para image-to-html.md, mas contradiz hero-primeiro.md (uma parte por vez, GATE, perguntar "posso seguir?") e a regra de gastar crédito só com aval. A continuidade (§16 "Multi-image consistency") é o que vale manter.
- Recomendação: fazer

### E32 · Gate de fim com rodadas limitadas e renúncias com motivo
- Tipo: adicionar
- Onde entraria: SKILL.md (F5) e scripts/qa.mjs (arquivo `docs/qa-renuncias.md` lido pelo script)
- Proposta: máximo de 3 rodadas de QA; falso positivo é registrado com motivo (nunca contornando a checagem) e entra no relatório final junto com as falhas abertas; o relatório de entrega começa pela linha de resultado (OK, ABERTO ou RENUNCIADO). Hoje a regra é "máximo 2 voltas" sem destino para o que sobrou.
- Por quê: taste-skill references/gate.md e SKILL.md §4 passo 6 e 7 (rodadas, `waivers.json`, "Never edit the kit's files or hide anything from the checker"). Evita o QA ser ignorado quando o script erra e evita burlar o script.
- Recomendação: opcional

### E33 · Recusar "nada se move com o scroll, sem parallax, sem inclinar"
- Tipo: recusar
- Onde entraria: referencias/board-para-codigo-3d.md (D, só o trecho "sem marquee gratuito" já existente fica)
- Proposta: não adotar a regra de que apenas o momento sorteado se move ao rolar, nem o veto a parallax, inclinação e movimento por ponteiro. Manter só o que já temos: não revelar card genérico a cada rolagem.
- Por quê: taste-skill motion.md ("Scrolling moves nothing but the dealt moment", "no tilt") e SKILL.md rule 5 contradizem a régua: profundidade por camadas no mouse e no giroscópio (Doce Vício), movimento ligado ao scroll em `animation-timeline: view()` e a ação na hero. O alvo deles é site corporativo neutro, o da régua é site mega estilizado.
- Recomendação: não fazer

### E34 · Recusar "WebGL e efeito só em tech; negócio local só com fotografia"
- Tipo: recusar
- Onde entraria: modos/higgsfield.md e referencias/board-para-codigo-3d.md (C, "Ordem de custo")
- Proposta: não adotar a divisão por tipo de negócio que proíbe canvas/shader em doceria, café, hospedagem e loja. A escada de custo (PNG em camadas, parallax, foto 3D por profundidade, three.js) continua sendo decidida pelo board, não pelo setor.
- Por quê: taste-skill SKILL.md rule 8 e references/effects-objects.md ("a cup on a cafe never", "effects only where the trade has a technical subject") reprovaria a caneca "foto 3D" em WebGL do Doce Vício, que o usuário aprovou como sucesso. Aproveitar só o orçamento de contextos (E13).
- Recomendação: não fazer

### E35 · Recusar "no celular, texto primeiro e objeto embaixo"
- Tipo: recusar
- Onde entraria: referencias/hero-primeiro.md (passo 7, manter) e modos/image-to-html.md (laço de fidelidade, item 5, manter)
- Proposta: manter o pôster lado a lado (título | objeto) e não adotar o empilhamento "o texto, depois a imagem só se couber" nem a imagem 390x292 abaixo do texto.
- Por quê: taste-skill references/layout-v4.md ("Phone: the text first; a photograph above it only when the whole hero ends by H - 24 - bar"; "splits stack text first") contraria o que o usuário reprovou ("empilhar produto em cima do texto desceu o impacto", aprendizados e régua item 6). Usar apenas o teste de dobra (E09).
- Recomendação: não fazer

### E36 · Recusar fatos "plausíveis" marcados como assumidos e fotos de banco como substitutas
- Tipo: recusar
- Onde entraria: regra de ouro do SKILL.md (manter) e qualidade.md (manter)
- Proposta: não adotar o "What may be assumed" (horários e preços plausíveis com `data-assumed`), nem contatos em `.example`, nem fotos de stand-in de banco listadas no relatório; sem dado continua `PENDENTE` e visível ao usuário, com foto real do cliente ou imagem gerada no mesmo mundo do board.
- Por quê: taste-skill copy.md ("What may be assumed") e SKILL.md §2 ("licensed stand-in photographs") conflitam com "Nunca inventar dado" do núcleo e com "Imagem de banco genérica" proibida em qualidade.md. Risco real: horário inventado em site de cliente.
- Recomendação: não fazer

### E37 · Recusar o alvo "empresa profissional neutra" e hero sempre contida
- Tipo: recusar
- Onde entraria: qualidade.md (manter "Fazer" e proibidos atuais) e modos/image-to-html.md
- Proposta: não adotar "looks made for this client, not an art piece", fundos planos obrigatórios, um só estilo de botão e hero "calma, com muito espaço negativo". Manter apenas as listas de anti-lixo que não conflitam (sem pílula ou selo que o board não mostra, sem caixa dentro de caixa).
- Por quê: taste-skill SKILL.md (intro: referência figma.com e x.ai; "flat grounds, one button style") e imagegen-skills image-to-code §14 ("Hero Cleanliness Rule", "avoid... fake stats, badges") empurram para o oposto da régua (faixas, painel de cor, palavra gigante, selo físico no CTA, CTA com identidade própria por componente).
- Recomendação: não fazer

### E38 · Recusar "nunca recorte imagem antiga; gere de novo"
- Tipo: recusar
- Onde entraria: referencias/hero-primeiro.md (passo 5, recorte de peças, manter)
- Proposta: manter recorte das peças e base editada do próprio board; a regeneração nova só para detalhe ilegível, como já está em board-para-codigo-3d.md A1.
- Por quê: imagegen-skills image-to-code §5 e §6 ("do not crop a hero out of a board... generate a fresh image") produz outra perspectiva e outra peça; o aprendizado do projeto diz o contrário ("peça isolada redesenhada pela IA mudou a perspectiva do board"; "fita refeita ficou diferente"). Ver E10 para o único uso aceito (composição do celular).
- Recomendação: não fazer

### E39 · Recusar a tabela do Animate.css (bounceIn, tada, fadeInUp em tudo, 1 a 3 s)
- Tipo: recusar
- Onde entraria: nenhum arquivo (não instalar a skill; manter qualidade.md "Animação em tudo")
- Proposta: não adotar biblioteca nem guia de seleção por tipo de elemento, nem observer que anima tudo abaixo da dobra.
- Por quê: msrbuilds/animate-css-skill animate-css-skill/SKILL.md ("Animation Selection Guide": CTA com `bounceIn`/`tada`, cards com `zoomIn`, parágrafos com `fadeInUp`; duração padrão 1 s, hero 2 s, ambiente 3 s) é a "animação em tudo" que qualidade.md proíbe e que viola a regra de propósito nomeado. A única parte útil (carregar só o CSS necessário) já é nossa prática.
- Recomendação: não fazer

### E40 · Recusar sorteio de hero, paleta e momento e o pipeline Godot/Meshy
- Tipo: recusar
- Onde entraria: nenhum arquivo (manter F2 com escolha clicável do usuário)
- Proposta: não adotar o "deal, never choose by taste" nem o pipeline "scan 3D, rebuild em Godot, bake, vídeo Movie Maker"; aproveitar só os princípios (E01, E02, E06) e o histórico (E26).
- Por quê: taste-skill SKILL.md §4 passo 4 tira a escolha do usuário, e o papel dele é ser o gosto (SKILL.md "Papel e voz"); undeadpickle/image-to-3d-rebuild SKILL.md exige Godot 4, geração paga Meshy/Tripo, Python e PC local, contra a economia de token e crédito, e a régua faz o 3D leve com foto, profundidade e WebGL.
- Recomendação: não fazer
