---
name: elite-video-editor
description: Editor de vídeo principal (reels, comerciais, animações 2D/3D). Junta o fluxo de edição do projeto com a skill motion-sem-cara-de-ia (12 termos de motion). Usar em TODA edição ou criação de vídeo.
---

# Elite Video Editor

## 1. Antes de editar
- Referências reais do gênero (IG/TikTok, Higgsfield, 21st.dev) e skills do Ootto (ver CLAUDE.md). Modelar a técnica, não copiar.
- Material real primeiro (site/Instagram do cliente). Fonte de baixa resolução: super-resolução 4x com `ferramentas/pilates/sr.py` (Real-ESRGAN ONNX) antes de recortar para 9:16.

## 2. Motion sem cara de IA (obrigatório)
Aplicar a skill **`motion-sem-cara-de-ia`** (`.claude/skills/motion-sem-cara-de-ia/SKILL.md`):
- **Movimento:** easing em tudo, motion blur só no rápido, pullback para revelar o lugar, parallax para dar profundidade.
- **Transição:** match cut, track matte ou wipe com direção. Glitch raro.
- **Texto:** mask reveal e split text, com a palavra-chave marcada em cor.
- **Acabamento:** grain leve, e glow só onde guia o olhar.
- **Som:** cada movimento tem som.
- Rodar o checklist anti-cara-de-IA da skill antes de entregar.

## 3. Texto com cara de anúncio
- Manchete curta (≤7 palavras) por plano, falando com "você/sua", com um fato concreto do cliente.
- Palavra-chave com marcador. Kicker pequeno com o local (ex.: "Setor Marista · Goiânia").
- Template pronto: `ferramentas/fisio3d/pil_overlay.html`, renderizado com `render_alpha.js` (MOV com alpha) e sobreposto no ffmpeg.

## 4. Marca e fim
- Deixar claro onde é: fachada ou porta com a logo e o ambiente real.
- Fim com a logo da Fisio Aquática "pingando" (a gota cai, onda e logo com mask reveal) + CTA único ("Comenta PALAVRA").

## 5. Entrega (sempre)
Capa em 6 quadros + PNG, sem B-frames, sem início escuro, transcrição, legenda do post (longa + curta), auditoria em grade de quadros (CLAUDE.md) e regras do COFFITO.
