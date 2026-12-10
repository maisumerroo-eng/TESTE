# SEMPRE: em qualquer edição/criação de vídeo, invocar a skill `elite-video-editor` (todas as regras + 12 conceitos de motion sem cara de IA).

# Edição de vídeo: referências antes de editar

Sempre que for editar ou criar vídeo, antes de decidir cortes, efeitos, texto e som, buscar referências e se inspirar nelas (ou usar direto quando couber):

1. **Instagram / TikTok / Shorts virais** do mesmo gênero: ritmo de corte, ganchos dos primeiros 2s, estilo de legenda, trilha e efeitos sonoros em alta.
2. **Higgsfield Katana**: catálogo de presets (`get_preset_instructions` sem preset lista títulos e descrições; `get_presets` com `source: "katana"` abre o catálogo). Usar como referência de linguagem visual de edits. Gerar com Katana só com créditos e com o custo avisado antes.
3. **Higgsfield Viral / Genjutsu / Marketing Studio** (`get_presets`): efeitos e motion em alta.
4. **21st.dev video blocks** (`video_search_blocks`, `video_list_blocks`): títulos animados, transições, overlays (ex.: Chromatic Slam, Shattered Title Assembly, HUD Corners, Scramble Resolve). Usar como inspiração ou renderizar e encaixar no vídeo.

Regras:
- Referência serve de inspiração de técnica, não para copiar o vídeo dos outros.
- Escolher só o que serve ao conteúdo, ao tom e ao público do vídeo.
- Dizer na entrega quais referências e templates inspiraram a edição.

# Roteiro e copy viral (SEMPRE, antes de qualquer reel/anúncio)

- **SEMPRE invocar as skills do Ootto pela ferramenta Skill** (não só seguir de cabeça): virality, going-viral, viral-hook-writer, reel-scripter, on-screen-text-writer, cta-writer, caption-and-hashtags, humanizer. Dizer na entrega quais foram usadas.
- Ideia de vídeo não é só mascote/3D: pesquisar o que clínicas grandes e virais postam e inovar no formato de gravação (comercial, desafio, trend), modelando a técnica.

Skills do Ootto instaladas em `.claude/skills/` (MIT). Fluxo:
1. **Referência real primeiro**: Viral Swipe File (`find-viral-videos`, `write-hooks`: reels virais do nicho com gancho e fator viral) e ViralHunt (`trending`: tendências, áudios, horários). Sem plugin: buscar no Instagram/TikTok. Modelar o FORMATO, nunca copiar texto.
2. **Estratégia** (`going-viral`): escolher UM objetivo → emoção. Salvar = alívio + lista numerada. Compartilhar = espanto/indignação/status. Seguir = FOMO. Lead = palavra no comentário + entrega no DM.
3. **9 boxes** (`virality`), só com fatos reais do cliente: quem exato · dor · dor maior · o que os outros erram · por que você · prova real (de quem) · o que faz · sentimento depois · UMA ação. Box sem fato fica de fora, nunca inventar.
4. **Gancho** (`viral-hook-writer`, checklist do `virality`): 3 a 10 opções e testar as 3 melhores. O gancho tem que passar nos 8 pontos:
   - quadro 0 já em movimento;
   - algo reconhecível na tela;
   - elemento ≥40% da tela;
   - evento extraordinário antes de 3s;
   - frase-gancho entra em ~1,2–1,6s, palavra por palavra;
   - 1ª palavra falada em ≤0,5s;
   - funciona no mudo;
   - fala da vida do espectador ("você/seu"), não da ferramenta.
5. **Roteiro** (`reel-scripter`/`reel-builder`), em duas colunas: FALA | NA TELA. Toda linha com visual próprio, nada parado.
   - Promessa no gancho, pagamento só no fim ("a última é a que…").
   - Etapas numeradas com linha de chegada visível.
   - Re-gancho em ~4/9/15s.
   - Cadeia problema → solução → novo problema (estilo "Como fazer… Fator").
   - 35–75 palavras para 15–30s; ~110–140 para 45s.
   - Ler em voz alta e cortar 20%.
6. **Texto na tela** (`on-screen-text-writer`): manchete por batida (≤7 palavras), palavra-chave em destaque, teste no mudo.
7. **CTA** (`cta-writer`): um pedido só, com frase de motivo antes. Palavra fácil ("Comenta X") e que entregue algo real no DM. Link nunca no comentário público.
8. **Revisão**: `humanizer` (tirar cara de IA: triades forçadas, travessões, aberturas encenadas) + legenda (`caption-and-hashtags`) com a palavra-chave na 1ª linha.
- **Outras skills do Ootto em uso** (`.claude/skills/`): `content-factory` (pipeline inteiro), `ai-brain` (memória: o cofre é `memoria/AI Brain/` neste repo; "wrap up" salva, início de pedido lê o relevante), `content-calendar`, `series-planner`, `story-sequencer`, `b-roll-shot-list`, `content-repurposer`, `cross-platform-reformatter`, `ugc-creator-brief`, `comment-mining`, `social-listening`, `social-proof-mining`, `audience-personas`, `competitor-teardown`, `content-audit`, `dm-script-writer` + `comment-responder` (palavra-chave → DM), `best-time-scheduler`, `analytics-readout`, `paid-social-brief`. `agent-reach` ficou fora de propósito (sequestra toda busca e instala ferramentas de terceiros); baixar reel = yt-dlp/embed + faster-whisper.
- Sinais do algoritmo: tempo assistido/conclusão, envios por DM, curtidas por alcance. Loop final que volta ao gancho ajuda o replay.
- Variar o ângulo a cada post: resultado primeiro · contrário · dor primeiro · autoprova · "algo quebra".
- Saúde (COFFITO/CFM): sem promessa de cura, sem antes/depois de paciente; usar "ajuda", "pode", "objetivo".

**Pesquisa pesada antes de escrever (obrigatório):**
- Ler o site, o Instagram e os posts/comentários do cliente: dores com as palavras do público, números reais, diferenciais, nomes.
- 3 a 5 reels virais do nicho (Swipe File/ViralHunt/IG/TikTok), dissecados com `reel-analyzer`: gancho, batidas, ritmo, visual.
- Tendência atual do nicho (`trend-spotter`) e dúvidas reais (comentários, Reddit, Google "as pessoas perguntam").
- Mostrar na entrega a pesquisa resumida e de onde veio cada fato.

**Nada de cara de IA (passar `humanizer` + estas regras em PT-BR):**
- Fato concreto do cliente em toda frase: nome, bairro, número real, objeto da cena. Nada de "transforme sua vida", "eleve", "descubra o poder", "jornada", "incrível", "revolucionário".
- Sem "não é X, é Y" de efeito, sem trinca forçada ("rápido, fácil e eficaz"), sem frase de efeito no fim repetindo a ideia, sem travessão em tudo, sem aberturas encenadas ("Sabe aquele momento em que…?").
- Fala de gente: frases curtas, gíria leve do público, verbos concretos, uma ideia por frase. Ler em voz alta; se soar locutor de comercial antigo, reescrever.
- Gancho específico > genérico: "Seu calcanhar dói no 1º passo da manhã?" e não "Você sofre com dores?".
- Toda promessa paga no vídeo; todo número verificável.

# Gosto da cliente (aprendido nas revisões do reel @anajcilios)

Aplicar por padrão em qualquer conteúdo, sem esperar ela pedir de novo.

**Fluidez acima de tudo**
- Nada de começo tremido: sem rajada de cortes curtos, sem "impacto de zoom" a cada corte. Viral não é caótico.
- Timelapse curto (~6s), um plano só, velocidade constante, aproximação lenta.
- Transições por dissolve (`xfade` fade ~0,5s; `fadewhite` ~0,4s no reveal). Nada de corte seco nem flash branco bruto.
- Fim com fade de vídeo e música juntos.

**Zoom / close**
- Close nunca é corte seco para um recorte. É uma aproximação contínua e suave (easing smoothstep), começando no plano inteiro e chegando no detalhe (olhos, cílios, produto).
- Fazer com `zoompan` sobre a imagem escalada 2x (movimento sub-pixel, sem tremido) + lanczos + unsharp leve.
- Não perder qualidade: com fonte de baixa resolução (ex.: 464x832) o zoom máximo é ~1,45x. Exportar com CRF ~19.
- Se ela disser "tira o zoom", é o zoom bruto ou andando sem propósito. A aproximação suave é o que ela quer.

**Menos informação**
- Um único antes e depois. Sem repetir com tela dividida, segundo ângulo como outro antes/depois, etiquetas demais.
- Cortar gestos e mãos que só servem de transição (dedinho, mão cobrindo a câmera). Trocar por mais tempo e close no que importa (o resultado).
- Usar todos os vídeos que ela mandar para ter mais closes do resultado, sem montar outra comparação.
- Câmera lenta nos closes (fontes de 60fps dão slow-mo limpo).

**Cor e efeito**
- Cor natural no resultado. Sem filtro rosado, sem brilho/glow, sem grade puxado.
- Brilhinhos sutis no reveal podem ficar.

**Música**
- Música contínua do começo ao fim, sem recomeçar nem cortar seco.
- Truque que funcionou: o mesmo trecho toca abafado (lowpass) até o reveal, o filtro abre aos poucos e o drop limpo cai exatamente no reveal.
- Sem som acelerado (chipmunk) de ambiente.
- Remover quadros escuros perto das transições.

**Texto**
- Pouco texto, com as palavras que ela der (ex.: "treinando antes", "o resultado"). Serif itálico elegante + sombra.
- No final, o @ da conta dela (ex.: `@anajcilios`) + "agende seu horário". Não usar título genérico tipo "Lash Designer". Perguntar o @ se não souber.

**Processo**
- Conferir frames e onda do áudio antes de entregar, e avisar o que ela deve ouvir.
- Duração: seguir o que ela pedir. Se uma mudança impedir a duração combinada, avisar e propor como chegar nela.
- O script base da última versão está em `ferramentas/reel_antes_depois.py` para reaproveitar.

# Quando ela manda um vídeo de referência
- "Faça igual" = copiar a linguagem da referência à risca. Isso vale MAIS que as preferências acima (dissolve, aproximação etc.).
- Ex. "Compro x Não Compro": enquadramento parado (sem zoom andando, sem card flutuando/balançando), cortes secos, foto do produto parada acima da cabeça, veredito "COMPRO ✅ / NÃO COMPRO ❌" no peito na hora da fala.
- Produtos: pesquisar a foto REAL (WebSearch + lojas Shopify via `/products/<handle>.json` ou `search/suggest.json`; og:image em outras lojas) e recortar o fundo com `rembg` (modelo isnet-general-use). Nunca ícone/emoji no lugar da foto.
- Fala: corte seco no silêncio, 0,15s antes da 1ª palavra e 0,2s depois da última (medir energia; o timestamp do Whisper atrasa). Sem crossfade de áudio entre falas: ele engole o começo do "compraria".
- Sempre transcrever o vídeo final (faster-whisper medium) e conferir que nenhuma palavra foi cortada antes de entregar.
- Script: `ferramentas/compro_nao_compro.py`.

# Capa do reel (SEMPRE, em TODO vídeo novo, sem ela precisar pedir)
- Todo reel novo começa com uma CAPA em 6 quadros (~0,2s): quase não aparece no vídeo, mas vira a capa do reel no Instagram.
- Exportar SEM B-frames (`-bf 0`), 1º quadro keyframe e pts/dts começando em 0: com B-frames o arquivo começa com dts negativo e WhatsApp/celular pulam os primeiros quadros (a capa some). Embutir a capa também como miniatura (attached_pic) e entregar a capa em PNG junto.
- Capa clara e chamativa (nunca escura): título curto de gancho + elemento visual + CTA do reel (ex.: "Comenta IA") + logo. Texto dentro da área central 4:5 (y 240–1680) pra não cortar no grid.
- Logo depois da capa o vídeo já começa com conteúdo na tela: nada de quadro escuro ou fade a partir do preto.
- Ferramentas: `ferramentas/fator/capa/cover.html` + `make_covers.js` (gera a capa) e `add_cover.sh capa.png in.mp4 out.mp4` (põe a capa nos 6 primeiros quadros, sem B-frames, com miniatura embutida, e atrasa o áudio junto).
- Aplicar só nos vídeos novos, sem mexer nos já entregues, a não ser que ela peça.
- Checklist de entrega de todo reel: capa (6 quadros + PNG) → sem início escuro → legenda pronta (longa + curta).

# Legenda do post (SEMPRE)
- Toda entrega de reel/post vem com a legenda pronta pra colar (texto do post do Instagram): gancho na 1ª linha, explicação curta, CTA igual ao do vídeo (mesma palavra do comentário) e 3–6 hashtags.
- Dar também uma versão curta.

# Lições do trailer de terror
- Título não pode estourar a largura: limitar a 1000px e quebrar em duas linhas.
- Footage noturna escura: levantar as sombras (gamma) antes do grade escuro, senão o rosto some.

# Fisio Aquática — série do mascote Aquinho (aprendido)
- Visual viral LIMPO: nada de barra de etapas, selos, pílula de marca ou cartões no topo. No topo só o gancho; informação curta no meio da tela, uma por vez, + legenda palavra por palavra.
- Aquinho tem que ser FOFO e fiel à imagem do mascote: gota gorda, ponta curvada para a esquerda, lado marinho à esquerda com faixa branca, olhos 3D grandes com brilho, sobrancelhas, sorrisão com língua, bochechas, luvas brancas com polegar, tênis azul com sola branca. Modelo em `ferramentas/fisio3d/aquinho_model.js`; cena `aquinho_tail.js` (concatenada em `aquinho.html`).
- Conferir elementos "bugados" (logo atravessando janela/porta, objetos flutuando) nas prévias antes de renderizar.
- Voz do Aquinho: ElevenLabs "Zel" (O4zHchxaTYyyLhoM3tNt), eleven_v4.

# Regra fixa (pedido da cliente, SEMPRE)
- Todo roteiro/vídeo novo ou refeito: pesquisa real do nicho com SUBAGENTES (Agent tool) antes de escrever + invocar as skills do Ootto pela ferramenta Skill. Nunca pular.
- Conteúdo educativo de verdade: explicar bem os benefícios para o público, não só exaltar a Fisio Aquática.
- Natação bebês: não apresentar nem citar visualmente a Dra. Rosana (sem cartão de nome, sem nome no uniforme).

# Layout de título e legenda (aprovado no reel de natação, vale para TODOS os vídeos)
- O título/gancho do topo só fica enquanto é relevante (até a pergunta ser respondida). Depois sai com transição suave (sobe + blur + fade ~0,6s). Nada de segundo título fixo.
- Legenda palavra por palavra no 1/4 inferior (top ~1500px em 1080x1920, dentro da área 4:5).
- O espaço que o título libera vai para a informação/elemento visual de cada momento (pílula numerada no topo ~300px) e a cena desce (lookAt mais alto) para não sobrar chão vazio.

# Auditoria antes de ENVIAR qualquer vídeo (obrigatório)
Antes de mandar o vídeo, montar grade de quadros (início, cada troca de cena, CTA) e checar item a item; corrigir e re-renderizar se algo falhar. Na entrega, listar o resultado.
1. Nada tampado: texto/legenda/pílula não cobre rosto, bebê, produto ou elemento-chave; nada cortado na borda; sem objeto bugado/atravessando.
   - Coerência física/anatômica (3D): osso sempre dentro da pele/músculo, nada atravessando chão, parede, maca ou outro objeto, pé apoiado no chão (sem afundar nem flutuar). Conferir em close nos quadros de contato.
2. Visual explicado: cada fala tem um visual próprio que mostra o que é dito (funciona no mudo).
3. Movimento: nenhum quadro parado; câmera ou personagem sempre se mexendo.
4. Dopamina/ritmo: gancho em movimento no quadro 0, troca de visual a cada ~3-5s, re-gancho/promessa paga no fim, efeitos sonoros nas trocas.
5. Skills do Ootto invocadas pela Skill tool (checklist de 8 pontos do gancho, humanizer, CTA, legenda) + pesquisa com subagentes.
6. Técnico: capa 6 quadros + PNG, sem B-frames, sem início escuro, transcrição whisper completa, regras COFFITO.
