# Doce Vício · Cardápio de Natal
Status: em andamento · Atualizado: 2026-11-28 (caneca no ar)
Cliente/contexto: confeitaria Doce Vício, em Goiânia (8h às 20h), por Juniane Cordeiro (Instagram @docevicio___). Encomendas de Natal pelo WhatsApp, retirada na loja (Quadra 56, lote 21, Centro), até 23/12, sinal de 50%.
Stack e hospedagem: HTML único + JS puro em `projetos/docevicio-natal/site`; o original está em cordeiro-i.github.io/docevicio-natal (cópia em `original/`).
Decisões:
- Manter a identidade (creme listrado, verde-pinheiro, vermelho; Fraunces + Pinyon Script + Hanken Grotesk) e melhorar.
- Hero (board B do Higgsfield, 2026-11-28): título "Toda ceia termina em doce.", selo de lacre "Montar meu pedido" (único vermelho), painel verde com "doce" dourado em camada; paleta 60-30-10 (creme/pinheiro/vermelho) + cacau e caramelo da caneca.
- Hero: caneca Doce Vício grande na metade direita em "foto 3D" (WebGL com profundidade, interativa ao mouse/giroscópio, vapor sutil); fotos de Natal saíram do hero (2026-11-28, pedido do usuário).
- Linha de confiança sob os CTAs (sinal de 50% e retirada até 23/12): objeção nº 1 da pesquisa.
Caminho do hero (o que funcionou, nesta ordem):
1. Fotos de Natal no hero -> trocadas pela caneca grande (pedido: produto como elemento principal).
2. Vídeo (Wan 2.2 grátis) -> trocado por "foto 3D" WebGL (foto Runway + profundidade local): mais leve, interativo, sem crédito.
3. Board do Higgsfield (nano_banana_pro, 3 conceitos) -> pôster B virou HTML: listras creme, painel verde com filete dourado, "doce" e "vício" gigantes em script atrás da caneca (o logo lido em camadas), título serif pesado, selo de lacre vermelho.
4. Celular: lado a lado como pôster (título à esquerda, caneca à direita sobre faixa verde); empilhar caneca em cima de texto foi rejeitado ("desceu").
5. Scroll: fotos abrem em recorte, preço sobe como etiqueta (CSS view()).
6. Produtos: as 6 seções viraram cardápio estilo app (busca, categorias fixas, linha com foto à direita, página de cada doce em <dialog> com #p-id, opções, quantidade, pedido com total no WhatsApp). Depois (pedido do usuário): home com vitrine de 6 categorias em 3 colunas (celular também) e cardápio completo em `/cardapio`; home no celular 5,0 mil px.
Pendências: confirmar porções e conservação (TEMPORÁRIAS no site); DDD 61 x Goiânia; onde publicar. Caneca 3D pronta (foto Runway + profundidade local). Sem CNPJ (decisão do usuário).
Links: `docs/briefing.md`, `docs/negocio.md`, `docs/caneca.md`.
