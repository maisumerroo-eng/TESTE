# Ficha da parte: 01 hero

- Mensagem: a Dra. Camila é a dentista que a criança quer rever.
- Gancho dos 2 primeiros segundos: o dentinho de vinil acena e diz "oi!" para quem chega; os olhos dele seguem o cursor.
- Diferencial (pesquisa, docs/negocio.md): ela mostra tudo antes de fazer; criança sai sem medo. Aparece no mascote amigo, não só no texto.
- Momento forte: só a ação na hero.
- Composição: âncora topo-esquerda com apoio embaixo-direita (texto à esquerda, ela + sol à direita, sobreposição de camadas); fundo sólido com ativo (céu + sol tomate + rabiscos).
- Imagem: board F aprovado (`referencias/boards/hero-f.jpg`), base editada sem texto/botão/mascote; ela recortada do board; mascote recortado do board em corpo + braço.
- Cortado: CRO PENDENTE visível (pedido do usuário; volta como linha pequena quando o número chegar), selo e caixinha.
- Board aprovado: hero-f · paleta céu #DCEBFF / tomate #F04A2E / limão #E6F23A (só botão) / navy #14204A.
- Dados reais: nome, especialidade. PENDENTE: WhatsApp (link do botão), CRO.

## Coreografia
| Elemento | Papel | Início | Duração | Movimento | Relação |
|---|---|---|---|---|---|
| Título | Líder | 0 | 700 ms, 80 ms entre linhas | sobe 24 px + fade, linha a linha | sequência |
| Kicker, sub, botão | Apoio | 450 ms | 520 ms | sobe 12 px | depois do título |
| Mascote | Ação | 900 ms | pop com mola + aceno | entra de trás do ombro dela, acena 3x | depois do apoio |
| Balão "oi!" | Apoio | 1300 ms | mola | escala de .9 a 1 da ponta | junto do aceno |
| Ela, sol, rabiscos | Estático + profundidade | sempre | | paralaxe por camada no mouse/giroscópio (fundo .02, ela .05, mascote .09) | sobreposto |
- Motivo: título = explicação; mascote = delight (raro, só hero); paralaxe = consistência espacial; botão = feedback.
- Ação na hero: o dentinho acena sozinho a cada ~6 s (laço de convite, para quando a pessoa interage); olhos seguem cursor; tocar faz ele pular com mola e trocar a fala do balão; dá para arrastar com o dedo e ele volta com mola (modo Fluido). Hover no botão: ele olha para o botão e acena rápido. Cursor de escova sobre a hero no desktop.
- Não se move: texto depois da entrada, sol, rabiscos (só paralaxe), nav.
- Rejeitados: rabisco que se desenha (concorre com o mascote), sol girando (sem motivo), confete (barulho).

## Teste de pronto
Ver `templates/ficha-da-parte.md` (sobreposição 50%, fonte calibrada, 390, desfoque, 4 testes de estado da ação, qa.mjs).

## Fecho
- Prévia: 
- Rodadas: 
- Resultado: 
- Aprovação: 
