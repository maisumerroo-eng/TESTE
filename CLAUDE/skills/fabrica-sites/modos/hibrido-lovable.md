# Modo Híbrido (Lovable/Figma geram o visual, Claude gera a estrutura)

**Só se o usuário pedir** loja com catálogo e deixar o visual para o Lovable. Em site por partes com board (o padrão), o CSS vem do board e este modo não entra; a estrutura de catálogo da seção 5 pode ser reaproveitada. O fluxo por partes continua valendo: hero primeiro, ficha da parte, aprovação (`referencias/hero-primeiro.md`).

Por quê: CSS bonito e imagens são onde o Claude é mais fraco; estrutura fiel e JS são onde é forte. Entrega: **HTML + CSS + JS puro (ES modules), sem build**, para o usuário continuar codando.

| Quem | Faz |
|---|---|
| Lovable (Figma de reserva, Higgsfield se o modo estiver ligado) | `style.css` com tokens, todas as imagens |
| Claude | HTML fiel à referência, JS (UI pronta + esqueletos `// TODO:`), `products.js`, QA, deploy |

## 1. Referência
- Agente `ref-estrutura` (ou `web-fetch` pedindo só estrutura): anúncio, header, mega-menu, hero, seções em ordem, card, filtros, ordenação, paginação, rodapé → `docs/ref.md`.
- Domínio real costuma diferir do nome da marca (John John = `johnjohndenim.com.br`). Falhou: peça o link.
- Fetch volta truncado: use o que veio, escreva "não visto" no resto.

## 2. Lovable: projeto e prompt
- `list_workspaces` (a lista muda). Ordem de uso: Pro onde é dono, Pro onde é membro, Free dono, Free membro.
- `create_project` no primeiro com crédito. Anexos (logo, moodboard, fotos reais): `get_file_upload_url` → `curl -X PUT` com os headers retornados (`Content-Type`, `x-goog-content-length-range`, `x-goog-meta-user_id`) → `file_id` em `files`.
- O prompt (exemplo real em `templates/prompt-lovable-exemplo-bravo.md`) exige:
  - site estático em `public/` (a stack do Lovable é React/TanStack e não troca);
  - `public/assets/css/style.css` com variáveis no `:root`;
  - imagens em `public/assets/img/` com nomes exatos (`produto-<slug>-1.jpg` frente, `-2` hover, `hero-N-*.jpg`, `tile-*.jpg`, `insta-N.jpg`);
  - direção de arte única repetida em todo prompt de imagem (luz, paleta, fundo, sem texto, sem logos);
  - "estilo marca X" descrito **sem o nome nem o logo de X**.
- Acompanhe só por `get_project` (`agentFinished`, `attentionReason`). `get_message` devolve o prompt inteiro a cada poll: caro.
- O conector não cancela: mensagem na fila roda e gasta. Confira se o pedido ainda vale antes de enfileirar.

## 3. Rodízio de créditos (autorizado pelo usuário)
Em `out_of_credits`: não faça remix de projeto parado no meio (retoma o prompt inteiro e queima o crédito novo); `create_project` no próximo workspace com só o que falta, pedindo por prioridade e "não mexa em código". Remix só com `agentFinished: true` e nada pendente. Anote qual workspace gastou o quê. Detalhes em `aprendizados.md`.

## 4. Puxar os assets
- Preview `id-preview--*.lovable.app` é privado (401). Faça `deploy_project` com slug `<marca>-assets` e baixe `https://<slug>.lovable.app/assets/img/<arquivo>`.
- CSS por `read_file` (texto). Binário nunca por `read_file`.
- Baixe para `referencias/lovable/` (fora do git), inspecione em folha de contato (`montage *.jpg -thumbnail 260x260 -tile 5x`): logo de terceiros, anatomia, **cor da peça = catálogo** (ajuste `products.js` à foto). Só então promova para `assets/img/` e rode `scripts/comprimir.py`.

## 5. Estrutura
Duas variantes. **Catálogo pequeno** (até cerca de 12 itens): as páginas abaixo. **Catálogo grande** (cardápio, loja com muitas categorias): vitrine na home (1 foto por categoria, 3 colunas também no celular) + uma página própria (`/cardapio`) com busca e categorias fixas + item em `<dialog>` com endereço próprio (`#p-id`) e pedido pronto no WhatsApp; sem `categoria.html` nem `produto.html`. Detalhes do restaurante: `negocios/restaurante.md`.
```
<projeto>/
  index.html  categoria.html  produto.html  [checkout.html  admin.html]
  assets/css/style.css        tokens do Lovable + ajustes
  assets/js/config.js         WhatsApp e dados do negócio (PENDENTE se faltar)
  assets/js/layout.js         header, mega-menu, footer e drawers via [data-include]
  assets/js/main.js           anúncio, header no scroll, mega-menu (hover + teclado),
                              drawers (Esc, overlay, foco), sliders, carrosséis, PDP
  assets/js/products.js       catálogo; imagens derivadas do slug
  assets/js/render.js         card, PDP, BRL, parcelas, fallback de imagem
  assets/js/cart.js | wishlist.js | search.js | filters.js   esqueletos // TODO:
  assets/img/placeholder.svg
  docs/  (briefing, negocio, ref, copy, qa)   README.md
```
- Ganchos `data-*` prontos: `data-add-to-cart`, `data-size`, `data-filter`, `data-sort`, `data-cart-count`, `data-drawer`. Seções comentadas.
- Fallback de imagem: `error` em captura **e** varredura `img.complete && naturalWidth===0` no load.
- Header com 8 itens: logo à esquerda, menu no centro, ícones à direita (`auto 1fr auto`).
- Catálogo real: cada cor = 1 produto gerado de `MODELOS`. Sem preço: `preco: null` e "Consulte o preço no WhatsApp".
- Checkout sem backend: sacola no localStorage, `checkout.html` monta a mensagem e abre `wa.me`. Nunca peça número de cartão.
- Admin: telas + ganchos, `admin.js` só com TODO; KPI sem dado mostra "—".

## 6. Entrega deste modo
Conte: o que o Lovable gerou e o que faltou, workspaces que gastaram crédito, links do editor e do deploy, pendências, ordem sugerida para codar os TODO (sacola, favoritos, filtros, busca).
