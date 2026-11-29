# Modo Higgsfield (padrão): boards por IA, hero idêntico ao board, ação na hero

O visual nasce de boards gerados no Higgsfield (Runway se o Higgsfield cair). O site é a imagem aprovada, montada em HTML, com uma ação na hero. Sem vídeo e sem scrub: isso é o modo `modos/higgsfield-video.md`, só se o usuário pedir.

Precisa do conector Higgsfield autorizado: claude.ai › Conectores, ou `https://mcp.higgsfield.ai/mcp`. Confira o saldo com `balance` antes de gastar e diga o custo.

## Passo a passo
1. **Questionário e conceito**: `templates/questionario-hero.md`, depois 2 ou 3 conceitos (`referencias/hero-primeiro.md` Etapa 1).
2. **Board**: `nano_banana_pro` (2 créditos, 2K, 16:9), 2 ou 3 do hero. Receita do prompt, re-roll e continuidade em `modos/image-to-html.md` › Boards por parte. Sem plano, `gpt_image_2_6` não serve; sem Higgsfield, Runway Nano Banana Pro. `models_explore` só se esses falharem.
3. **Produto real**: se o cliente tem foto, ela entra como referência e a fidelidade ao produto vem antes da estética. Sem foto, `get_preset_instructions` `/product-photoshoot` para o still. Inspecione numa folha de contato: logo de terceiros, anatomia, cor da marca. Mais definição: `upscale_image`.
4. **GATE do board**, depois montagem idêntica e ação na hero (`referencias/hero-primeiro.md`), conferência pelo teste da ficha.
5. **Seções**: um board por rodada, com o board do hero como referência.

## Mídia de apoio (opcional, só com aval e custo dito)
- Imagens de apoio no MESMO mundo do hero (paleta, luz e tratamento no prompt). Elementos paralelos (3 passos = 3 imagens) com tratamento igual.
- Objeto pequeno por cima de foto: recorte com alfa (`scripts/recorta_fundo.py`, `scripts/quadros_alfa.py`, ambos `--segmentar`), WebM VP9 alfa para Chrome/Edge/Firefox e WebP para Safari e celular.
- Sem crédito no Higgsfield (testado na Doce Vício): Runway (conector, Nano Banana Pro com logo de referência; saldo e custo em `referencias/custos.md`, conferir com `whoami` antes).

## Ideias de hero por negócio
Seção "Ideias de hero" de cada `negocios/<tipo>.md`.

## Problemas
`referencias/solucao-de-problemas.md` primeiro: sintoma, causa e conserto de construções reais.
