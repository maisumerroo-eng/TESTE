# Hero idêntico ao board: base editada, estados alinhados, peças recortadas

Método que fechou a fidelidade na construtora e na Doce Vício. Scripts em `scripts/hero/` (Python com numpy e Pillow; todos têm `--help`). Origem: board aprovado em `referencias/boards/`.

## 1. Base e estados = edições do MESMO board
Peça cada estado a partir do board aprovado, nunca em cadeia (o erro soma). Prompts de edição (inglês, imagem de entrada = o board):
- Base: `Remove only the text, the button and the logo. Keep everything else exactly the same: same objects, same positions, same perspective, same colors, same lighting. Fill the removed areas with the existing background.`
- Estado vazio: `Same image, remove the building and the ribbons, keep the blue panel, the blueprint and the background exactly the same.` (troque pelo objeto do nicho)
- Estado em linhas: `Same image, turn the building into a thin white blueprint wireframe, keep everything else exactly the same.`
- Peça isolada (fita, logo): não gere sozinha; recorte do board (passo 3). Peça redesenhada muda a perspectiva.
Custo de referência: 3 edições = 6 créditos Higgsfield (nano_banana_pro) ou 60 no Runway.

## 2. Alinhar e igualar a cor
A edição sai deslocada (visto 8 a 19 px) e com tom diferente (azul 10 a 20 pontos).
```
python3 scripts/hero/alinha.py board.png edicao.png edicao-al.png --roi x0,y0,x1,y1
python3 scripts/hero/iguala_cor.py board.png edicao-al.png edicao-ok.png --roi x0,y0,x1,y1 --reg b
```
- `--roi` = região que a edição NÃO mexeu (lado do objeto, longe de texto e botão removidos). `alinha` usa correlação de fase nas bordas e imprime `dx`/`dy`.
- `iguala_cor` usa só pixels estáveis, iguala média e desvio por canal e, com `--reg b`, troca o azul por regressão linear. Confira o JSON: erro depois menor que antes.
- Todas as edições do hero usam o mesmo `dx`/`dy` quando saem da mesma base; meça uma vez por edição mesmo assim.

## 3. Recortar as peças do board
```
python3 scripts/hero/recorta_pecas.py board.png fita.png --caixa x0,y0,x1,y1 --cor "#F5B800" --tol 90 --fecha 25
python3 scripts/hero/recorta_pecas.py board.png logo.png --caixa x0,y0,x1,y1 --fundo "#E9E4DC" --tol 30
```
- Fita: chave pelo amarelo, `--fecha` preenche o texto escuro cercado; borda acolchoada (`--acolchoar`, padrão 12 px) para a emenda não cortar. Ajuste a `--caixa` para não pegar vizinhos.
- Logo: chave de cor do fundo, cor des-misturada (sem halo). O script imprime a posição da peça no board (para o `left`/`top` em CSS).
- Confira o PNG sobre fundo escuro e sobre fundo claro. Logo do cliente: o arquivo dele; sem arquivo, placeholder `PENDENTE`.

## 4. Montar
- Camada de baixo = base. Estados entram por crossfade dentro de uma máscara suave só na região que muda, com `filter: blur(2px a 4px)` voltando a 0 durante a troca (abaixo de 20 px, só no momento dedicado): esconde 1 a 3 px de resíduo de alinhamento e tom.
- Texto em HTML, fonte identificada e medida linha a linha (`modos/image-to-html.md`, `scripts/fonte/`). Peças recortadas posicionadas pelas coordenadas do board em % da largura.

## 5. Conferir
```
python3 scripts/hero/sobrepoe.py board.png captura.png docs/compara/hero --roi x0,y0,x1,y1
```
Captura na mesma proporção do board (ex. 1440x804). Gera `-50.png` (mistura 50%) e `-diff.png` (claro = diferente) e imprime `pct_diferente`. Meta: sobrar só borda de 1 a 3 px. Mancha larga = peça no lugar errado ou tom diferente. Texto removido e peças que animam aparecem no mapa de propósito: confira que SÓ elas aparecem. `scripts/compara.py` serve para achar as faixas mais diferentes, não como meta de número.
