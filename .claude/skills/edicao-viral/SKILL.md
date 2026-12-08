---
name: edicao-viral
description: Edição de vídeo viral (Reels/TikTok/Shorts) e escolha de modelo de vídeo IA para os vídeos da SKULL. Use quando o pedido for "editar vídeo", "deixar viral", "momento cômico preto e branco", "freeze frame", "zoom punch", "glitch", "vinheta", "speed ramp", "legenda dinâmica", "qual IA de vídeo usar", "trocar personagem", "lipsync", "motion control".
---

# Edição viral SKULL

Pesquisa feita em 08/12/2026. Números de retenção vêm quase todos de blogs de ferramenta (CapCut, Opus, Kapwing etc.). Use como ponto de partida, não como lei. Preços mudam rápido: confirmar antes de gastar crédito.

## 1. Escolher o modelo de vídeo IA

| Precisa de | Modelo | Por quê / custo aprox. |
|---|---|---|
| Movimento/dança copiando vídeo de referência (motion control) | **Kling 3.0 / Kling MC** (direto ou via Higgsfield) | Melhor física de corpo. Kling Pro ~US$0,31/s; Higgsfield ~7 créditos/5s 720p |
| Trocar personagem num vídeo existente ("vira a caveira") | **Seedance 2.5** (edit: "replace X with Y", diz o que NÃO muda) / Higgsfield Cameo / Runway Aleph | Seedance aceita até ~50 referências e segura consistência |
| Caveira falando (lipsync) | **Kling Avatar / OmniHuman 1.5 / sync.so** | Kling Avatar e sync.so lidam bem com personagem não humano. Kling LipSync ~US$0,14/10s |
| Diálogo + áudio nativo | **Veo 3.1** | Melhor fala/ambiente gerado junto |
| Atuar com o próprio corpo e virar personagem | **Runway Act-Two** | 5 créditos/s |
| Muito clipe rápido e barato (b-roll de balada) | **Hailuo 2.3** | Rápido, barato, sem motion control |
| Clipe com a caveira de referência sem pagar | **Canva create-video (h3max)** | 5-15s, aceita imagem de apresentador. Asset ID expira: reenviar imagem |

Regra de prompt (Seedance/Kling): escopo + A→B + o que fica igual. Ex.: "Replace the man with the 3D skeleton from ref 1 (black sunglasses, black oversized tee, gold chain). Keep camera, lighting, background and dance moves unchanged."

## 2. Estrutura que segura gente

- **0-1,5s gancho**: movimento + texto na tela já no 1º frame. Nada de logo parado abrindo.
- **até 3s**: o gancho se resolve ou vira pergunta.
- **3-10s contexto, depois entrega**. Em vídeo >20s, um "re-gancho" (mudança forte) por volta de 15s.
- **Mudar algo a cada 1,5-3s**: corte, zoom, texto, b-roll. Bater cortes na batida.
- **Legenda queimada sempre** (muita gente vê sem som). Só texto da festa, NUNCA letra de música (pedido do usuário).
- **Final que volta pro começo** (loop) ajuda replay.

## 3. Vocabulário de efeitos (quando usar)

| Efeito | Quando | Duração |
|---|---|---|
| **Freeze + P&B cômico** ("record scratch, yep that's me") | Momento vergonha/zoeira, alguém pagando mico, plot twist | 0,5-1,5s congelado + som de disco arranhando |
| **Zoom punch** | Palavra-chave, batida forte, reação | scale 110-115% em 2-4 frames |
| **Flash branco** | Corte no drop, troca de cena | 0,08-0,15s |
| **Whip pan** | Transição entre lugares (rua → balada) | esconde o corte no blur |
| **Speed ramp / velocity** | Dança, chegada, brinde; desacelera antes do drop e acelera nele | usar pouco |
| **Glitch RGB** | Revelação, mistério (caça à caveira), troca de cena tensa | 0,1-0,25s |
| **Vinheta** | Sempre leve; forte no P&B cômico | — |
| **Shake** | Impacto do drop | 0,1-0,2s |
| **Grão de filme** | Cara premium sem "cara de IA" | sempre leve |

Som: whoosh na transição, impacto/boom no zoom punch, riser antes do drop, disco arranhando no freeze. Não repetir o MESMO whoosh em todo corte (cara de template). Efeito sempre abaixo da voz.

## 4. Formatos que cabem na SKULL

- **POV**: "POV: você chegou no terraço às 23h" → câmera subjetiva + corte no drop.
- **Antes/depois**: em casa arrumando → apaga a luz → acende na festa (luz/strobe como corte).
- **Chamada da caveira**: mascote falando rápido (voz ElevenLabs Wa5HpFyvnM1HkOJSn5d6) + legenda dinâmica palavra a palavra.
- **Momento cômico**: cena normal → freeze P&B + vinheta + texto tipo "ELE ACHOU QUE IA SEM NOME NA LISTA" → volta colorido no drop.
- **Funk/velocity**: cortes no bumbo, zoom punch em toda caixa, flash no drop.
- **Caça à caveira / teaser**: glitch + círculo vermelho + "ACHOU?".

Fechar com cartão: logo, SEXTA 11.12, ESPAÇO TERRAÇO • GOIÂNIA (ingresso só se o post for de venda).

## 5. Receitas ffmpeg

Base 9:16: `scale=-2:1920,crop=1080:1920` (não `scale=1080:-2` + crop, quebra com 768x1344).

**Freeze P&B cômico** (congela em T=4.2 por 1.2s, P&B + vinheta + contraste):
```bash
ffmpeg -i in.mp4 -filter_complex "
[0:v]trim=0:4.2,setpts=PTS-STARTPTS[a];
[0:v]trim=4.2:4.24,setpts=PTS-STARTPTS,loop=36:1:0,setpts=N/30/TB,hue=s=0,eq=contrast=1.35:brightness=-0.03,vignette=PI/3.2,noise=alls=18:allf=t[f];
[0:v]trim=4.2,setpts=PTS-STARTPTS[b];
[a][f][b]concat=n=3:v=1[v]" -map "[v]" -an out_v.mp4
```
Depois somar o scratch.wav em 4.2s e baixar a música (volume=0.2) durante o freeze.

**P&B num trecho sem congelar**: `hue=s=0:enable='between(t,4,6)',vignette=PI/3.5:enable='between(t,4,6)'`

**Flash branco no corte**: no clipe que entra, `fade=t=in:st=0:d=0.12:color=white`.

**Zoom punch** (em t=2.0 por 0.25s):
```bash
-vf "scale=w='iw*if(between(t,2,2.25),1.12,1)':h=-2:eval=frame,crop=1080:1920"
```
(ou no canvas: `z*=1+.12*exp(-(t-t0)/.06)`, mais suave)

**Glitch RGB**: `rgbashift=rh=-12:bh=12:enable='between(t,6,6.2)'` + leve `noise=alls=40:enable=...`.

**Speed ramp**: dividir em trechos e `setpts=2.0*PTS` (lento) / `setpts=0.5*PTS` (rápido); áudio com `atempo` ou deixar só a música.

**Shake**: `crop=1040:1850:x='20+15*sin(t*90)':y='35+15*cos(t*77)',scale=1080:1920` com enable no impacto.

**Vinheta + grão premium**: `vignette=PI/4.2,noise=alls=10:allf=t,eq=saturation=1.05`

**Texto estilo SKULL**:
```bash
drawtext=fontfile=Anton-Regular.ttf:text='SEXTA 11.12':fontsize=140:fontcolor=#ffb52e:borderw=10:bordercolor=black:x=(w-tw)/2:y=h*0.72:enable='between(t,1,3)'
```

**Música abaixa quando a caveira fala (ducking)**:
```bash
[music][voz]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=300[m];[m][voz]amix=2[aout]
```

**Tirar marca d'água**: fixa → `delogo=x=..:y=..:w=..:h=..`. Se ela se mexe (TikTok) → OpenCV `matchTemplate` com 2 templates + `cv2.inpaint` frame a frame.

**Detectar batidas** pra cortar no tempo: `librosa.beat.beat_track` → `beat.json` → usar no render canvas.

## 6. Render canvas (o jeito que melhor ficou)

Playwright abre um HTML 1080x1920 com `window.renderFrame(t)` que devolve JPEG; Node captura 30fps e manda pro ffmpeg (`-f image2pipe`). Modelos prontos: `hype.html` (cortes na batida, cut flash, gold grade, pop de texto Anton + Montserrat espaçada) e `caca.html` (glitch RGB por fatias, círculo vermelho, flicker). Peças reutilizáveis:
- `cut flash`: `exp(-st/.045)` com branco quente 45%.
- `pop` de texto: escala `.75→1` com easing back + fade.
- grade dourada: `soft-light` rgba(255,160,50,.22).
- vinheta radial + grão `overlay` 256px rolando.

## 7. Checklist antes de entregar

1. Gancho em 1,5s com movimento + texto?
2. Algo muda a cada ~2s?
3. Legenda legível no celular, fora da área da UI (topo 250px / base 400px)?
4. Nenhuma letra de música na tela, nenhum fato inventado?
5. Marca d'água de terceiro removida?
6. Fecha com data e local?
7. Entregar **legenda pronta** + **dicas pro story**.

## Fontes
aimlapi.com/blog/best-ai-video-generators · techsy.io/en/blog/best-ai-video-models · higgsfield.ai/blog/ai-human-motion-2026 · creatify.ai (Higgsfield vs Kling) · fal.ai/learn/tools/ai-lip-sync-generators · veed.io/learn/best-lipsync-api · docs.byteplus.com seedance-2-5-prompt-guide · runway.com/articles/seedance-2-5-prompt-guide · vortexxcel.com/youtube-shorts-editing-guide · clipcreator.ai/blog/video-editing-effects · biolinky.co/blog/retention-editing-guide · knowyourmeme.com/memes/record-scratch-freeze-frame · kapwing.com (record scratch) · opus.pro/blog/viral-tiktoks-first-3-seconds-2026 · capcut.com/pt-br/help/latest-capcut-editing-trends · fish.audio/blog/using-sound-effects-for-short-form-content · ffmpeg.org (rgbashift) · opus.pro/blog/editing-aesthetics-dominating-short-form-2026
