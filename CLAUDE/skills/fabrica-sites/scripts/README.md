# scripts/ (uso em 1 linha; todos têm cabeçalho com o uso completo)
- `qa.mjs <url> <pagina.html>...`: QA (1440, 390, 320, 768, dobra, sem JS, movimento reduzido). Lê `docs/qa-renuncias.md`.
- `comprimir.py`: comprime imagens. `compara.py`: lado a lado e faixas diferentes (modo Image to HTML).
- `hero/alinha.py`, `iguala_cor.py`, `recorta_pecas.py`, `sobrepoe.py`: método do board editado (`referencias/hero-identico.md`).
- `fonte/folha.js` (folha de fontes candidatas; último argumento = `saida.png`), `linhas.py` (linhas do texto no board), `mede.py`, `casa.js` (triagem de fontes).
- `recorta_fundo.py`, `quadros_alfa.py`: objeto sobre fundo liso para PNG/WebM com alfa (scrub, foto quase 3D).
- `video/`: `cues.py` (cenas por `cenas.json`), `stage.html` (palco), `grava.js`, `monta.py` (`referencias/video-apresentacao.md`).
- `deploy_vercel.py`: publicação (`referencias/publicacao.md`).

## fluido/
- `mola.js`: mola interrompível estilo Apple (amortecimento + resposta), `projeta` (destino do gesto), `elastico` (borda), `velocidadeDe` (soltura). Uso em `modos/fluido.md`.
