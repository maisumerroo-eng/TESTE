# Copiloto IA (GTA VI)
Status: em andamento · Atualizado: 2026-11-28
Cliente/contexto: projeto pessoal. Celular apontado para a TV tira frame a cada X s; Claude (visão) lê a tela, mostra e fala local, dica, o que fazer, curiosidade; aceita pergunta sobre a tela.
Stack e hospedagem: Node (`api/*.js` serverless) + `public/`; Vercel com Root Directory `projetos/gta-copiloto` (mudar no painel quando este layout chegar na main; antes era `gta-copiloto`). Chave em env var `ANTHROPIC_API_KEY` (nunca no repo).
Decisões: frame igual ao anterior é pulado; intervalo padrão 15 s; HTTPS obrigatório para câmera.
Pendências: atualizar Root Directory na Vercel após o merge.
Links: `projetos/gta-copiloto/README.md`.
