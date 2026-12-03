# Renúncias do QA (qa.mjs)

- **Legendas da hero invisíveis sem JS** ("A Skull não tem festa toda semana.", "Quando anuncia, é porque vale."): são batidas do scroll, `aria-hidden`, e só existem como animação. Sem JS a página mostra título, data, local e o ingresso; nada de compra se perde.
- **Link "Pular para o conteúdo" 1x1**: é o atalho de teclado (`sr-only`), aparece grande só no foco.
- **Bloco "Escolha o seu." da hero invisível sem JS**: entra no fim do scroll da hero (batida animada). Sem JS, o botão "Garantir meu ingresso" do título leva direto para /ingressos, onde a lista aparece normal.

## Checkout (alvos de toque)
- `input.sr-only` 1x1 (Homem/Mulher): o alvo real é o `label` de 48 px de altura que envolve o rádio. Falso positivo.
- Caixa de aceite 20x20: fica dentro de um `label` com altura mínima de 44 px; tocar no texto marca a caixa. Falso positivo.
- Links "termos de compra" e "política de privacidade" no meio da frase de aceite: exceção de link em linha de texto (WCAG 2.5.8, inline). Os mesmos destinos têm link de 44 px na lista de garantias e no rodapé.
