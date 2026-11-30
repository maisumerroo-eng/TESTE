# UX de retenção: referência de bolso (sites de pequeno negócio)
## 1. Cor (ler antes do questionário de paleta; o §5 no QA)
- Tricolor 60-30-10, explicada pela teoria das cores. 60 = cor do material do nicho (papel, creme, azul de planta; pode ter croma). 30 = cor da marca ou do painel (blocos, faixas, cabeçalho). 10 = complementar, só na ação. É guia de proporção, não lei. O Claude estuda o nicho e PROPÕE as 3 cores com o porquê de cada uma; contraste forte de design no hero.
- Paleta do produto/logo: a cor dominante do logo ou do produto (cobertura, embalagem, jaleco) costuma virar o 30; o acento é complementar ou vizinho bem saturado.
- Esquemas: complementar (opostos) dá o maior contraste, bom para botão; risco: vibra se os dois saturados ocupam área grande. Análogo (vizinhos) é calmo e coeso, bom para clínica; risco: sem ponto focal, peça um acento fora do esquema. Triádico é alegre, bom para doceria e infantil; risco: vira carnaval sem um dominante claro.
- Um acento só, reservado para a ação principal (pedir, agendar, WhatsApp). Acento em enfeite perde força.
- Contraste WCAG 2.2 AA: texto 4.5:1; texto grande (18pt, ou 14pt negrito) 3:1; borda de campo, ícone e foco 3:1 (SC 1.4.11). Não arredonde: 4.49:1 reprova. Logo é isento. APCA (rascunho do WCAG 3, não exigível): Lc 75 para texto corrido, Lc 60 para 24px/400 ou 16px/700, como checagem extra.
- Texto sobre objeto, faixa ou foto (título gigante passando sobre o objeto): scrim ou máscara de fade (degradê da cor do fundo, máscara lateral, desfoque suave atrás do texto), contraste medido na pior região amostrada (4.5:1; 3:1 em texto grande), nunca opacidade solta.
- OKLCH para tons: fixe C e H da marca e varie só L (0.97 a 0.25) para a escala 50 a 900. Gradiente em OKLCH pode desviar de matiz: confira no olho.
## 2. Foco e hierarquia
- Hick: decidir demora mais com mais opções e mais complexas. Menu curto, cardápio em categorias, 1 CTA primário por tela, secundário com cara de link.
- Fitts: tempo para acertar depende de distância e tamanho do alvo. No celular, botão grande na zona do polegar (barra fixa embaixo); CTA colado no argumento que convence.
- Von Restorff (isolamento): o item diferente é o lembrado. Só o CTA tem a cor de acento; selo "mais pedido" em 1 item por lista, não em todos.
- Leitura em F (NN/g, confirmada em desktop e celular): a pessoa lê o topo e desce pela esquerda. Comece título, subtítulo e bullet com a palavra que carrega informação. Hero de pouco texto: monte em Z (logo, nav, promessa, CTA no fim da diagonal).
- Foco único por dobra: cada seção tem 1 objetivo e 1 ação. O ponto focal é o elemento de maior contraste (tamanho, cor, espaço vazio em volta). Teste do borrão: desfoque o print; o que ainda aparece é o foco.
## 3. Retenção e "dopamina" ética
- Recompensa variável (Hook Model, Nir Eyal): novidade real que muda, como sabor da semana, fornada do dia, dica rotativa. Nunca roleta ou "raspadinha" para liberar desconto.
- Zeigarnik (tarefa inacabada é mais lembrada): pedido e carrinho salvos no navegador, "falta 1 passo para agendar". Lembrete por e-mail ou WhatsApp só com consentimento.
- Progresso visível (goal-gradient: motivação cresce perto da meta): barra de etapas no pedido; "faltam R$ X para frete grátis" só se a regra existe de verdade.
- Microinteração de feedback imediato: todo clique responde na hora (botão muda de estado, item entra no carrinho com animação curta, check ao salvar, erro explicado no campo).
- Revelação progressiva (NN/g): mostre o essencial, detalhes em "ver mais" ou acordeão; o caminho para o segundo nível precisa ser óbvio.
- Escassez só real: "encomendas de Páscoa até 28/03" com data verdadeira; estoque exibido só se vem do sistema. Prova social só real: avaliação com nome e origem (Google), foto de cliente autorizada; sem dado = PENDENTE.
- NÃO usar (deceptive.design, OCDE): urgência falsa (contador que reinicia), escassez falsa ("só 2!" inventado), confirmshaming ("Não, prefiro pagar caro"), custo oculto (taxa só no fim), item enfiado no carrinho, cancelar difícil, prova social falsa, caixa de consentimento pré-marcada.
- Lei: CDC art. 37 proíbe publicidade enganosa ou abusiva; enganosa é a que induz o consumidor a erro, inclusive por omissão de dado essencial (§1 e §3). Contador falso e "últimas unidades" inventado caem aqui. Recusar consentimento tem que ser tão fácil quanto aceitar (ANPD Nota Técnica 27/2024, verificar).
## 4. Ultracustomização na era da IA
- Contexto sem dado pessoal: hora local (manhã mostra café, tarde mostra doce), dia da semana, clima pela cidade aproximada, origem do clique (utm do post do Instagram abre a promo daquele post), dispositivo (celular: WhatsApp fixo; desktop: formulário).
- Conteúdo adaptado por IA: gere variantes de título e foto por segmento na construção, com revisão humana antes de publicar. IA nunca gera depoimento, preço ou dado do negócio.
- Interfaces que respondem: produto 3D girável, parallax leve seguindo o cursor, giroscópio no celular (no iOS exige pedir permissão ao DeviceOrientationEvent). Sempre com versão estática de reserva.
- Assistente de pedido: quiz ou chat que monta o pedido (sabor, tamanho, data) e abre o WhatsApp com a mensagem pronta; deixe claro que é automático.
- Movimento reduzido: bloco único em `qualidade.md` (3 níveis, giroscópio e rotação desligados, opt-in `no-preference`, mudança ao vivo).
- LGPD: dado pessoal é informação de pessoa identificada ou identificável (art. 5º, I); anonimizado de verdade não é dado pessoal (art. 12). Personalize com sinais não identificáveis processados no próprio navegador, sem enviar; cookie de rastreio pede consentimento.
## 5. Checklist (todo site)
1. Paleta 60-30-10 em tokens; complementar só na ação.
2. Todo texto passa AA (4.5:1 e 3:1) e foco visível com 3:1.
3. Uma ação principal por dobra; ponto focal passa no teste do borrão.
4. Menu e opções curtos; CTA grande na zona do polegar.
5. Títulos e bullets começam pela palavra-chave (leitura em F).
6. Feedback imediato em todo clique; etapas visíveis em fluxo com 2 ou mais passos.
7. Toda urgência, estoque e depoimento tem fonte real; nenhum padrão da lista NÃO usar.
8. Movimento reduzido (`qualidade.md`) e personalização sem coletar dado pessoal.
Fontes:
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | https://github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md
- https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch | https://lawsofux.com/
- https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ | https://deceptive.design/
- https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
