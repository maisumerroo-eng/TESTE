# Repo TESTE: mapa para o Claude

Repo de trabalho do usuário (público). Ler isto antes de mexer.

Se `~/.claude/skills/fabrica-sites` não existir, a config deste repo não foi instalada nesta sessão: pergunte ao usuário se pode rodar `sh CLAUDE/instalar.sh` (copia `CLAUDE/` para `~/.claude`).

| Pasta | O que é | Regra |
|---|---|---|
| `projetos/<slug>/` | um projeto por pasta (sites, apps, estudos) | trabalhar só dentro da pasta do projeto; `docs/` com briefing, negocio, ref, copy, qa |
| `CLAUDE/` | configuração global do Claude: núcleo `CLAUDE.md`, `skills/`, `agents/`, `memoria/`, prompts | o setup do ambiente copia para `~/.claude/` em toda sessão nova; mudou aqui, vale na próxima |
| `CLAUDE/memoria/` | memória de clientes e projetos (skill `memoria-projetos`) | ler `INDEX.md` ao iniciar projeto; atualizar e commitar ao terminar; repo público, nada sensível |
| `vercel.json` (raiz) | publica `projetos/bravo` | outro projeto na Vercel = projeto Vercel com Root Directory na pasta dele |

Projeto novo: `projetos/<slug>/` + `README.md` + `docs/`, arquivo em `CLAUDE/memoria/projetos/<slug>.md` e linha no `INDEX.md`.

Sites: skill `fabrica-sites`. Scripts dela: `CLAUDE/skills/fabrica-sites/scripts/` (ou `~/.claude/skills/fabrica-sites/scripts/`).

Git: branch de trabalho da sessão; commit pequeno em português; nada de `referencias/` de cliente, `.env` ou screenshots de trabalho no git (ver `.gitignore`).
