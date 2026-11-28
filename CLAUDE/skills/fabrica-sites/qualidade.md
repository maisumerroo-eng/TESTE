# Qualidade: o site não pode ter cara de IA

Fonte única de proibidos e checklist. Lista de palavras: `cliches.txt` (o `qa.mjs` confere).

## Antes de desenhar
- Negócio: o que vende, para quem, qual a UMA ação (WhatsApp, agendar, comprar, orçamento), cidade/região.
- Referência do usuário: siga com fidelidade (estrutura, ritmo, tipografia, clima). Não "melhore" trocando por layout padrão.
- Identidade do cliente (logo, cores, fotos, Instagram) quando existir. Sem identidade: direção visual numa frase ("editorial, creme e verde-musgo, serifada") e mantenha até o fim.
- Um elemento assinatura por site. Um momento interativo desenhado que o visitante executa no meio da página.

## Proibido no visual
- Emoji em qualquer lugar. Ícone só SVG de biblioteca (Lucide etc.), traço consistente, e só quando ajuda.
- Gradiente roxo/azul/rosa, texto em gradiente, glow, blobs flutuando, glassmorphism por padrão, sombra pesada e tudo muito arredondado.
- **Paletas banidas como padrão** (são assinaturas conhecidas de IA; só se a marca do cliente pedir): grafite + laranja/âmbar; quase preto + neon ciano/verde/azul; bege/creme + latão/argila/bordô; roxo/violeta brilhando em qualquer coisa. Também: repetir a família de paleta do site anterior. Prefira: cor sólida de estúdio, claros cromáticos com um acento inesperado, duotone fotográfico. Um acento, decidido, defendido em uma linha.
- Grade de 3 cards iguais (ícone, título, duas linhas) repetida em várias seções.
- Hero centralizado com título, subtítulo e dois botões lado a lado como única composição; hero em texto à esquerda e imagem à direita.
- Paleta e componente padrão de framework sem personalização (indigo do Tailwind, botão azul padrão).
- Escuro com neon por padrão. Tela pura `#000` ou `#fff`: use um quase-preto ou quase-branco da marca.
- Animação em tudo (fade-up em todo elemento, card pulando no hover). Poucas, com motivo, e `prefers-reduced-motion` respeitado.
- Imagem de banco genérica, placeholder cinza, imagem quebrada.

## Proibido no texto
- Tudo em `cliches.txt`. Botão vago ("Saiba mais", "Clique aqui"): use verbo + objeto ("Pedir orçamento no WhatsApp", "Ver cardápio").
- Travessão no meio de frase. Lista de três adjetivos. Pergunta retórica de abertura. Frase de efeito vazia.
- **Sinais quietos** (releia o corpo procurando): "não é só X, é Y"; falsas faixas "de X a Y" que são só lista; atribuição vaga ("muitos especialistas dizem"); final grandioso genérico ("o futuro é promissor").
- Exceção que importa: recurso de marca **escolhido de propósito** no briefing (um trio desenhado "Colher. Coar. Servir.", um staccato planejado) é ofício, não sinal.
- Lorem ipsum, texto de enchimento, seção só para "completar".
- **Dado inventado**: depoimento, número ("+500 clientes", "98%"), avaliação, selo, preço, endereço, horário. Falta = fora da página ou `PENDENTE` + aviso.

## Fazer
- **Estrutura**: seções escolhidas pelo que converte este negócio (`negocios/<tipo>.md`), não por receita. Ritmo variado: larga e estreita, texto à esquerda e à direita, lista e editorial. Pelo menos 3 âncoras de composição. Escala fixa de espaço (4/8/16/24/48/96).
- **Tipografia**: no máximo 2 famílias (mais uma mono para rótulos, se fizer sentido). Nunca Inter/Roboto/Arial como display. Hierarquia por tamanho, peso e espaço, não por cor e sombra.
- **Cor**: base neutra, uma cor de apoio, um acento raro. Contraste AA. Tokens no `:root`; nenhuma cor solta no meio do CSS.
- **Texto**: específico do negócio (serviço real, bairro, diferencial verificável), na voz da marca e nas palavras dos compradores (`docs/negocio.md`). Frases curtas. Uma luxuosa e uma streetwear são ambas simples, mas não soam iguais.
- **Imagem**: fotos reais do cliente sempre que houver; geradas no mesmo mundo (paleta, luz, tratamento) entre si; `object-position` por imagem para o celular não cortar o rosto; `width`/`height` ou `aspect-ratio`; `loading="lazy"` abaixo da dobra.
- **CTA com identidade**: nada de `.btn-primary` carimbado na página toda. Cada CTA desenhado no componente dono dele, com interação própria (link cuja seta percorre uma linha, rótulo que se abre revelando o destino, carimbo que "imprime" no clique, cupom que "rasga" no hover, alvo de visor que fecha em volta do rótulo). Teste: cubra o rótulo, dá para saber de qual site é o botão?
- **Microinteração** discreta que mostra o que é clicável (hover, foco, transição curta).

## Técnica
- HTML semântico, títulos em ordem, `alt` em toda imagem, foco visível, área de toque de 44 px, Esc fecha drawer e modal.
- Desempenho: imagens comprimidas (`scripts/comprimir.py`), no máximo 2 famílias de fonte com `display=swap`, nada de biblioteca sem motivo.
- `<title>`, description e Open Graph (com imagem) com o texto real do cliente.
- Formulário: diga onde a mensagem termina (WhatsApp, mailto, Formspree, só tela de sucesso) e faça o sucesso combinar com a verdade.
- LGPD: formulário que coleta dado pessoal leva aviso curto de uso e link de privacidade (`PENDENTE` se o cliente não tiver).

## Checklist de entrega
- [ ] `qa.mjs` sem falhas (emoji, travessão, clichê, overflow, erro JS, imagem quebrada, alt) em 390 e 1440.
- [ ] Corpo relido atrás dos sinais quietos.
- [ ] Nenhum dado inventado; pendências listadas ao usuário.
- [ ] Cores e fontes seguem a identidade ou a direção da F2; nenhuma paleta banida sem pedido.
- [ ] Seções sem o mesmo layout de cards repetido; ritmo variado.
- [ ] Links reais (WhatsApp, Instagram, mapa) funcionando.
- [ ] Referência respeitada quando havia.
- [ ] Regra legal do setor cumprida (`negocios/<tipo>.md`).
- [ ] Conferido no celular de verdade.
