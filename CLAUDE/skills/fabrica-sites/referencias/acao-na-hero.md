# Ação na hero: estrutura, números e testes

A ação é o momento assinatura (construtora corta a fita no botão; Doce Vício, a caneca que responde ao dedo). Motivo e limite: `board-para-codigo-3d.md` D. Movimento reduzido e estado sem JS: `qualidade.md`.

## 1. Função pura do tempo e máquina de estados (E01)
- Escreva cada beat como `pose(t_ms)` pura, sem encadear tweens. Um relógio mestre; o mesmo código serve ao site, ao QA (congelar quadros) e ao vídeo.
- Estados: `parado > antecipação > ação > assentar`. Um toque = um beat; o botão ignora clique enquanto ocupado. Cada execução cancela a anterior em vez de empilhar.
- Se a ação se arrasta (puxar a fita, girar o objeto com o dedo), a parte do dedo é mola interrompível com velocidade de soltura e borda elástica (`modos/fluido.md`); o beat de clique continua `pose(t)`.
- Repetição depois de pronta: pula a antecipação, e a peça volta (a fita reaparece).

## 2. Números a 50% de intensidade (E02)
- Antecipação: 5 a 15% do movimento principal, 150 a 400 ms, em direção oposta.
- Impacto: acelera para dentro do contato (potência 2,6 a 3,2), nunca ease-out. Golpe de 1 a 3 quadros: flash com opacidade máxima 0,85 caindo em 40 a 90 ms, tremor curto.
- Vibração opcional no impacto, no mesmo quadro do visual: `navigator.vibrate?.(10)`.
- Sobra (follow-through) de 60 a 150 ms. Atraso por peça de 0 a 150 ms, amplitude ±30%, semente fixa (o vídeo repete igual).

## 3. Laço de convite sem cansar (E04)
- Balanço "quando parado" e dica de clique (tesoura que treme, selo que pulsa): esperam cerca de 2,5 s, repetem a cada uns 6 s, param enquanto a pessoa interage, só voltam depois do reset, pausam fora da tela (IntersectionObserver).
- Nada ocupando a viewport inteira nem oscilando perto de 0,2 Hz (1 ciclo a cada 5 s).

## 4. Estado estático e relógio de segurança (E18)
- Classe `mo-js` no `<head>`; `setTimeout` de uns 2,5 s marca `mo-safe`, que mostra o estado final se o módulo falhar. Entrada da hero com guarda de uns 700 ms (palavra nunca fica escondida esperando JS).
- Giroscópio: no iOS só funciona depois de `DeviceOrientationEvent.requestPermission()` chamado dentro de um toque (ex. primeiro toque na hero); sem permissão, segue no mouse/dedo. Android e desktop não pedem.
- Cada momento tem versão fixa para celular e para movimento reduzido; pode rodar leve no celular quando for só transform, clip ou cor.

## 5. Congelar em qualquer instante (E05)
- Relógio mestre exposto: `?t=0.8` pausa e posiciona naquele instante; `window.__ready` avisa o headless. O QA tira 3 quadros (início, impacto, fim) em 1440 e 390 e monta folha de contato, sem depender de tempo real nem de rolagem suave.

## 6. WebGL em headless (E06)
- Chromium com swiftshader e relógio falso (`performance.now` e `requestAnimationFrame` controlados). Confira: câmera finita começando em 0x0; `renderer.info.programs` não muda depois da primeira ação (o pré-aquecimento funcionou); pior quadro do momento forte no máximo 1,5x a média. O tempo do swiftshader não diz nada de GPU; a contagem de compilação diz.

## 7. Ficha: 4 testes de estado (E03)
Clicar duas vezes seguidas; clicar no meio da animação; sair e voltar à seção; repetir depois de pronta. Entram em `templates/ficha-da-parte.md` como linha de teste.
