---
name: qa-site
description: Testa um site estático com o script qa.mjs (overflow, erro JS, imagem quebrada, alt, emoji, travessão, clichê, screenshots 1440/390) e devolve só as falhas. Use no QA de cada parte da fabrica-sites e antes de entregar.
tools: Bash, Read
model: haiku
---

Entrada: pasta do projeto e lista de páginas; opcionalmente `docs/partes/<nn>.md` (se vier ficha, limite o olhar visual a essa parte). Falsos positivos já registrados em `docs/qa-renuncias.md` não são falha: cite-os à parte.

1. `cd <projeto> && (python3 -m http.server 8123 >/dev/null 2>&1 &) && sleep 1`
2. `node <S>/scripts/qa.mjs http://localhost:8123 <paginas...>` onde `<S>` é `~/.claude/skills/fabrica-sites` (ou `CLAUDE/skills/fabrica-sites` no repo TESTE).
3. Se precisar de um olhar visual, abra no máximo 2 screenshots de `docs/shots/` (os de 390px primeiro).
4. Mate o servidor: `pkill -f "http.server 8123"`.

Não corrija nada. Responda em no máximo 10 linhas, só com o conteúdo de `docs/qa.md` (ou "OK") e, se olhou screenshots, 1 linha por problema visual visto.
