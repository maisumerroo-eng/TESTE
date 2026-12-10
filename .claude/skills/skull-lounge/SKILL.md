---
name: skull-lounge
description: Tudo de conteúdo da SKULL Lounge & Nightclub (Goiânia) - fatos da festa, voz, copy sem vício de IA, identidade preto+dourado, mascote caveira, e o método de edição de memes/reels sem IA de vídeo paga (quebra cômica em P&B, punch zoom, câmera de story falsa, jaw-flap). Use para qualquer post, reels, story, meme, legenda ou vídeo da SKULL.
---

# SKULL Lounge & Nightclub

## Fatos (nunca inventar além disso)
- SKULL - Lounge & Nightclub. "A festa mais insana do ano".
- Sexta 11/12, Espaço Terraço, Goiânia (terraço com vista pra cidade). @skull.lounge
- Masc R$ 40 / Fem R$ 20. skullingresso.vercel.app (QR na hora) ou com ADM. Sem devolução.
- Estrutura: terraço aberto, área coberta, bar com balcão de granito, som residencial (caixa LED), lounge.
- Regras: sem arma branca/fogo, sem torcida organizada, sem nome na lista não entra.
- Lista free feminina ENCERRADA (61 nomes). Não pedir pra chamar no direct.
- Preço, open bar, atração, horário não confirmados = perguntar ou deixar genérico.

## Copy
- Goianiense de 20-30 indo pra balada: "rolê", "bora", "pancadão". Frase curta, ritmo de fala.
- Proibido: "não é só X, é Y", "prepare-se", "mergulhe", "eleve", "jornada", "experiência única", tríades, travessão, emoji demais (máx 1 por linha), hashtag no meio.
- Gancho na 1ª linha / 1º segundo. Específico vence genérico.
- Sem letra de música como legenda.
- Palavrão liberado quando o usuário pede ("pra caralho").
- Revisar com `humanizer`.
- SEMPRE entregar: legenda pronta + dicas pro story (enquete, contagem regressiva 11/12, figurinha de link do ingresso).
- WhatsApp "SKULL // GYN": muito emoji, título CAIXA ALTA entre emojis, blocos curtos, urgência, preço+site no fim.

## Identidade
- Preto + dourado (#ffe9a8 → #ffb52e → #e07a00). Logo caveira geométrica. Assets em `skull/assets/`.
- Texto de vídeo: Anton caixa alta, branco com borda preta 7px; palavra-chave em dourado #ffb52e na 2ª linha.
- Premium: Cormorant Garamond itálico + caixa alta espaçada.
- Fotos sem cara de IA: granulado, luz real, imperfeição.

## Mascote caveira
- Esqueleto 3D realista: óculos escuros, camiseta preta larga, corrente dourada grossa (copo preto com caveira opcional).
- Personalidade: gente boa, folgadão, carismático, nunca terror.
- VOZ: grossona, caveirona, "rawwr", fala rápida e simpática.
  - ID oficial `Wa5HpFyvnM1HkOJSn5d6` não existe na conta atual da ElevenLabs. Fallback: "Wesley - Documentários" (`ZgWGwzMsJ3WrDwnUZrDQ`), eleven_v4, tags `[confident, fast, playful]`, `[laughs]`.
  - Engrossar local (grátis, mantém o tempo e o lipsync): `asetrate=44100*0.80,aresample=44100,atempo=1.25,bass=g=6:f=110,acrusher=bits=12:mix=0.15,aecho=0.8:0.5:18:0.15`.
- Imagem: ElevenLabs edit `gpt-image-2.5-sunburst` com referência (~760-900 créditos em 2K). SEMPRE setar aspect_ratio (default é 16:9 = zoom enorme depois). Prompt: mesma cena/pose/ângulo da referência, "wider framing", "phone front-camera look, slight grain, no text".

## Linguajar dos personagens
- Caveira: bandidão de quebrada, gente boa mas noia. Gírias: "menor", "parceiro", "tá ligado", "ih, olha isso aí", "que porra é essa", "mlk", "cê vai apanhar", "próximo". Fala arrastada, segura, debochada, olhando de lado.
- Vilão cômico padrão: playboy loirinho engomadinho (polo rosa, suéter nas costas, óculos na testa, franja lambida), voz fininha mimada: "gente", "amigo", "sabe quem é meu pai?", "nunca paguei pra entrar em festa". Sempre ridicularizado, perde no final.
- Pancadaria só pastelão de desenho (ossos voando, crânio quicando), nunca sangue ou realista.

## Ética
- Não clonar voz de artista real nem gerar ele falando. Só a caveira fala a linha da SKULL. Meme com clipe dele pode, cortando antes da parte que não serve.

## Formato
- Feed: retrato 4:5, 1080x1350. Story/reels: 9:16, 1080x1920.
- Export Insta: libx264 high, crf 18, yuv420p, 30fps, AAC 192k 48kHz, `loudnorm=I=-14:TP=-1.5`, `-movflags +faststart`.
- 12-16s pra meme. Sem beat/scratch bizarro no fundo: áudio = fala original + narração. Música o usuário escolhe no app (volume ~10%).

## Fórmula do meme "troca de lugar" (validada)
1. **Clipe real** (~3s): limpar UI do TikTok com crop; título simples em cima (ex: "MC POZE"); legenda da fala embaixo. Desacelerar imperceptível: `setpts=PTS/0.88` + `atempo=0.88` + `minterpolate=fps=30:mi_mode=blend`.
   - Upscale IA local: OpenCV `dnn_superres` FSRCNN_x4 (opencv-contrib < 5; EDSR é ~26s/frame, inviável). Depois lanczos + `unsharp`.
2. **Quebra cômica** (0,8s): congela o último frame em PRETO E BRANCO (`hue=s=0`), vinheta, granulado forte (`noise=alls=18`), zoompan punch-in 1→1.5, texto dourado "PERAÍ..." SÓ quando há virada real (ex: troca de lugar). Fora disso, quebra muda: close P&B da caveira encarando, mandíbula travada, silêncio ou grilo, sem texto. Nunca ruído.
3. **Troca** (punch): corta pra caveira no MESMO lugar e pose, começando colada (punch-out em 0,22s), como se tivesse trocado de lugar.
4. **Câmera de story falsa**: foto 3:4 2K → transform afim por frame: afasta devagar (ease), pan/giro mostrando o lugar, tremida de mão (soma de senos 1-13Hz, ±12px), rotação ±1,6°, solavanco no início. Nunca letterbox.
5. **Jaw-flap**: máscara poligonal da mandíbula (blur 3-4), desloca dy = -14 + 34·env (envelope RMS da voz, decaimento 0.55), buraco escuro (30,22,18) só ENTRE os dentes. Legenda sincronizada pelos timestamps de palavra da ElevenLabs.
6. **Card final** (2,6s): logo + "SEXTA 11.12" + "ESPAÇO TERRAÇO · GOIÂNIA".

## 12 conceitos de motion sem IA (régua do motion-ads-pinguim, adaptada)
Dar nota antes de entregar. Mínimo 10/12.
1. **Marca real**: preto+dourado, logo caveira, Anton/Cormorant. Nada inventado.
2. **Copy real**: fatos da festa, data, preço, site. Zero frase genérica.
3. **Conteúdo real na tela**: link de ingresso, nome do lugar, preço de verdade, nada de placeholder.
4. **Personagem**: a caveira atravessa o vídeo com personalidade.
5. **Foto/vídeo real**: pelo menos 1 asset real (clipe, foto do espaço).
6. **Câmera viva**: começa no detalhe e abre; zoom-through, parallax, mão tremendo.
7. **Camadas simultâneas**: 2-4 coisas se movendo juntas (câmera + boca + legenda + granulado).
8. **Transição por forma/ação**: punch, troca de lugar, morph; não só fade.
9. **Elemento gráfico da marca**: caveira geométrica/gradiente dourado animando.
10. **Microinterações**: palavra-chave pulando em dourado, contador, check, notificação.
11. **Ritmo**: < 15% de quadros parados, nada estático > 0,5s.
12. **Densidade**: um micro-beat a cada ~1s, cada um entrega 1 coisa (gancho, quebra, troca, fala, CTA).

Motion sem IA = ffmpeg + PIL/numpy (ou HTML + `motion.js` do motion-ads-pinguim). IA só pra foto/voz.

## Bloqueios conhecidos (dez/2026)
- Vídeo IA (Runway, KREA, ElevenLabs video/lipsync, Higgsfield) = plano pago/sem crédito. Não travar: fazer local.
- Canva IA no limite até 1/1. Download direto de TikTok/YouTube bloqueado: pedir o arquivo.
- OpenCV 5 não lê modelos .pb: instalar `opencv-contrib-python-headless<5`.

## Fechamento
Mandar arquivo (SendUserFile) + legenda + dicas pro story; commit e push no branch.

## Regras novas (usuário)
- Caveira OFICIAL = a 3D do meme do Poze (`skull/assets/caveira_quarto_poze_34.png`). Usar sempre como referência.
- Tudo que gerar no Canva (vídeo/imagem): baixar e guardar em `skull/canva/` + commit.
- Antes de vídeo, gerar exemplos de cena em qualquer motor de imagem (terraço, caveira dançando, etc).
- Nunca retratar artista real (ex: MC Jacaré); só "passinho no estilo funk" pela caveira.
- Dublagem sobre vídeo IA: medir janela de fala original (RMS banda 250-3500Hz), voz ElevenLabs entra no início da janela; atempo até 1.2 e o resto desacelerando o trecho do vídeo (setpts). Tela de celular: rastrear tela clara (OpenCV, HSV V>175 S<70, minAreaRect) e warpPerspective da arte, preservando dedos.

## Regra fixa de edição (usuário)
- TODO vídeo passa pela edição desta skill antes de entregar: punch zoom em cada corte, câmera de mão tremendo (mais forte na briga), granulado, vinheta, flash no impacto, ritmo sem pausa morta. Nunca entregar só montagem + voz.
- Áudio original do Canva com fala = ZERADO. Só voz ElevenLabs + SFX. Cada fala aparece UMA vez (nunca repetir frase em duas janelas de boca); escolher a janela mais sincronizada.
- Auditoria final obrigatória antes de enviar: assistir a sequência inteira em ordem e checar se a história faz sentido (motivo -> reação -> consequência), se nenhuma fala repete, se a voz final está audível acima do fundo.

## Câmera = emoção (aprendido de reel de referência)
Vídeo fica barato quando a câmera mexe sem motivo. Cada movimento passa um sentimento:
- Push in: agora importa (fala-chave, revelação).
- Pull out: solidão / consequência (moleque barrado, sozinho na porta).
- Crane up: o mundo é maior (abrir no terraço com a cidade).
- Track: vem comigo (seguir a caveira entrando na festa).
- Orbit: você é o herói (caveira em pose, entrada triunfal).
- Handheld: tem algo errado (briga, tensão, treta).
- Dolly zoom: o chão sumiu (choque, "pix agendado pra 2031").
Regra: movimento mais forte = sentimento mais forte. Escolher o movimento pelo sentimento da cena, nunca tremida/zoom aleatório.
Formato do reel: gancho-pergunta de dor ("por que meu vídeo parece barato?") + demonstração rápida (1 movimento a cada ~3,5s) + resumo + CTA de comentário com palavra-chave.
