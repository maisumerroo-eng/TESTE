# Restaurante (restaurante, delivery, cafeteria, hamburgueria)
## Objetivo de conversão
Pedido direto (link de cardápio digital, WhatsApp ou app próprio) ou reserva. Escolher UMA por site: delivery pede "Peça agora"; casa de experiência pede "Reservar mesa".
## Seções que convertem
1. Hero com o prato assinatura em foto real + "Aberto agora / fecha às 23h" + botão de pedido: fome decide rápido. Mensagem: O prato que você quer, aberto agora. Dado a pedir: prato assinatura, horário, canal de pedido.
2. Cardápio em HTML (não PDF) com preço e filtros: PDF no celular não lê e não ranqueia no Google. Mais de ~15 itens: vitrine na home + `/cardapio` com item em `<dialog>` (regra em `README.md`, "Catálogo grande"; caso Doce Vício). Mensagem: Escolha com os olhos. Dado a pedir: itens, preços, categorias e uma foto de cada.
3. Como pedir: canais (WhatsApp, iFood, retirada) e área/taxa de entrega: evita "vocês entregam no meu bairro?". Mensagem: Chega até você. Dado a pedir: canais, área e taxa de entrega, pedido mínimo.
4. Horário, endereço com mapa e estacionamento: é o que mais se busca no Google sobre restaurante. Mensagem: Fácil de achar. Dado a pedir: endereço, horário, estacionamento.
5. Avaliações do Google/iFood com nota e trechos: prova social de quem já comeu. Mensagem: Quem comeu, gostou. Dado a pedir: nota e nº de avaliações com data.
6. História curta (quem cozinha, origem da receita): diferencia de rede e de dark kitchen. Mensagem: Feito por gente, com história. Dado a pedir: quem cozinha, origem da receita.
7. Fotos do ambiente (para salão) ou da embalagem chegando (para delivery). Mensagem: Ambiente ou embalagem reais. Dado a pedir: fotos do salão ou da embalagem.
8. Rodapé com CNPJ, telefone, redes, link de reserva. Mensagem: Fale ou reserve. Dado a pedir: CNPJ, telefone, redes, link de reserva.
## Linguagem real dos clientes
- Dores: "chegou frio", "demorou 1h e meia", "veio faltando a batata", "lanche amassado", "no iFood é mais caro".
- Desejos: "tem opção sem lactose?", "dá pra levar criança?", "tem mesa pra 10 no sábado?", "qual o mais pedido?".
- Objeções: "a taxa de entrega é quanto?", "é caro pelo tamanho?", "aceita VR/VA?".
- Encomenda de confeitaria: medo de pagar sinal antecipado e não receber ("não indico pagar antecipado pelo pix", Reclame Aqui); pedido trocado na retirada. Responder com regra de sinal e confirmação escrita do pedido.
- Onde pesquisar: avaliações do Google Maps (filtrar 1 a 3 estrelas), comentários e notas no iFood, comentários do Instagram, TripAdvisor para turismo, grupos de bairro no Facebook.
## Prova e confiança
- Nota e número de avaliações do Google/iFood copiados da fonte, com data; nunca arredondar.
- Fotos reais do prato servido (não banco de imagem); vídeo do preparo ou da montagem.
- Selos e prêmios só se o cliente tiver comprovante; menção em imprensa com link.
- Ficha de alergênicos ou ingredientes por prato quando o cliente tiver a informação.
## Regras legais e éticas no Brasil
- Regras comuns a todo tipo (CDC, Decreto 7.962, Lei 10.962, LGPD, cookies): `negocios/_comum-legal.md`. Aqui só o que é do setor.
- Pedido pelo site: CNPJ e endereço, taxa de entrega discriminada, condições da oferta (Decreto 7.962/2013).
- Foto que exagera a porção pode ser publicidade enganosa (CDC, art. 37).
- Taxa de serviço (10%) e couvert no site: verificar (Lei 13.419/2017 trata da distribuição da gorjeta; regras de cobrança e aviso podem ser estaduais/municipais).
- Informação de alergênicos em cardápio de restaurante: verificar (RDC Anvisa sobre alergênicos trata de alimento embalado; checar lei estadual/municipal).
- Arrependimento de 7 dias (CDC art. 49) em comida perecível: verificar.
## Erros comuns
- Cardápio só em PDF ou foto do cardápio impresso.
- Horário desatualizado ou diferente do Google: cliente vai e encontra fechado.
- Botão "Peça já" que abre o Instagram em vez do pedido.
- Fotos escuras de celular ou de banco de imagem genérico.
- Site pesado com vídeo de fundo: quem pede está no 4G, com fome, na rua.
- Não dizer área de entrega nem pedido mínimo.
- Confeitaria por encomenda: não informar porção (serve quantas pessoas), prazo-limite, sinal e horário de retirada; concorrentes do DF muitas vezes omitem (Docemaison sem prazo de Natal visível; Sweet Cake sem site).
## Hero (fluxo por partes)
Objeto-símbolo do nicho: o prato assinatura, a caneca ou xícara com vapor, o hambúrguer.
Ações na hero (sugerir 2 ou 3; o usuário escolhe):
1. caneca 3D com vapor que segue o mouse ou o dedo e reage ao giroscópio no celular (Doce Vício)
2. o hambúrguer empilha as camadas ao clicar em pedir
3. o pedido entra na sacola ao clicar e o botão de WhatsApp acende
Confeitaria por encomenda: mostrar prazo-limite (Natal), sinal, porção e horário de retirada no topo ou logo abaixo (caso Doce Vício).
O board leva o texto real em português e o objeto é recortado do próprio board. Vídeo ou scrub só se o usuário pedir (modo Higgsfield vídeo).
## Pesquisar a cada projeto
1. Avaliações de 1 a 3 estrelas no Google Maps e no iFood do cliente: quais 3 queixas se repetem e como o site responde.
2. Qual a taxa de comissão que o cliente paga no iFood e se ele quer puxar pedido para canal próprio.
3. Os 10 pratos mais vendidos (relatório do iFood ou do PDV), não os que o dono acha bonitos.
4. Raio de entrega, pedido mínimo, horários de pico e formas de pagamento aceitas (VR/VA).
5. Como os 3 concorrentes do bairro mostram cardápio e preço no Google.
## Fontes
