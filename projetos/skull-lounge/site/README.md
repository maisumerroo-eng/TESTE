# Skull Lounge & Nightclub

Site de ingressos e painel administrativo construído com TanStack Start, React, TypeScript e Tailwind CSS.

## Banco de dados

Os dados do evento, pedidos, pagamentos e check-ins ficam no Neon Postgres. O Supabase continua responsável pelo login do painel. A conexão usa `NEON_DATABASE_URL` (ou `DATABASE_URL`/`POSTGRES_URL`) e deve ser uma connection string pooled do Neon com SSL.

Um arquivo SQLite no computador não é uma opção de produção para o Vercel: funções hospedadas não acessam o disco do seu PC, e o disco das funções não é persistente. O Neon permite usar o mesmo banco remoto no desenvolvimento e no site publicado; as chamadas do site reutilizam uma conexão por instância e os dados públicos do evento ficam em cache no navegador por 60 segundos.

1. Configure as variáveis de Supabase já usadas pelo projeto, `SKULL_ADMIN_EMAIL` (e-mail verificado da única conta administrativa) e `NEON_DATABASE_URL` em `.env` (não envie esse arquivo ao Git).
2. Instale as dependências com `npm install`.
3. Crie/atualize as tabelas no Neon: `npm run db:push`.
4. Inicie o site: `npm run dev`.

O schema versionado está em `drizzle/schema.ts`. Para gerar migrations revisáveis use `npm run db:generate` e aplique-as com `npm run db:migrate`; `npm run db:push` é prático no início e para desenvolvimento.

## Painel e pagamentos

- Entre em `/admin` com a conta Supabase cujo e-mail verificado corresponde exatamente a `SKULL_ADMIN_EMAIL`. Nenhuma conta pode reivindicar privilégios; sem essa variável, o acesso administrativo fica bloqueado.
- O painel lista os dados de contato, CPF, ingressos, valor, método e status dos 200 pedidos mais recentes; também mostra totais pagos, check-ins e receita.
- O painel permite manter a data, horário, endereço e link do Google Maps do evento principal, cadastrar próximos eventos, publicar/rascunhar conteúdo e manter a galeria "Estrela da Noite". O mapa em destaque aparece na página inicial e na página de ingressos. Imagens são armazenadas no Neon com limite de 2 MB para caber nos limites de requisição do Vercel.
- A configuração inicial do Neon não copia automaticamente pedidos que porventura já existam no projeto Supabase. Se houver pedidos antigos, exporte-os do banco de origem e valide uma importação antes de trocar o site de produção.
- O QR Code só é exibido ao comprador quando o pedido estiver pago. Na entrada, o painel aceita leitura pela câmera ou código digitado e marca o ingresso como utilizado uma única vez.
- O mesmo CPF pode fazer quantos pedidos quiser. Cada pedido tem o próprio QR Code (UUID aleatório protegido pelo índice único `orders_qr_token_unique`), e o check-in marca cada QR como usado uma única vez.
- Após a confirmação do pagamento, a página gera um ingresso Skull em PDF com a logo, dados do evento e do comprador e o mesmo QR único usado pelo scanner. O PDF pode ser baixado ou compartilhado; pedidos com várias entradas usam um QR único para o grupo, como no check-in atual.
- A imagem do evento é guardada como `bytea` no Neon, com limite de 2 MB; textos e pedidos ficam em tabelas próprias.
- O checkout gera cobrança Pix pela API Z.PAY no servidor e mostra o QR Code e o copia e cola na página do pedido, sem redirecionar o comprador para outro site. As credenciais `ZPAY_CLIENT_ID`, `ZPAY_CLIENT_SECRET` e `PAYMENT_WEBHOOK_SECRET` são somente de servidor e nunca devem usar o prefixo `VITE_`.
- Configure no painel Z.PAY o webhook de produção para `https://SEU-DOMINIO/api/public/webhook/pagamento`. O endpoint valida a assinatura HMAC (`X-ZPAY-Timestamp` e `X-ZPAY-Signature`) e só libera o ingresso em `payment.paid` depois de conferir o ID e o valor da cobrança. O QR Pix não significa pagamento confirmado.

## Painel do produtor

- Endereço curto: `/painel` (redireciona para `/admin`). Também há o link "Área do produtor" no rodapé.
- Login próprio, sem Supabase: e-mail = `SKULL_ADMIN_EMAIL`, senha = `ADMIN_PASSWORD` (variáveis do Vercel). A sessão é um cookie httpOnly assinado que dura 30 dias; 5 senhas erradas seguidas bloqueiam o IP por 15 minutos.
- Definir ou trocar a senha (no terminal, na pasta do projeto; o comando pede o valor sem mostrar na tela), depois publicar de novo:

  ```bash
  vercel.cmd env rm ADMIN_PASSWORD production
  vercel.cmd env add ADMIN_PASSWORD production
  vercel.cmd --prod
  ```

  Trocar a senha derruba todas as sessões abertas.
- Abas: Visão geral (receita, pessoas, vendas por ingresso e por dia), Check-in, Pedidos (busca, cancelar, reenviar ingresso no WhatsApp), Emitir ingresso (para quem pagou pelo WhatsApp: gera pedido pago com QR válido e botão de envio), Ingressos (criar, editar preço, ocultar, ordenar e excluir categorias), Festa (textos, data, local, mapa, capa, vendas abertas e InfiniteTag), Fotos do espaço (várias de uma vez, redimensionadas no navegador), Próximos eventos, Estrela da Noite e Afiliados.

## Conta do comprador

- `/conta`: criar conta ou entrar com e-mail e senha (hash scrypt na tabela `customers`), perfil com nome, WhatsApp, CPF e foto (até 1 MB, só o dono vê em `/api/public/conta/avatar`), troca de senha e "Meus ingressos" (pedidos feitos logado, com link para o QR Code).
- Logado, o checkout já vem preenchido e o pedido fica ligado à conta (`orders.customer_id`).
- Sessão em cookie httpOnly assinado com `SESSION_SECRET` (se não existir, um segredo derivado da URL do banco). Ainda não há recuperação de senha por e-mail.

## Checkout InfinitePay

Fluxo: o pedido é criado no Neon com o preço lido da tabela `ticket_types` (nunca do navegador) → o servidor cria um link em `POST https://api.checkout.infinitepay.io/links` com `order_nsu` = id do pedido → o comprador paga com Pix ou cartão → volta para `/pedido/<id>` com `slug` e `transaction_nsu` e a InfinitePay também chama `/api/public/webhook/infinitepay`. O webhook da InfinitePay não é assinado, por isso o pedido só vira "pago" depois que o servidor confirma em `POST /payment_check` (valor conferido).

Para conectar a sua conta:

1. No app InfinitePay, copie a sua InfiniteTag (o nome de usuário, sem o `$`).
2. Ainda no app, ative o **Checkout integrado** nas configurações de checkout. Sem isso a API responde `external_checkout_not_enabled` e o site mostra "pagamento online em manutenção".
3. No painel do site, aba **Festa**, cole a InfiniteTag no campo "InfiniteTag da InfinitePay" e salve. (Alternativa: variável `INFINITEPAY_HANDLE` no Vercel.)
4. Opcional: `INFINITEPAY_API_KEY` (chave `inchk_...` gerada no app, só servidor) e `SITE_URL=https://skullingresso.vercel.app` no Vercel, para fixar a URL usada no retorno e no webhook.
5. Teste com um ingresso de R$ 1,00 (mínimo da InfinitePay) antes de divulgar.

Pedidos antigos com Pix da Z.PAY continuam exibindo o QR deles e o webhook `/api/public/webhook/pagamento` segue ativo para eles.

## Publicação no Vercel

Configure no projeto do Vercel as variáveis de Supabase, `SKULL_ADMIN_EMAIL`, `NEON_DATABASE_URL`, `ZPAY_CLIENT_ID`, `ZPAY_CLIENT_SECRET` e `PAYMENT_WEBHOOK_SECRET`. Aplique o schema ao Neon antes de publicar. Depois de conectar esta pasta a um projeto Vercel:

```powershell
vercel
vercel --prod
```

O comando de produção só deve ser executado depois que as variáveis, a migration e o teste do webhook estiverem prontos.

## Verificação

```sh
npm test
npm run lint
npm run build
```
