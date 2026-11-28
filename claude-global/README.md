# claude-global

Configuração global do Claude Code deste usuário. O setup do ambiente na nuvem copia isto para `~/.claude/` em toda sessão nova.

- `CLAUDE.md`: núcleo curto (carrega em todo turno). Regras universais e roteador por assunto.
- `skills/regras-*`: regras por assunto. Só o nome e a descrição pesam por turno; o corpo carrega quando o assunto aparece.
- Também copiadas do repo: `.claude/skills/evolucao-ia` e `.claude/agents/*.md`.
- Sites: tudo em `skills/fabrica-sites/` (uniu operacao-site, site-hibrido-ia, regras-sites, site-de-10k, site-sem-cara-de-ia).

Para mudar uma regra: editar aqui, commitar, e a próxima sessão já pega. No computador local, copiar manualmente:
```
cp claude-global/CLAUDE.md ~/.claude/CLAUDE.md
cp -r claude-global/skills/* .claude/skills/evolucao-ia ~/.claude/skills/
mkdir -p ~/.claude/agents && cp .claude/agents/*.md ~/.claude/agents/
```
