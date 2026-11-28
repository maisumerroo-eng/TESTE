# Caneca Doce Vício (modo Higgsfield, N1)

Status (2026-11-28, versão 2): **a caneca virou o hero inteiro (metade direita), em "foto 3D"**: `site/img/caneca-3d.webp` (cor, 1104x1400, alfa) + `caneca-3d-profundidade.webp` num shader WebGL (mouse, giroscópio, balanço parado, vapor em canvas). As fotos de Natal saíram do hero (seguem na galeria). Versão 1, substituída: **modo vídeo** (`CANECA = "video"`). Foto: Runway Nano Banana Pro (`referencias/caneca/runway-2.png`, escolhida contra runway-1 e krea-1). Vídeo: Wan 2.2 grátis no Hugging Face (`referencias/caneca/wan22.mp4`), recortado com rembg em WebM com alfa (`site/img/caneca.webm` 1,1 MB, `caneca-mobile.webm` 658 KB); foto `caneca.webp` 154 KB para Safari e celular. Higgsfield (abaixo) segue como plano para uma versão 1080p.
Saldo em 2026-11-28: 0,25 crédito. Precisa de cerca de 17 (+ reserva para refazer: 35).

## Orçamento (cotado em 2026-11-28)
| Passo | Modelo | Créditos |
|---|---|---|
| Foto 1:1 2k, qualidade high, logo como referência | gpt_image_2_6 | 2 |
| Vídeo 6 s, 1080p, sem áudio, foto aprovada como start_image | magi_2 | 15 |
| (alternativa top) | seedance_2_5 | 96 |

## Passos quando os créditos entrarem
1. `balance` e confirmar o teto com o usuário.
2. Subir `site/img/logo.png`: `media_upload` → `curl -X PUT` → `media_confirm` (o `media_id` vai em `image_references`).
3. `estimate_image_cost` e gerar a foto (prompt abaixo). Folha de contato: logo certo e legível, sem texto extra, cerâmica sem defeito, fundo creme liso.
4. **GATE do quadro**: o usuário aprova a foto.
5. `estimate_video_cost` (MAGI-2 x Seedance) e o usuário escolhe. Gerar com a foto como `start_image`.
6. **GATE do vídeo**: o usuário assiste e aprova.
7. Encode (receitas-ffmpeg / modo Higgsfield):
   - `img/caneca.mp4`: 1024x1024, H.264 yuv420p, CRF 20, GOP 8, sem áudio, `+faststart`
   - `img/caneca-mobile.mp4`: 720x720, CRF 23, GOP 4
   - `img/caneca.jpg`: a foto aprovada em 1024x1024, JPEG q85
8. No script: `const CANECA = true;`. Rodar `qa.mjs`, ver a caneca no hero em 1440 e 390, commit.

## Prompt da foto (gpt_image_2_6, 1:1, 2k, quality high, logo em image_references)
```
Premium product photograph of a glossy cream ceramic mug with the logo from the reference image printed once on its side in warm brown, the mug turned slightly toward the camera at a three-quarter angle. It is filled with rich hot chocolate topped with a soft swirl of whipped cream, cocoa dust and one cinnamon stick; a thin wisp of steam begins to rise. The mug is centered and whole, with generous margin above and below. Seamless flat warm cream background (#F7F1E6) filling the frame edge to edge, soft diffused light from the upper left, a gentle contact shadow under the mug, no table edge, no props. Photorealistic, crisp ceramic glaze, 1:1. No other text, no other logos, no lettering anywhere except the provided logo.
```

## Prompt do vídeo (start_image = foto aprovada, 1:1, 6 s, 1080p, áudio off)
```
One continuous shot, no cuts. The camera slowly orbits about twenty degrees around the ceramic mug of hot chocolate while drifting gently closer. Steam rises and curls from the drink, the whipped cream softly settles, a few flakes of cocoa drift down. The mug stays centered and whole, the logo stays sharp and unchanged. The background stays the same flat warm cream, locked exposure and white balance, no flicker, slow steady motion only. The shot ends at rest: the mug slightly closer, steam in a soft swirl, logo facing the camera. No text or lettering anywhere except the existing logo.
```

Desvio consciente do contrato de filmagem: fundo creme em vez de escuro, porque a caneca é um objeto de canto sobre a página creme; o CSS usa `multiply` + máscara radial para sumir com a caixa do vídeo.
