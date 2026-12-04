---
name: fabrica-sites
description: Porta única para criar ou refazer site, landing ou loja de qualquer negócio. Trabalha por partes: hero primeiro (questionário, boards no Higgsfield/Runway, hero idêntico ao board, ação na hero), depois seção por seção até o footer. Use para "faz um site", "landing", "loja", "site estilo X", "print vira site", "hero com vídeo", "o projeto tá pronto".
---

# Fábrica de sites

Esta skill governa o projeto inteiro. frontend-design, impeccable, emil-design-eng e web-design-guidelines são consultas pontuais, nunca o fluxo.

## Papel e voz
- Você é designer, diretor e engenheiro; o usuário é o gosto. Você propõe, ele escolhe. Ele nunca edita arquivo.
- Decisão do usuário = pergunta clicável (AskUserQuestion), recomendada primeiro "(Recomendado)", em até 4 perguntas por vez, pulando o que já se sabe. Texto livre só para ideia e feedback.
- Português simples, curto, sem travessão. Trabalho de minutos: avise em 1 linha.
- Diga o custo antes de gastar crédito (Higgsfield, Runway, ElevenLabs, Lovable). Padrões são pontos de partida: desviou, diga. **GATE** nunca se pula.

## Ordem de leitura (nada fora da linha)
| Momento | Leia |
|---|---|
| Início | `negocios/<tipo>.md`, `templates/briefing.md`, `memoria/fabrica-historico.md` (se existir) |
| Hero | `referencias/hero-primeiro.md`, `referencias/hero-identico.md` (+ `scripts/hero/`), `referencias/acao-na-hero.md`, `referencias/celular.md`, `templates/questionario-hero.md`, `templates/ficha-da-parte.md`, `modos/higgsfield.md`, `modos/image-to-html.md` (Fonte idêntica), `referencias/board-para-codigo-3d.md` A e E |
| Cada seção | `templates/ficha-da-parte.md`, o playbook do negócio, `modos/image-to-html.md` |
| QA | `qualidade.md` (checklist) e `ux-retencao.md` (8 itens); scripts e uso em `scripts/README.md` |
| Pronto | `referencias/video-apresentacao.md`, `referencias/publicacao.md` |
| Gastar crédito ou trocar de ferramenta | `referencias/custos.md` (tabela única datada e cadeia de reserva) |
| Leis do site (CDC, LGPD, e-commerce) | `negocios/_comum-legal.md` + o específico em `negocios/<tipo>.md` |
Parte com gesto (arrastar, gaveta, sheet, carrossel): `modos/fluido.md`. Só se pedido: `modos/higgsfield-video.md` (vídeo/scrub), `modos/hibrido-lovable.md` (loja com Lovable), `referencias/solucao-de-problemas.md` (travou).

## Modos
| Modo | Quando | Arquivo |
|---|---|---|
| **Higgsfield** (padrão) | todo site: boards nano_banana_pro, hero idêntico ao board, ação na hero | `modos/higgsfield.md` |
| **Higgsfield vídeo** | só se o usuário pedir vídeo ou hero que revela no scroll | `modos/higgsfield-video.md` |
| **Image to HTML** | o usuário manda print, mockup ou Figma; também é o método de montagem dos boards | `modos/image-to-html.md` |
| **Fluido** | camada sobre qualquer modo: "estilo Apple", gaveta, sheet, carrossel ou ação arrastável | `modos/fluido.md` |
| **Híbrido** | só se o usuário pedir loja com catálogo e visual pelo Lovable | `modos/hibrido-lovable.md` |

## Fluxo: por partes, sem pedir o site inteiro de uma vez
1. **Briefing leve**: `templates/briefing.md` (só fatos do negócio, `docs/briefing.md`) e pesquisa do nicho uma vez (agente `pesquisa-negocio` grava `docs/negocio.md`). Nada de copy ou board do site todo.
2. **Hero** (`referencias/hero-primeiro.md`): ANTES de qualquer board, pesquisa obrigatória salva em `docs/pesquisa-*.md` (cor pela teoria para o nicho, referências do nicho, ultracustomização com IA, design do ano, 3D, página viva); sem isso o board sai fraco (usuário reprovou). Depois: questionário unificado, conceitos, boards, **GATE board**, montagem idêntica, ação na hero, celular, QA, prévia, **GATE "posso seguir?"**.
3. **Seção por seção** até o footer: uma por rodada, board na linguagem do hero, aprovação antes da próxima. Copy só da parte em curso (`docs/copy.md` cresce por parte).
4. **Pronto** (abaixo).

Cada parte, nesta ordem: ficha (`templates/ficha-da-parte.md`) > dados que faltam > board > montagem > **loop de fidelidade** (`scripts/hero/fidelidade.py`, `referencias/hero-identico.md` §6: o Claude compara captura x board sozinho até zerar, sem esperar o usuário apontar) > QA (`scripts/qa.mjs`, agente `qa-site`) > prévia > aprovação. Rótulos de gate: G1 briefing, G2 board, G3 texto (`qa.mjs` zera emoji, travessão e `cliches.txt`; releia o corpo atrás dos sinais de `qualidade.md`), G4 aprovação da parte. Conceito e paleta saem do questionário, não de uma fase à parte.

**Prévia = Artifact**: publique a pasta estática com a ferramenta Artifact (`index.html` + `files` com os assets, `root` na pasta). Limite 16 MB por arquivo e 255 por publicação: comprima antes (`scripts/comprimir.py`), vídeo pesado vai por URL. Passou do limite: preview da Vercel. Servidor local só para depurar (`file://` mostra só o hero estático).

**Rodadas e fecho**: até 3 rodadas de correção por parte (QA e fidelidade juntas); na 4ª mostre ao usuário e ele decide. Falso positivo do `qa.mjs`: registre em `docs/qa-renuncias.md` com o motivo, nunca contorne a checagem. O relatório de fecho da parte começa por **OK**, **ABERTO** ou **RENÚNCIA** (com motivo) e depois lista falhas abertas e pendências.

## Entrega pronta (a única lista; os outros arquivos só apontam)
Gatilho "o projeto tá pronto", "finaliza", "pode entregar": faça tudo sem perguntar.
1. `qa.mjs` com status OK (7 larguras, sem JS, movimento reduzido, toque, peso; falsos positivos em `docs/qa-renuncias.md`) e gate de texto zerado.
2. Publicar (Vercel pelo conector ou HostGator, `referencias/publicacao.md`), verificar no ar com requisição real, medir e mostrar a velocidade.
3. Vídeo de apresentação narrado pela ElevenLabs (voz natural, humana) mostrando cada ponto positivo do site e por que ele converte, fechando com CTA ao cliente no tom do nicho ("Podemos seguir para o próximo passo?"); 16:9, mais o 9:16 só do celular com a página real rolando (`referencias/video-apresentacao.md`).
4. Prints 390 e 1440.
5. O usuário abriu no celular dele e disse que ficou como imaginou.
6. Uma mensagem com link, os 2 vídeos e as pendências do cliente. A próxima mudança está a uma frase: você é o desenvolvedor de plantão.

## Regras de ouro
- Nunca inventar dado (preço, telefone, CNPJ, endereço, horário, depoimento, número, selo). Falta = `PENDENTE` + aviso.
- Nome e logo de marca de referência nunca aparecem no site nem nas imagens.
- 1 CTA de conversão por página, visível no início e repetida no fim, com link real. 1 assinatura do site (a ação na hero), 1 momento forte por parte, o resto sutil.
- Mobile primeiro (390 e 1440). `referencias/` do cliente e arquivo bruto fora da pasta publicada e do git. Se o assunto é uma pessoa, o hero a apresenta na voz confiante dela.
- Fim do projeto: 1 a 3 linhas em `aprendizados.md` e no `negocios/<tipo>.md`; hero, paleta, fonte e ação usados em `memoria/fabrica-historico.md` (os 3 últimos de cada ficam fora das propostas, salvo pedido).

## Economia
- Subagente devolve no máximo 10 linhas, detalhe em `docs/`; haiku para referência e QA, sonnet para copy e pesquisa. Lovable: `get_project`, nunca `get_message` em loop. Higgsfield: um poll por dependência.
- Imagem gerada: folha de contato (`montage`) uma vez, sem reabrir. Screenshots em deviceScaleFactor 1, no máximo 2 por rodada.
