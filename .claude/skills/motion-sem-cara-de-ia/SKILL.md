---
name: motion-sem-cara-de-ia
description: 12 termos de motion para tirar a "cara de IA" de animações, reels e comerciais (easing, motion blur, pullback, parallax, match cut, track matte, wipe, glitch, mask reveal, split text, grain, glow) e como aplicar no nosso pipeline (ffmpeg / HTML+Playwright). Usar em toda edição de vídeo, animação 2D/3D e texto na tela.
---

# Motion sem cara de IA

Fonte: reel de referência enviado pela cliente (instagram.com/reel/DggPeBNuHo_). Modelar a técnica, não copiar o vídeo.
Ideia central: estilo próprio é detalhe somado a detalhe, e o som assina cada movimento.

## Movimento
1. **Easing.** Acelera e freia, como coisa real. Nada linear: usar smoothstep/easeInOut em zoom, pan, entrada de texto e câmera. ffmpeg: `x='x0+dx*(3*(t/D)^2-2*(t/D)^3)'`.
2. **Motion blur.** O borrão que entrega a velocidade. Aparece em whip pan, objeto rápido ou texto voando. ffmpeg: `tmix=frames=3` só no trecho rápido. HTML: duplicar o elemento com opacidade e deslocamento.
3. **Pullback.** A câmera sai do detalhe e mostra tudo. Abrir no close (rosto, aparelho) e afastar até o ambiente: revela o lugar (ex.: estúdio da Fisio Aquática).
4. **Parallax.** Cada camada num ritmo diferente, e daí nasce a profundidade. Fundo devagar, meio normal, texto/frente mais rápido. Em foto parada: recortar a pessoa (rembg) e mover separado do fundo.

## Transição
5. **Match cut.** A forma atravessa o corte: círculo vira bola, barra vira aparelho, gesto continua no plano seguinte.
6. **Track matte.** A letra vira janela: o vídeo aparece por dentro do texto grande.
7. **Wipe.** Uma cena varre a outra, com direção e easing (não o fade padrão de template).
8. **Glitch.** A imagem quebra e vira. Usar pouco: 2 a 4 quadros num corte seco de virada.

## Texto
9. **Mask reveal.** A palavra sobe de trás de uma linha (máscara/clip). Nada de texto surgindo com fade simples.
10. **Split text.** Solta palavra por palavra no tempo da fala, com a palavra-chave destacada em cor.

## Acabamento
11. **Grain.** Tira o plástico do digital. Granulação leve no final: ffmpeg `noise=alls=5:allf=t`.
12. **Glow.** Mostra onde olhar. Brilho só no elemento-chave, nunca na tela toda. Atenção: a cliente da lash não quer glow no resultado (cor natural); para ela, usar só em UI/texto.

## Som
- Cada movimento tem som: whoosh no wipe/pullback, tick no split text, impacto no match cut, glitch sonoro no glitch.

## Checklist anti-cara-de-IA (rodar antes de entregar)
- [ ] Nenhum movimento linear; tudo com easing.
- [ ] Texto entra com mask reveal ou split text, sem caixa padrão de template.
- [ ] Pelo menos uma transição com intenção (match cut, wipe ou track matte), não só dissolve.
- [ ] Grain leve aplicado; glow só onde guia o olhar.
- [ ] Som em cada movimento importante.
- [ ] Profundidade (parallax/pullback) em vez de imagem chapada.
