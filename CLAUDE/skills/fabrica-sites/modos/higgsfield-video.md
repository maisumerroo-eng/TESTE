# Modo Higgsfield vídeo (produto em alta resolução + hero revelado no scroll)

Só quando o usuário pedir vídeo, scrub ou hero cinematográfico. O padrão da skill é `modos/higgsfield.md` (boards, hero idêntico, ação na hero). Aqui valem as leis de prompt de vídeo e o `pipeline-scrub.md`.

O efeito: o visitante rola e um objeto lindo (caneca, tênis, perfume, prato, máquina) aparece, gira, se monta ou é revelado da escuridão, em alta resolução, enquanto o texto da página lê por cima. A rolagem para cima volta o filme.

Precisa do conector Higgsfield autorizado. Sem ele: peça para conectar (claude.ai › Conectores, ou no Claude Code: + › Conectores › Adicionar personalizado › `https://mcp.higgsfield.ai/mcp`) e verifique com `balance`. Não siga sem conferir os créditos.

## Duas rotas (pergunta clicável no briefing)
| Rota | Entrega | Quando |
|---|---|---|
| **H1 HTML puro** (Recomendado) | `index.html` + `assets/`, motor de scrub vanilla de `referencias/pipeline-scrub.md`, publica na Vercel ou HostGator | o usuário quer o código, hospedagem própria, ou o site junta com o modo Híbrido |
| **H2 Construtor do Higgsfield** | React/TanStack num subdomínio do Higgsfield, motor de scrub pronto (template `scroll-scrub`) | landing rápida de um produto, sem precisar do código; carregar `get_preset_instructions` `/website-builder-flow` e seguir aquele fluxo para a parte técnica |

Nas duas rotas, briefing, pesquisa, copy e qualidade são desta skill.

## Níveis (diga o custo de cada um)
- **N1 revelação única** (o mais simples deste modo): 1 imagem do produto + 1 vídeo de 6 a 8 s. Mais barato, acerta de primeira com mais frequência.
- **N1+ tomada longa**: 1 vídeo contínuo de cerca de 15 s guiado por um storyboard de 6 quadros. Para 4 a 6 capítulos de texto sobre o mesmo objeto.
- **N2 jornada encadeada**: 4 a 7 trechos, cada um começando no último quadro real do anterior (`referencias/leis-de-prompt.md` › receita de encadeamento). Só quando o roteiro atravessa mundos diferentes. Minutos extras por trecho; diga antes.
- **N3 coreografado**: o vídeo é desenhado para a página (pausas onde os títulos pousam). Loop do Diretor Criativo completo e `docs/pacote-de-design.md`.

**Fluxo**: igual ao da skill (`referencias/hero-primeiro.md`): questionário, boards do hero, GATE, depois o vídeo no lugar da base estática, ação na hero, pergunta se segue, seção por seção.

## Passo a passo (N1, o caso da caneca)
1. **Leis antes de tudo** (aqui sim, vídeo): leia `referencias/leis-de-prompt.md`. Prompts para o gerador em inglês; conversa em português.
2. **Imagem do produto em alta resolução**:
   - Produto real com foto do cliente: a foto vira referência (ou quadro inicial se a resolução e a composição servirem). A fidelidade ao produto real vem antes da estética.
   - Sem foto: carregue `get_preset_instructions` `/product-photoshoot` (fluxo oficial de packshot e banner de produto) para o still.
   - Composição: 16:9, produto centralizado e inteiro com margem generosa acima e abaixo, fundo escuro, liso e contínuo de borda a borda (nunca "empty darkness", que vira painel preto), luz recortando a forma, "no text, no logos, no lettering anywhere".
   - Orce com `estimate_image_cost`, diga o preço, gere. Precisa de mais definição: `upscale_image`.
   - Inspecione numa folha de contato: logo de terceiros, anatomia, **cor e detalhes da marca certos**. Mostre ao usuário.
3. **GATE do quadro**: usuário aprova a imagem antes de qualquer crédito de vídeo.
4. **Escolha do modelo de vídeo**: `models_explore` (type video) e orce a MESMA tomada nos 2 ou 3 de cima com `estimate_video_cost`. Mostre preços reais e o saldo; recomende um; o usuário escolhe.
5. **O vídeo**, obedecendo o contrato de filmagem abaixo:
   - Produto real ou quadro aprovado: passe como **imagem inicial** (papel de start frame do modelo). O filme abre exatamente no produto aprovado.
   - Storyboard de 6 quadros (N1+): passe como **referência de estilo** (papel genérico), nunca como start frame, senão a página abre no storyboard parado.
   - 1080p, sem áudio, a maior qualidade do modelo. 4K só multiplica custo: a web re-encoda.
   - No mesmo momento, gere a capa de compartilhamento (og-image) e siga montando a página enquanto renderiza. Um poll por job, quando o resultado for o próximo insumo.
6. **GATE do vídeo** (todo trecho): salve numa pasta de revisão fora da publicação, peça ao usuário assistir, dê sua crítica honesta e o preço de um re-roll. Rejeitou: ajuste e re-role. Três falhas no mesmo conceito: troque o conceito, não o prompt.
7. **Encode** (`referencias/receitas-ffmpeg.md`): H.264 yuv420p, keyframe curto (GOP 8 desktop, 4 celular), sem áudio, `faststart`; desktop CRF cerca de 20, celular até 720p CRF cerca de 23; pôster = primeiro quadro do arquivo encodado. Orçamento: até 32 MB somando vídeos de desktop, 16 MB no celular.
8. **Montagem H1**: siga `referencias/pipeline-scrub.md` (vídeo como Blob, tempo interpolado num rAF que descansa, seeks travados, DOM só na mudança, legendas ritmadas por distância de scroll, sistema de legibilidade, os 5 portões do hero estático, página completa mesmo sem vídeo).
   - Celular: pelos 5 portões, o celular recebe o **still em alta resolução** com uma revelação leve só em CSS (escala e opacidade ligadas ao scroll, `transform` apenas). Fica lindo e não trava.
   - Imagens de apoio: 2 a 4, no MESMO mundo do hero (mesma paleta, luz e tratamento escritos em cada prompt). Elementos paralelos (3 passos = 3 imagens) recebem tratamento igual.
9. **Montagem H2**: `create_website` com `type: website`, `template: scroll-scrub` e subdomínio com o nome do negócio; preencha `app/src/scroll-scrub-scenes.ts`; nunca reescreva o motor; capa e metadados (`og_title`, `og_image_url`) antes do `deploy_website`.

## Contrato de filmagem (o que faz o scrub parecer caro)
- Uma tomada contínua, sem cortes: corte vira salto no meio do scroll.
- Um assunto só, centralizado, com espaço negativo limpo onde o texto vai sentar. As bordas são descartáveis (o vídeo cobre a tela e corta).
- Fundo que o texto aguenta: escuro, liso, pouco detalhe. Fundo claro e cheio atrás de texto é o erro mais comum.
- Movimento lento e constante; suavização só no começo e no fim. O scroll dá o ritmo.
- Exposição e balanço de branco travados, sem cintilação, pouco borrão de movimento: cada quadro vira foto parada quando o visitante pausa.
- Começo e fim diferentes e resolvidos: o primeiro quadro estabelece, o último é o "beauty shot" onde a página descansa.
- O movimento concorda com o scroll: rolar para baixo lê como descer, abrir, chegar, montar.
- O produto vivo, a cena viva (vapor, reflexo andando, poeira na luz), mas o caminho travado.
- Nada de texto, logo ou marca d'água no vídeo: todo texto é HTML por cima.
- Funciona lindo: produto girando devagar no escuro, vista explodida se montando, macro percorrendo a superfície, objeto emergindo da escuridão, vapor subindo da caneca até o close final. Evite: cortes, pan rápido, câmera na mão, fundo claro e cheio, troca de um objeto por outro.

## Ideias de hero por negócio
Ver a seção "Ideias de hero" de cada `negocios/<tipo>.md`.

## Sem crédito no Higgsfield (testado na Doce Vício)
Foto: Runway (conector, Nano Banana Pro com logo de referência; saldo em `referencias/custos.md`). Vídeo: Wan 2.2 grátis no Hugging Face (ver `extensoes.md`). Objeto pequeno por cima de foto: recorte com alfa (`scripts/recorta_fundo.py`, `scripts/quadros_alfa.py`, ambos `--segmentar`), WebM VP9 alfa para Chrome/Edge/Firefox e WebP para Safari e celular.

## Problemas
`referencias/solucao-de-problemas.md` primeiro: sintoma, causa e conserto de construções reais.
