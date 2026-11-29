# Vídeo de apresentação narrado (explica o site para o cliente)

Para que serve: mostrar ao dono do negócio, em 60 a 100 s, por que cada parte da página vende. Site gravado de verdade, com zoom, foco escurecido, círculos desenhados à mão e legenda por estratégia. Zero crédito de vídeo; só a voz gasta (cerca de 1 crédito por caractere no ElevenLabs).

## Quando
Sempre que o usuário disser que o projeto está pronto (gatilho no `SKILL.md`). Entregar 2 arquivos: 16:9 (desktop + cena do celular em moldura) e 9:16 (só o celular, página real rolando, mesma voz).

## Roteiro (`docs/video-roteiro.md`)
- 1 cena = 1 estratégia: `fala | o que aparece | legenda`. Ordem: gancho, ponto focal, título, cor da ação, quebra de objeção e prazo, vitrine, cardápio/busca, página do produto, botão fixo, celular, fechamento (atenção, desejo, confiança, pedido).
- Explicar o porquê sem número de conversão inventado ("o que é diferente é o que a gente lembra"), só fatos do site.
- Tom de vendedor: frases curtas, segunda pessoa ("repara", "olha o vermelho"), uma exclamação por cena no máximo, MAIÚSCULA em 1 palavra para ênfase, reticências para respirar.

## Voz (ElevenLabs pelo conector MCP)
- Modelo `eleven_v4` (aceita marcações de emoção em inglês: `[excited]` no gancho e na vitrine, `[warmly]` na explicação, `[confident]` no prazo e no fechamento). A marcação vale até a próxima: troque só onde muda o tom.
- Voz: confiante, próxima, com energia (Paulo Rovéglia, Betina comercial). Calma e "explicativa" (Caio no multilingual_v2) foi rejeitada como desanimada.
- `generations_count: 1`. Números como se escreve ("50%", "das 8h às 20h") no v4.
- O link do áudio expira em poucas horas: baixe na hora.

## Sincronia (o que faz parecer editado)
1. `scripts/video/cues.py narra.mp3 > cues.js`: Whisper tiny local dá o tempo de cada palavra; define início de cena e marcas (`olho`, `selo`, `nutella`...). O tiny erra palavras ("selo" vira "cêma"): confira o dump e corrija à mão.
2. Palco `stage.html` 1280x720 (modelo em `projetos/docevicio-natal/docs/video/`): site em iframe 1440x810 escalado; segunda página (ex. `/cardapio`) em outro iframe pré-carregado e troca por opacidade; celular numa moldura com iframe 390. Cada cena usa `at(ms)` para disparar o círculo na palavra.
3. Versão 9:16: palco 720x1280 com o celular grande no centro (iframe 390 escalado), legenda no topo, mesmos `cues`.
4. `scripts/video/grava.js <porta>`: CDP screencast JPEG q90 em tempo real. `scripts/video/monta.py saida.mp4`: concat com a duração real de cada quadro + narração, H.264 CRF 20.
5. Conferir em folha de contato (10 a 14 quadros nos momentos-chave), corrigir e regravar (cerca de 3 min por passada).

## Regravar só um trecho
Gere só as falas novas e emende o áudio com `ffmpeg atrim/concat` nos limites das pausas (Whisper mostra onde). As cenas não mexidas continuam iguais; ajuste `DUR` e as marcas.

## Pegadinhas
- `html{scroll-behavior:smooth}` do site atrasa o `scrollTo` do palco: desligue no início (`scrollBehavior="auto"`).
- Clique em categoria que rola a página move tudo: meça posições depois do clique.
- Nome global igual a um `id` da página (`window.fim`) devolve o elemento.
