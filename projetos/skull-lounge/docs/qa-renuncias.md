# Renúncias do QA (qa.mjs)

- **Legendas da hero invisíveis sem JS** ("A Skull não tem festa toda semana.", "Quando anuncia, é porque vale."): são batidas do scroll, `aria-hidden`, e só existem como animação. Sem JS a página mostra título, data, local e o ingresso; nada de compra se perde.
- **Link "Pular para o conteúdo" 1x1**: é o atalho de teclado (`sr-only`), aparece grande só no foco.
- **Bloco "Escolha o seu." da hero invisível sem JS**: entra no fim do scroll da hero (batida animada). Sem JS, o botão "Garantir meu ingresso" do título leva direto para /ingressos, onde a lista aparece normal.
