#!/bin/sh
# Instala a config do Claude a partir deste repo em ~/.claude (CLAUDE.md, skills, agents, memoria).
# Uso: sh CLAUDE/instalar.sh   (rodar na raiz do repo TESTE)
# Na nuvem o setup do ambiente faz o mesmo; isto é o conserto manual quando o setup não rodou.
set -e
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
H="${SETUP_HOME:-$HOME}"
K="$H/.claude/skills"
[ -f "$RAIZ/CLAUDE/CLAUDE.md" ] || { echo "CLAUDE/CLAUDE.md não encontrado em $RAIZ"; exit 1; }
mkdir -p "$K" "$H/.claude/agents"
cp "$RAIZ/CLAUDE/CLAUDE.md" "$H/.claude/CLAUDE.md"
cp -r "$RAIZ/CLAUDE/skills/"* "$K/"
cp "$RAIZ/CLAUDE/agents/"*.md "$H/.claude/agents/"
if [ ! -L "$H/.claude/memoria" ]; then
  [ -e "$H/.claude/memoria" ] && mv "$H/.claude/memoria" "$H/.claude/memoria.bak"
  ln -s "$RAIZ/CLAUDE/memoria" "$H/.claude/memoria"
fi
# skills cortadas na auditoria (CLAUDE/AUDITORIA-SKILLS.md)
for s in operacao-site site-hibrido-ia regras-sites token-optimizer megacave write-swift animate-expo \
  ask-sonner pick-ui-library ask-emil animation-vocabulary gestures prototype learn-taste \
  find-animation-opportunities improve-animations remove-animations choreograph; do
  rm -rf "${K:?}/${s:?}"
done
echo "config instalada de $RAIZ/CLAUDE em $H/.claude"
# skill externa sem licença no repo de origem: baixa direto da fonte a cada instalação (não fica no git)
if [ ! -f "$K/image-to-html/SKILL.md" ]; then
  T=$(mktemp -d) && git clone -q --depth 1 https://github.com/DEFRA/claude-legacy-reveng-plugin "$T/defra" 2>/dev/null \
    && mkdir -p "$K/image-to-html" && cp -r "$T/defra/skills/image-to-html/." "$K/image-to-html/" && echo "image-to-html (DEFRA) instalada"
  rm -rf "$T"
fi
