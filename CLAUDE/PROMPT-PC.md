# Prompts prontos

Copie, cole e vá aceitando as permissões.

## 1. Instalar no PC (uma vez, no Claude Code do computador)

```
Instala minha configuração global a partir do repo github.com/maisumerroo-eng/TESTE
(branch main; se não tiver CLAUDE lá, use ccr-4b87f5f9-alfe85):
1. Faça backup do meu ~/.claude/CLAUDE.md atual em ~/.claude/backups/.
2. Copie CLAUDE/CLAUDE.md para ~/.claude/CLAUDE.md.
3. Copie CLAUDE/skills/* para ~/.claude/skills/.
4. Copie CLAUDE/agents/*.md para ~/.claude/agents/.
4b. Ligue a memória: ln -s <pasta do repo>/CLAUDE/memoria ~/.claude/memoria (Windows: mklink /J).
5. Apague de ~/.claude/skills, se existirem: operacao-site, site-hibrido-ia, regras-sites,
   site-de-10k, site-sem-cara-de-ia, token-optimizer, megacave, write-swift, animate-expo,
   ask-sonner, pick-ui-library, ask-emil, animation-vocabulary, gestures, prototype,
   learn-taste, find-animation-opportunities, improve-animations, remove-animations, choreograph.
6. Confira e me mostre um checklist: node, ffmpeg (instale com winget ou brew se faltar),
   Python com Pillow, Playwright com Chromium, e o conector Higgsfield respondendo (mostre meu saldo).
7. Rode o qa.mjs da fabrica-sites no site projetos/bravo do repo para provar que está tudo funcionando.
```

## 2. Site novo (sempre que for fazer um)

```
/fabrica-sites
Cliente: <nome do negócio>, <tipo: loja, restaurante, clínica...>, em <cidade>.
O que vende: <produtos ou serviços>.
Ação principal: <WhatsApp 55..., agendar, comprar>.
Material: <tenho fotos em referencias/ | marca inventada | sem fotos>.
Referência: <URL ou print anexado | nenhuma>.
Modo: <Híbrido | Higgsfield com <produto> no hero | Image to HTML com o print anexado | você decide>.
Teto de créditos Higgsfield: <número>.
```

Exemplo do caso da caneca:
```
/fabrica-sites
Cliente: Torra Fina, cafeteria artesanal em Goiânia. Vende café especial e canecas de cerâmica.
Ação: pedir no WhatsApp <número real com 55 e DDD>.
Material: sem fotos. Modo: Higgsfield, caneca de cerâmica em alta resolução revelada no scroll, com vapor.
Teto de créditos: 80.
```

## 3. Na nuvem (claude.ai/code), uma vez

```
Proponha a atualização do setup do ambiente Default que lê a config da pasta CLAUDE/ do repo TESTE
(checkout da sessão primeiro, GitHub de reserva), liga ~/.claude/memoria em CLAUDE/memoria e instala
só as 7 skills do Emil (ver CLAUDE/AUDITORIA-SKILLS.md). Eu vou aprovar.
```
Até aprovar: sessão nova começa com a config antiga; no repo TESTE eu pergunto se rodo `sh CLAUDE/instalar.sh`.

## 4. No claude.ai (Configurações › Capacidades › Skills), à mão
- **Apague** `site-de-10k` e `site-sem-cara-de-ia`: foram unidas na `fabrica-sites` (com as referências da 10k dentro).
- **Não suba** os zips dessas duas que mandei antes: ficaram obsoletos.
- `memoria-projetos`: suba o zip novo (fonte em `CLAUDE/claude-ai/memoria-projetos/`); a memória mora em `CLAUDE/memoria/` deste repo.
