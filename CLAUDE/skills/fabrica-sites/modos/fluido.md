# Modo Fluido: interação física estilo Apple (camada sobre qualquer modo)

Origem: skill `apple-design` (palestras WWDC "Designing Fluid Interfaces" e "UI Typography"), traduzida para site estático sem build. Não troca o visual do board: muda como as coisas respondem ao dedo e ao mouse.

**Quando**: o usuário pede "estilo Apple", "fluido", "parece app"; ou a parte tem gesto (gaveta do carrinho, sheet de produto, carrossel arrastável, ação na hero que se arrasta, cartão que se joga). Clique simples e entrada da hero continuam com `pose(t)` (`referencias/acao-na-hero.md`); o que o dedo segura usa mola.

Ferramenta: `scripts/fluido/mola.js` (ES module, zero dependência): `mola()`, `projeta()`, `elastico()`, `velocidadeDe()`. Testada: amortecimento 1 assenta sem passar do alvo; reversão no meio mantém velocidade.

## 1. Resposta sem atraso
- Feedback no `pointerdown`, nunca só no clique: `:active { scale: .97; transition: scale 100ms ease-out }`.
- Nada de debounce, timer ou espera no caminho do toque. Durante o arraste a tela acompanha o dedo o tempo todo, não só no fim.

## 2. Arraste 1:1
- Pointer Events + `setPointerCapture`; guarde o ponto onde pegou (nada de pular para o centro).
- Limiar de uns 10 px antes de decidir a direção; depois segue 1:1 (`m.fixar(x)`). Canvas e área arrastável com `touch-action: pan-y` (ou `pan-x`) para não roubar a rolagem.
- Guarde as últimas ~100 ms de `pointermove` para a velocidade de soltura (`velocidadeDe`).

## 3. Interrompível (o principal)
- Nunca trave a entrada durante a transição: pegar a gaveta fechando faz ela seguir o dedo na hora.
- Sempre parta do valor na tela, não do alvo. `mola` faz isso: `m.para(novoAlvo)` mantém posição e velocidade.
- Gesto não usa `transition` nem `@keyframes` CSS (não dá para agarrar no meio). Movimento 2D = uma mola para X e outra para Y.
- Exceção curta: beat de clique de até 1 s da ação na hero pode ignorar clique repetido (`acao-na-hero.md` §1); arrastável nunca.

## 4. Mola em vez de duração
| Interação | Amortecimento | Resposta |
|---|---|---|
| Padrão (menu, painel, mover) | 1,0 | 0,3 a 0,4 |
| Gaveta, sheet | 0,8 | 0,3 |
| Rotação, cartão jogado | 0,8 | 0,4 |
Quique (0,8) só quando o gesto trouxe impulso (arrastou e soltou). Menu que só apareceu não quica.

## 5. Soltura: velocidade e destino projetado
- Ao soltar, a mola começa com a velocidade do dedo: `m.para(alvo, { velocidade })`. Sem emenda visível entre arrastar e animar.
- Escolha o destino pelo ponto projetado, não pelo da soltura: `alvo = maisPerto(x + projeta(v))` (0,998 normal, 0,99 curto). É o que faz o gesto "jogar" a peça. Fórmula `v²/2a` não: use `projeta`.

## 6. Borda elástica
Passou do limite, resiste aos poucos com `elastico(passou, tamanho)`; parada seca parece travado. Ao soltar, mola de volta.

## 7. Consistência espacial
- Entra e sai pelo mesmo caminho (gaveta da direita fecha para a direita).
- Menu, popover e sheet nascem do botão que os abriu: `transform-origin` no gatilho.
- O meio do movimento aponta para o destino (cresce em direção ao dedo), não interpola cego.

## 8. Material e profundidade
- Barra e sheet em vidro: `background` semitransparente + `backdrop-filter: blur(20px) saturate(180%)` + borda de cima clara (luz batendo). Conteúdo rola por baixo.
- Nunca vidro claro sobre vidro claro. Superfície maior = blur e sombra mais fortes.
- Foco com escurecimento (modal com scrim, fundo recua); painel paralelo sem scrim.
- Texto sobre vidro: mais contraste, peso um pouco maior, +0,01em de espaçamento; cor fica em camada sólida.
- Borda de rolagem com degradê ou máscara só onde a barra flutua sobre conteúdo, em vez de linha de 1 px.
- Vidro entra materializando (blur e escala juntos), não só fade.

## 9. Som e vibração (opcional)
Causa clara, mesmo quadro do visual, só em momento que vale (encaixe, sucesso, corte da fita). `navigator.vibrate?.(10)` no impacto (Android; iOS ignora). Excesso ensina a ignorar.

## 10. Acessibilidade
- Movimento reduzido: troque mola e deslize por fade curto (`m.fixar(alvo)` + opacidade), sem quique. Regras gerais em `qualidade.md` › Movimento reduzido.
- `prefers-reduced-transparency: reduce`: vidro vira sólido, sem blur. `prefers-contrast: more`: fundo quase sólido e borda marcada.
- Objeto grande em movimento fica semitransparente na viagem; nada de fundo inteiro se mexendo nem oscilação perto de 0,2 Hz.

## 11. Teste (entra no teste de pronto da ficha)
Arraste lento e rápido, solte no meio, agarre de novo no meio da volta, puxe além da borda, troque de direção; 1440 com mouse e 390 com toque. Toque e visual no mesmo quadro. Reveja em câmera lenta (DevTools › Animations a 10%).
