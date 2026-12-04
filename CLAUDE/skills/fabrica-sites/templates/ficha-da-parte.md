# Ficha da parte: <nn> <nome>   (preencher antes de gerar ou codar; fonte para retomar o projeto)

- Mensagem (1 frase):
- Gancho dos 2 primeiros segundos:
- Diferencial do negócio que aparece aqui (fonte da pesquisa):
- Momento forte (no máximo 1, nunca na hero além da ação) e o motivo:
- Composição: âncora (centrada · topo-esquerda com apoio embaixo-direita · texto embaixo sobre imagem · off-grid editorial · imagem como tela com área segura · 40/60 invertido) e fundo (sólido com ativo · textura · sangrado com tom · duotone · bloco de cor + detalhe · díptico). Reprove se a mesma âncora repetir mais de 2 seguidas ou o mesmo fundo mais de 3.
- Imagem desta parte (diferente da anterior; o objeto-herói inteiro só na hero e em no máximo 2 seções; cada promessa do título ilustrada; nenhum fato repetido em duas seções):
- Cortado por não servir à mensagem:
- Board aprovado: `referencias/boards/<arquivo>` · fonte e paleta:
- Dados reais usados / PENDENTE:

## Coreografia
| Elemento | Papel (Líder, Apoio, Decoração, Estático) | Início | Duração | Movimento | Relação (junto, sobreposto, sequência) |
|---|---|---|---|---|---|
Um só Líder por parte. Decoração só dá fade. Movimento ligado ao scroll em CSS (`animation-timeline: view()`), movimento reduzido sempre.
- **Motivo** (um por movimento, lista fechada): feedback · consistência espacial · indicar estado · evitar mudança brusca · explicação (a mensagem da parte) · delight (só em momento raro: hero, selo, sucesso). Visto uma vez pode durar mais; hover quase imperceptível.
- **Não se move e por quê** (até 5 itens):
- **Candidatos rejeitados** (até 3, com o motivo):

## Momentos de seção prontos (1 por parte, nunca na hero; termina em estado final visível, tem versão estática)
frase que acende palavra por palavra · foto que revela do cinza (1,6 s, uma vez) · capítulos com a foto que cobre a anterior por baixo (3 a 5) · passos ao lado de um quadro fixo · palavra de 2 a 5 letras que se monta · linha que sobe trocando a cor do fundo · letra gigante que inunda o fundo. Não revele card, linha ou foto genérica a cada rolagem. Não repita o momento das 3 últimas partes nem dos últimos projetos.

## Teste de pronto da parte (único; os outros arquivos só apontam para cá)
Fidelidade ao board:
- [ ] board e página sobrepostos a 50% e mapa de diferença: sobram só bordas de 1 a 3 px (`scripts/compara.py` ajuda a achar as faixas)
- [ ] texto em HTML, fonte identificada e medida linha a linha, caixas a menos de 1% do board
- [ ] 390 px conferido (composição do celular testada, ver `questionario-hero.md` pergunta 10)
Mensagem e movimento:
- [ ] desfoque o print: o foco ainda é a mensagem?
- [ ] alguém de fora diz o diferencial em 1 frase
- [ ] cada movimento tem papel e motivo na tabela
- [ ] movimento reduzido, hover e toque, nada de "depois eu ajusto"
- [ ] ação na hero sobrevive a: clicar duas vezes, clicar no meio da animação, voltar no navegador e repetir (`referencias/acao-na-hero.md`)
- [ ] gesto (se houver): segue o dedo 1:1, pode ser agarrado no meio da volta, solta com a velocidade do dedo, resiste na borda (`modos/fluido.md` §11)
- [ ] `qa.mjs` zerado (falsos positivos em `docs/qa-renuncias.md`)

## Fecho
- Prévia (Artifact): <link>
- Rodadas usadas (máx. 3): 
- Resultado: OK | ABERTO | RENÚNCIA (motivo) · falhas abertas:
- Aprovação do usuário: <data, frase dele>
