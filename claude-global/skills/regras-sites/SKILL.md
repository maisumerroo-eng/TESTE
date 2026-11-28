---
name: regras-sites
description: Regras de economia e qualidade para criar ou editar sites, lojas, landing pages, UI e CSS. Carregar junto com operacao-site em qualquer trabalho de frontend.
---

# Regras: sites

## Fluxo
1. Site novo: seguir a skill `operacao-site` (briefing, paralelo, montagem, QA, entrega). Visual por IA: `site-hibrido-ia`.
2. Site existente: rodar `qa.mjs` antes de mexer, para saber o estado. Corrigir, rodar de novo.
3. Briefing em `docs/briefing.md`; referência em `docs/ref.md`; textos em `docs/copy.md`. Ler esses arquivos, não refazer a pesquisa.

## Stack
4. Padrão: HTML + CSS + JS puro (ES modules), sem build. O usuário continua codando à mão.
5. React só se o projeto já for React ou o usuário pedir; aí sim shadcn e 21st.dev.
6. CSS com tokens no `:root` (cores, fontes, espaços, raios, durações). Nada de cor solta no meio do arquivo.
7. HTML semântico com ganchos `data-*` para o JS; seções comentadas.
8. JS que o usuário vai implementar: esqueleto com `// TODO:` explicando o quê.

## Design
9. Proibidos e checklist visual/texto: skill `site-sem-cara-de-ia` (fonte única; não repetir aqui). Direção visual: `frontend-design`.
10. Clichês: lista única em `operacao-site/cliches.txt`; o `qa.mjs` já confere.
11. Imagem com pessoa: `object-position` por imagem para o celular não cortar o rosto.
12. Mobile primeiro na conferência: 390px. Desktop: 1440px.
13. Animação só com propósito; respeitar `prefers-reduced-motion`. Polimento: skills do Emil.
14. Acessibilidade: alt em toda imagem, foco visível, contraste AA, botões com nome, Esc fecha drawer.

## Conteúdo
15. Sem preço: "Consulte no WhatsApp". WhatsApp vira CTA principal quando existir.
16. Nome e logo de marca de referência nunca aparecem no site nem nas imagens.

## Imagens
17. Nomes previsíveis (`produto-<slug>-1.jpg`), comprimir com `comprimir.py` antes do commit.
18. Inspecionar em folha de contato antes de usar (logo de terceiros, anatomia, cor da peça).
19. `loading="lazy"` abaixo da dobra; `width`/`height` ou `aspect-ratio` para não pular layout.

## Teste e entrega
20. `qa.mjs` zerado antes de entregar (overflow, erro JS, imagem quebrada, alt, emoji, travessão, clichê).
21. Olhar no máximo 2 screenshots (390 primeiro). Screenshots ficam fora do git.
22. Deploy: Vercel (`outputDirectory` = pasta do site) ou Lovable `deploy_project`. Abrir a URL depois.
23. Aprendizado do projeto: 1 a 3 linhas em `site-hibrido-ia/aprendizados.md`.
