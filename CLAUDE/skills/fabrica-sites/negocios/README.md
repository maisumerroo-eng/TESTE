# Playbooks por tipo de negócio

Ler o arquivo do tipo do cliente antes do briefing e da copy. Cada arquivo traz: objetivo de conversão, seções em ordem (cada uma com "Mensagem" de 1 frase para a ficha e "Dado a pedir" ao cliente, que viram as perguntas clicáveis da Etapa 2), linguagem real dos clientes, prova e confiança, regras legais do setor, erros comuns, hero do fluxo por partes (objeto-símbolo do nicho e 2 ou 3 ações na hero) e o que pesquisar a cada projeto. Leis comuns (CDC, Decreto 7.962, Lei 10.962, LGPD, cookies) ficam só em `_comum-legal.md`.

## Arquivos
| Arquivo | Tipos cobertos |
|---|---|
| ecommerce.md | loja virtual, moda, produtos físicos, venda via WhatsApp |
| restaurante.md | restaurante, delivery, cafeteria, hamburgueria |
| servicos-locais.md | encanador, eletricista, salão, barbearia, oficina, estética não médica |
| saude.md | clínica médica, dentista, psicólogo, nutricionista, estética médica |
| advocacia-contabilidade.md | advogado, contador, consultor |
| educacao.md | escola de idiomas, cursos, infoproduto |
| imobiliaria-construcao.md | imobiliária, construtora, piscinas, arquitetura |
| saas-app.md | software, app, produto digital |
| portfolio-criativo.md | videomaker, fotógrafo, designer, artista, músico |
| eventos.md | casa de eventos, lounge, festa, ingresso |

## Regras
- Se o tipo do cliente não existir aqui, pesquisar e criar o arquivo novo no mesmo formato (mesmas seções, no máximo 60 linhas, fontes no fim).
- A cada projeto, acrescentar o que aprendeu no arquivo do tipo (frases reais de clientes, erros vistos, o que converteu).
- Parte legal: lei comum em `_comum-legal.md`, no playbook só o específico do setor. Só norma confirmada em fonte oficial ou confiável, com número; sem confirmação, escrever "verificar". Itens marcados "verificar" devem ser checados no projeto antes de publicar.
- Normas mudam (ex.: CFN trocou o código em 2026). Antes de publicar site de profissão regulamentada, conferir no site do conselho se há norma mais nova.
- Nunca inventar nota, número de clientes, depoimento ou prêmio: sem dado do cliente = PENDENTE.

## Catálogo grande (vale para qualquer tipo)
Mais de ~15 itens (cardápio, produtos, cursos, serviços, imóveis): na home, vitrine com 1 foto grande por categoria, 3 colunas também no celular, "a partir de R$" e link para `/<catalogo>/#categoria`. O catálogo completo fica em página própria com busca, categorias fixas, linha com foto à direita e item em `<dialog>` com endereço `#p-id`, opção, quantidade, total e pedido pronto no WhatsApp. Nunca tirar o produto da home: a vitrine dá o desejo (Doce Vício: home no celular de 19,7 mil para 5 mil px).
