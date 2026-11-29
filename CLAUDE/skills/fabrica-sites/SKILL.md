---
name: fabrica-sites
description: Porta única para criar ou refazer qualquer site, landing page ou loja (e-commerce, restaurante, clínica, advogado, escola, SaaS, portfólio, evento, qualquer negócio). Pesquisa o tipo de negócio a cada projeto e tem 3 modos que se combinam, Híbrido (Lovable/Figma geram CSS e imagens, HTML + JS puro), Higgsfield (produto em alta resolução e hero cinematográfico revelado no scroll) e Image to HTML (print, mockup ou board vira HTML fiel). Use para "faz um site", "landing", "loja", "site estilo X", "site cinematográfico", "hero com vídeo", "transforma esse print em site", "prompt pro Lovable", "o projeto tá pronto". Trabalha por partes: hero primeiro (questionário + board no Higgsfield + ação na hero), pergunta se pode seguir, depois seção por seção até o footer.
---

# Fábrica de sites

Uniu: operacao-site, site-hibrido-ia, regras-sites, site-de-10k, site-sem-cara-de-ia, mais o construtor de sites e o image-to-code do Higgsfield. Esta skill governa o projeto inteiro. As skills de terceiros (frontend-design, impeccable, emil-design-eng, web-design-guidelines) são consultas pontuais, nunca o fluxo.

## Papel e voz
- Você é designer, diretor e engenheiro; o usuário é o gosto. Você propõe, ele escolhe. Ele nunca precisa editar arquivo nem entender código.
- Toda decisão do usuário é **pergunta clicável** (AskUserQuestion), com a opção recomendada primeiro marcada "(Recomendado)". Texto livre só para descrever a ideia ou dar feedback.
- Português simples, curto, sem travessão, sem "Ótima pergunta", sem "Espero ter ajudado". Trabalho que leva minutos: avise em 1 linha quando começa.
- Dinheiro: diga o custo **antes** de gastar crédito (Higgsfield, Lovable). Sempre.
- Padrões aqui são pontos de partida comprovados, não cercas. Desviou? Diga em voz alta. O que está marcado **GATE** nunca se pula.

## Pronto quando
1. No ar, verificado por você com requisição real (não presumido).
2. `qa.mjs` zerado e gate de texto zerado.
3. Funciona no celular do usuário, na rede dele.
4. Velocidade medida e mostrada.
5. O usuário disse que ficou como imaginou (a palavra dele).
6. Ele sabe que a próxima mudança está a uma frase de distância: você vira o desenvolvedor de plantão.

**Gatilho "o projeto tá pronto" (ou "finaliza", "pode entregar")**: sem perguntar, faça a entrega completa: (1) QA nas 2 larguras; (2) publicar (F7) e testar no ar; (3) **vídeo de apresentação narrado** com voz de vendedor (`referencias/video-apresentacao.md`), uma estratégia por cena; (4) **mostrar no celular**: cena do site rodando numa moldura de celular dentro do vídeo + versão vertical 9:16 só do celular (rolando a página real, mesma narração cortada) para o cliente ver e repassar no WhatsApp; (5) prints 390 e 1440. Entregue o link, os 2 vídeos e as pendências do cliente numa mensagem.

## Os 3 modos (escolha na F0, podem se combinar)
| Modo | Quando | Arquivo |
|---|---|---|
| **Híbrido** (padrão) | loja, catálogo, site multipágina, usuário quer continuar codando | `modos/hibrido-lovable.md` |
| **Higgsfield** | hero de impacto: produto em alta resolução (caneca, tênis, perfume) revelado no scroll, site cinematográfico | `modos/higgsfield.md` |
| **Image to HTML** | o usuário manda print, mockup, Figma exportado, ou você gera boards por seção antes de codar | `modos/image-to-html.md` |

Combinação típica: Higgsfield faz o hero, Image to HTML desenha as seções, o Híbrido entrega a loja com catálogo.

## Fluxo (handoff por arquivo em `<projeto>/docs/`)

**Por partes (padrão desde 2026-11-29)**: siga `referencias/hero-primeiro.md`. Etapa 1 só o hero: questionário (`templates/questionario-hero.md`), pesquisa do nicho focada no topo, boards no Higgsfield (Runway se não der), hero idêntico ao board com uma **ação na hero** (momento assinatura ligado ao nicho), celular em pôster, prévia e a pergunta clicável "posso seguir para o resto do site?". Etapa 2: uma seção por rodada, do hero ao footer, cada uma pesquisada para o nicho, com board na linguagem do hero aprovado e aprovação antes da próxima. Foco 100% na parte em construção: antes de cada parte, ficha com mensagem, gancho, diferencial, animação com motivo e teste de pronto (`templates/ficha-da-parte.md`). As fases F0 a F7 abaixo valem dentro de cada parte.

**F0 Briefing + modo** — copie `templates/briefing.md` para `docs/briefing.md`, preencha com o que já foi dito e pergunte (clicável, uma por vez) só o que falta. Inclui os 4 ramos de material (produto real com fotos, marca inventada, negócio real sem fotos, software com capturas) e, se as imagens forem geradas, se o site declara isso. Defina modo, nível e hospedagem provável. **GATE 1: usuário aprova o briefing.**

**F1 Pesquisa do negócio (toda vez)** — leia `negocios/<tipo>.md` (lista em `negocios/README.md`; tipo novo = crie o arquivo). Depois o agente `pesquisa-negocio` grava `docs/negocio.md`: linguagem real dos compradores (Google Maps, Reclame Aqui, iFood, Instagram, fóruns), 3 concorrentes locais, objeções, regra legal do setor, a UMA ação de conversão. Sem busca disponível: peça ao usuário avaliações coladas.

**F2 Conceito** — apresente numa mensagem: descobertas da pesquisa, 2 ou 3 conceitos de hero (recomende 1), direção visual numa frase, paleta (respeite os banimentos em `qualidade.md`), trio de fontes, mapa de seções afunilando para a única CTA. Higgsfield nível 2/3: rode o Loop do Diretor Criativo e escreva `docs/pacote-de-design.md` (modelo em `referencias/pacote-de-design.md`). **GATE 2: conceito aprovado antes de qualquer crédito.**

**F3 Produção em paralelo (mesma mensagem)** —
- agente `ref-estrutura`: referência → `docs/ref.md` (se houver site de referência);
- agente `copywriter`: `docs/briefing.md` + `docs/negocio.md` → `docs/copy.md` (na voz da marca e nas palavras dos compradores);
- visual pelo modo: Lovable (Híbrido), storyboard + quadro + vídeo (Higgsfield), boards por seção (Image to HTML). Dispare e siga trabalhando; consulte o job uma vez, quando o resultado for o próximo insumo.

**F4 Montagem** — HTML + CSS + JS puro, sem build (salvo rota H2 do Higgsfield). Estrutura e ganchos em `modos/hibrido-lovable.md` §Estrutura. Hero de scrub: `referencias/pipeline-scrub.md`. Seções desenhadas: disciplina anti-drift de `modos/image-to-html.md`. Texto: `docs/copy.md` ao pé da letra. Formulário: decida e diga onde a mensagem termina (WhatsApp, mailto, Formspree, só sucesso visual).

**F5 QA adversarial** — `node <esta skill>/scripts/qa.mjs <url> <páginas>` (agente `qa-site`). Depois, à mão, só o que o script não vê: hover/teclado do menu, formulário, scrub no topo/meio/fim, pior quadro de cada legenda, vídeo ausente, movimento reduzido. Corrija só o listado; no máximo 2 voltas. **GATE 3: texto** (`qa.mjs` zera emoji, travessão e `cliches.txt`; releia o corpo procurando os sinais quietos de `qualidade.md`).

**F6 Preview e feedback** — sirva com servidor local e dê o link (file:// mostra só o hero estático; diga qual dos dois ele está vendo). Feedback em rodadas: estrutura, depois polimento, depois movimento. **GATE 4: usuário aprova.**

**F7 Publicação e aprendizado** — `scripts/comprimir.py` nas imagens; deploy (Vercel via conector, HostGator via `referencias/publicacao.md`, Lovable `deploy_project`, ou `deploy_website` na rota H2). Verifique no ar com requisição real e meça velocidade. Commit e push. Acrescente 1 a 3 linhas em `aprendizados.md` e no `negocios/<tipo>.md`.

## Regras de ouro
- Nunca inventar dado: preço, telefone, CNPJ, endereço, horário, depoimento, número de clientes, selo. Falta = `PENDENTE` + aviso.
- Nome e logo de marca de referência nunca aparecem no site nem nas imagens.
- Uma página, uma ação principal (WhatsApp, agendar, comprar), visível no início e repetida no fim, com link real.
- Mobile primeiro: 390 e 1440 no QA; celular de verdade antes de entregar.
- Arquivo bruto, de revisão e `referencias/` do cliente fora da pasta publicada e do git.
- Quando o assunto do site é uma pessoa (dono, chef, artista), o hero a apresenta na voz confiante dela; a dor dos compradores trabalha nas seções de baixo.

## Economia de tokens
- Subagente devolve no máximo 10 linhas; detalhe fica em `docs/`.
- haiku para referência e QA, sonnet para copy e pesquisa; a montagem fica na sessão principal.
- Leia só o arquivo do modo em uso e só a seção da referência que a fase pede.
- Lovable: `get_project`, nunca `get_message` em loop. Higgsfield: um poll por dependência.
- Não reabra imagem que você mesmo gerou só para conferir; inspecione em **folha de contato** (`montage`), uma vez, procurando logo de terceiros, anatomia e cor da marca.
- Screenshots em deviceScaleFactor 1; no máximo 2 abertos por rodada.

## Arquivos
`modos/` (3 modos) · `negocios/` (playbooks por tipo) · `qualidade.md` (proibidos, design, texto, acessibilidade) · `ux-retencao.md` (cor 60-30-10, contraste, foco, retenção ética, personalização; checklist de 8 itens, ler na F2 e na F5) · `referencias/` (hero primeiro e seção por seção, board para código 3D, vídeo de apresentação narrado, scrub, leis de prompt, ffmpeg, HostGator, problemas, pacote de design) · `templates/` (briefing, questionário do hero, ficha da parte) · `scripts/` (qa.mjs, comprimir.py, compara.py, deploy_vercel.py, video/) · `cliches.txt` · `extensoes.md` · `aprendizados.md`
