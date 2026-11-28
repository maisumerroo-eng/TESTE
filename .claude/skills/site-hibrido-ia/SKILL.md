---
name: site-hibrido-ia
description: Fase visual dos sites (CSS e imagens) feita por outras IAs, Lovable com rodízio de workspaces e Figma de reserva, com o Claude montando HTML e JS vanilla a partir de um site de referência. Use quando pedirem "prompt pro Lovable", "gerar imagens da marca", site ou loja "estilo X" em HTML + JS puro, ou quando a operacao-site chegar na fase visual.
---

# Site híbrido com IA (Lovable gera visual, Claude gera estrutura)

Divisão de trabalho:

| Quem | Faz |
|---|---|
| **Lovable** (e outras IAs de imagem) | `style.css` (tokens, componentes), todas as imagens (hero, tiles, produto, editorial, insta, embalagem) |
| **Claude** | estrutura HTML fiel ao site de referência, JS vanilla (UI pronta + esqueletos `// TODO:` para o usuário codar), catálogo em `products.js`, testes, commit |

Stack de entrega: **HTML + CSS + JS puro (ES modules)**, sem framework e sem build. O usuário quer continuar codando sozinho.

## Se o Claude for gerar visual ou texto

Quando o próprio Claude precisar criar CSS, layout ou texto (porque o Lovable falhou, ficou sem crédito ou para retoques), carregue antes e siga:
- `anthropic-skills:site-sem-cara-de-ia`: sem emoji, sem clichê, sem dado inventado, sem travessão no texto visível, paleta curta, ritmo variado.
- `regras-sites`: stack, design, conteúdo e entrega. (`site-de-10k` só se o pedido for site cinematográfico com vídeo hero: ela pesa cerca de 10 mil tokens.)

## Passo a passo

### 1. Referência
- Busque o site de referência com o agente `web-fetch` e peça **só a estrutura**: barra de anúncio, header, mega-menu, hero, seções em ordem, anatomia do card, filtros, ordenação, paginação e rodapé.
- Domínios reais costumam diferir do nome da marca. Exemplo: John John é `johnjohndenim.com.br`, e `johnjohn.com.br` não resolve. Se falhar, peça o link ao usuário.
- O fetch volta truncado. Use o que vier e não invente o resto.

### 2. Lovable: projeto e prompt
- `list_workspaces`, depois tente criar com `create_project` no workspace Pro que for dono primeiro.
- Anexe logo e moodboard: `get_file_upload_url`, depois `curl -X PUT` com os headers retornados (`Content-Type`, `x-goog-content-length-range`, `x-goog-meta-user_id`), depois passe o `file_id` em `files`.
- O prompt (modelo em `templates/prompt-lovable.md`) exige:
  - site estático em `public/`, porque a stack do Lovable é React/TanStack e não dá para trocar;
  - `public/assets/css/style.css` com variáveis no `:root`;
  - imagens em `public/assets/img/` com **nomes exatos e previsíveis** (`produto-<slug>-1.jpg` para a frente, `-2.jpg` para o hover, `hero-N-*.jpg`, `tile-*.jpg`, `insta-N.jpg`);
  - direção de arte única descrita em todo prompt de imagem (luz, paleta, fundo, sem texto, sem logos reais);
  - identidade "estilo marca X" descrita **sem usar o nome nem o logo da marca X**.
- Acompanhe com `get_message` (wait 55s). Cada poll devolve o prompt inteiro e é caro: prefira `get_project` e veja `agentFinished` e `attentionReason`.

### 3. Rodízio de créditos entre workspaces (autorizado pelo usuário)
Quando aparecer `out_of_credits` (no erro ou em `get_project.project.attentionReason`):
1. **NÃO faça remix de projeto cujo agente parou no meio** (out_of_credits): o remix **retoma o prompt original inteiro** antes do seu pedido e queima o crédito do workspace novo. Prefira `create_project` novo no próximo workspace com **só** a tarefa que falta (anexe o CSS e as referências). Remix só serve para projeto com `agentFinished: true` e sem tarefa pendente.
2. `send_message` no remix pedindo **só o que falta**, com a lista de arquivos por prioridade e "não mexa em código".
3. Repita até acabar a lista ou os workspaces. Anote qual workspace gastou o quê e avise o usuário no final.

Workspaces deste usuário, por ordem de uso:
- Workspace menor: Pro, dono
- GAGAGA's Lovable: Pro, membro
- Gabriel's Lovable: Free, dono
- Maisumerro's Lovable: Free, membro

Mesmo assim, chame `list_workspaces` de novo a cada vez, porque essa lista muda.

### 4. Puxar os assets para o repo
- O preview (`id-preview--*.lovable.app`) é **privado** e responde 401 ao curl.
- Faça `deploy_project` com o slug `<marca>-assets`, depois baixe com `curl https://<slug>.lovable.app/assets/img/<arquivo>`. Os arquivos de `public/` são servidos na raiz.
- `read_file` serve para texto: puxe o CSS por ele. Não use em binário.
- Comprima com PIL: JPEG q78 progressivo, máximo de 2000px para hero/editorial e 1200px para o resto. Exemplo real: 7,4 MB caíram para 2,6 MB.
- Inspecione tudo numa folha de contato (`montage *.jpg -thumbnail 260x260 -tile 5x`):
  - logos de marcas reais;
  - anatomia;
  - se a **cor da peça bate com o catálogo** (ajuste `products.js` à foto, não o contrário).

### 5. Estrutura que o Claude escreve
```
<projeto>/
  index.html  categoria.html  produto.html
  assets/css/style.css        (do Lovable + ajustes)
  assets/js/layout.js         header, mega-menu, footer e drawers injetados via [data-include]
  assets/js/main.js           anúncio, header sólido no scroll, mega-menu (hover + teclado),
                              drawers (Esc, overlay, foco), hero slider, carrosséis,
                              grid 2/3/4 e PDP (cor/tamanho)
  assets/js/products.js       catálogo; imagens derivadas do slug
  assets/js/render.js         card, PDP, formatação BRL, parcelas,
                              fallback de imagem (data-alt e placeholder.svg)
  assets/js/cart.js | wishlist.js | search.js | filters.js
                              ESQUELETOS com // TODO: e lista de ganchos data-* no topo
  assets/img/placeholder.svg
  README.md  PROMPT-*.md
```
- O HTML já sai com os ganchos `data-*`: `data-add-to-cart`, `data-size`, `data-filter`, `data-sort`, `data-cart-count`, `data-drawer` e o resto. Comente cada seção.
- Fallback de imagem: escute `error` em captura **e** varra `img.complete && naturalWidth===0` no load, senão as imagens que falharam antes do módulo rodar ficam quebradas.
- Header desktop com 8 itens: use logo à esquerda, menu no centro e ícones à direita (`auto 1fr auto`). Com logo centralizado o menu encosta nele em 1440px.

### 6. Autoteste antes de entregar
- `node <pasta da skill operacao-site>/scripts/qa.mjs <url> <paginas>`: overflow, erro JS, imagem quebrada, alt, emoji, travessão e clichê em 1440 e 390, só as falhas em `docs/qa.md`.
- À mão, só o que o script não vê: hover do mega-menu e contagem de cards.
- Dado que falta: `<!-- PENDENTE -->` e avisar o usuário.

### 7. Entrega
- Commit na branch de desenvolvimento e push.
- Resposta curta em português, no estilo caveman. Informe:
  - o que o Lovable gerou e o que faltou;
  - quais workspaces gastaram crédito;
  - os links do editor e do deploy;
  - as pendências;
  - a ordem sugerida para o usuário codar os TODO (sacola, depois favoritos, filtros e busca).

## Aprendizados
Em `aprendizados.md` (Lovable, prompts de imagem que funcionaram, header, hover, checkout WhatsApp, admin). Leia só o item da fase em que estiver. Ao terminar um projeto, acrescente 1 a 3 linhas lá, não aqui.
