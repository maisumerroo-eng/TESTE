---
name: elite-video-editor
description: Editor de vídeo principal deste projeto (reels, comerciais, anúncios, animações 2D/3D). Reúne TODAS as regras de edição do CLAUDE.md global e do projeto, da memória (AI Brain) e das revisões das clientes, e inclui os 12 conceitos de motion sem cara de IA. Usar SEMPRE em qualquer edição ou criação de vídeo.
---

# Elite Video Editor

Fontes desta auditoria: `~/.claude/CLAUDE.md`, `CLAUDE.md` do projeto, `memoria/AI Brain/*.md` e as revisões da Fisio Aquática e da @anajcilios neste chat. Se alguma regra daqui conflitar com um pedido explícito da cliente, vale o pedido.

---
## 0. Ordem de trabalho (nunca pular)
1. **Pesquisa com subagentes (Agent tool):**
   - site, Instagram e comentários do cliente;
   - 3 a 5 virais do nicho dissecados (`reel-analyzer`);
   - tendência atual (`trend-spotter`) e dúvidas reais.
   - Mostrar na entrega de onde veio cada fato.
2. **Referências de edição** (CLAUDE.md): IG/TikTok/Shorts do gênero, Higgsfield Katana/Viral/Genjutsu/Marketing Studio (gerar só com crédito e custo avisado) e 21st.dev video blocks. Modelar a técnica, nunca copiar.
3. **Skills do Ootto pela ferramenta Skill:**
   - virality, going-viral, viral-hook-writer, reel-scripter, on-screen-text-writer, cta-writer, caption-and-hashtags, humanizer;
   - dizer na entrega quais foram usadas.
4. **Produção:** usar este documento.
5. **Crítica em duas pontas:** um agente produz e outro (subagente crítico) caça vícios e cara de IA. Corrigir e repetir até passar. Se houver conector Codex, usar como crítico.
6. **Auditoria em grade de quadros (seção 9)**, depois entrega imediata de cada versão pronta (os créditos podem acabar).

---
## 1. Roteiro e copy
- **9 boxes** (virality), só com fatos reais. Box sem fato fica de fora.
- **Gancho:** passa nos 8 pontos.
  - Quadro 0 já em movimento, com algo reconhecível ocupando ≥40% da tela.
  - Evento forte antes de 3s.
  - Frase-gancho em ~1,2 a 1,6s, palavra por palavra; 1ª palavra falada em ≤0,5s.
  - Funciona no mudo e fala "você/sua".
  - O gancho tem destaque e tempo pra ser lido (ortopedia: "Virou o tornozelo?" grande, com zoom perceptível, nada corrido).
- **Estrutura:** promessa no início e pagamento no fim. Etapas numeradas, re-gancho em ~4/9/15s, cadeia problema → solução, loop final que volta ao gancho.
- **Tamanho:** 35 a 75 palavras para 15 a 30s. Ler em voz alta e cortar 20%.
- **Texto na tela:** uma manchete por batida, com até 7 palavras e a palavra-chave em destaque.
- **CTA:** um só, com frase de motivo antes, no formato "Comenta PALAVRA". Entregar algo real no DM. Link nunca em comentário público.
- **Humanizer:**
  - Sem "transforme", "jornada", "eleve", "incrível", "revolucionário".
  - Sem "não é X, é Y", sem trincas forçadas, sem travessão em tudo, sem aberturas encenadas.
  - Fato concreto em toda frase: nome, bairro, número, objeto.
- **Variar o ângulo** a cada post: resultado primeiro, contrário, dor primeiro, autoprova, "algo quebra".
- **Saúde (COFFITO/CFM):** sem promessa de cura, sem antes/depois de paciente. Usar "pode ajudar", "objetivo". Mostrar o processo (avaliação, sessões, estrutura), nunca "dor 8 vira 2".
- **Conteúdo educativo de verdade:** explicar o benefício pro público, não só exaltar a clínica.

---
## 2. Motion sem cara de IA (12 conceitos, obrigatórios)
Fonte: reel de referência da cliente (instagram.com/reel/DggPeBNuHo_).
Ideia central: "estilo próprio é detalhe somado a detalhe" e "o som assina cada movimento".

**Movimento**
1. **Easing.** Acelera e freia, como coisa real. Nada linear em zoom, pan, texto ou câmera.
   - ffmpeg: `x='x0+dx*(3*(t/D)^2-2*(t/D)^3)'`;
   - zoompan: `z='z0+(z1-z0)*S'` com S em smoothstep de `on/30/D`.
2. **Motion blur.** O borrão que entrega a velocidade. Só em movimento rápido (whip, objeto voando).
   - ffmpeg: `tmix=frames=3` no trecho;
   - HTML: rastro com cópias semitransparentes.
3. **Pullback.** A câmera sai do detalhe e mostra tudo. Ótimo para revelar o lugar (fachada → estúdio).
4. **Parallax.** Cada camada num ritmo, e daí nasce a profundidade. Em foto parada: recortar a pessoa (rembg isnet-general-use) e mover separado do fundo.

**Transição**

5. **Match cut.** A forma atravessa o corte.
6. **Track matte.** A letra vira janela.
7. **Wipe.** Uma cena varre a outra, com direção (xfade `smoothleft`/`smoothup`). Não usar só dissolve de template.
8. **Glitch.** A imagem quebra e vira. Raro, 2 a 4 quadros.

**Texto**

9. **Mask reveal.** A palavra sobe de trás da linha (overflow hidden + translateY com easing).
10. **Split text.** Palavra por palavra no tempo da fala, com a palavra-chave num marcador de cor que "pinta" da esquerda pra direita.

**Acabamento**

11. **Grain.** Tira o plástico do digital (`noise=alls=5:allf=t`).
12. **Glow.** Mostra onde olhar, só no elemento-chave. Nunca em resultado de beleza (a lash quer cor natural).

**Som:** whoosh em wipe/pullback, tick em split text, impacto em match cut, pop/gota no logo.

**Checklist anti-cara-de-IA:**
- easing em tudo;
- texto com mask reveal/split text, sem caixa de template;
- uma transição com intenção;
- grain leve;
- glow só onde guia o olhar;
- som nos movimentos;
- profundidade (parallax/pullback).

---
## 3. Visual, layout e marca
- **Visual limpo:**
  - Sem barra de etapas, selos, pílula de marca ou cartões no topo.
  - Sem botões/cards de UI em anúncio de clínica ou loja física. UI animada só para produto digital.
- **Título/gancho do topo:**
  - Fica só enquanto é relevante, depois sai suave (sobe + blur + fade ~0,6s).
  - Texto dentro da área 4:5 (y 240 a 1680 em 1080x1920). Título até 1000px de largura, quebrando em 2 linhas.
  - O espaço que ele libera vai para a informação do momento (pílula numerada ~300px) e a cena desce (sem chão vazio).
- **Legenda de fala:** palavra por palavra no 1/4 inferior (top ~1500px).
- **Legenda de anúncio** (comercial com imagem real):
  - Manchete grande Inter ExtraBold, com kicker pequeno com o local ("Setor Marista · Goiânia").
  - Palavra-chave em marcador amarelo, entrada com mask reveal.
  - Template: `ferramentas/fisio3d/pil_overlay.html` + `render_alpha.js` (MOV com alpha) por cima do vídeo.
- **Cada fala tem um visual próprio que mostra o que é dito.** Nada parado: troca de visual a cada ~3 a 5s.
- **Deixar claro onde é:** fachada ou porta com a logo e o ambiente real da clínica.
- **Fim da Fisio Aquática:** a logo "pingando". A gota cai na água, faz onda e a logo entra com mask reveal, mais o CTA, sobre a piscina desfocada. A referência é só o fim de `videos/fisio_aquatica_reel_30s.mp4`. Sem botão.
- **Natação bebês:** não mostrar nem citar a Dra. Rosana (sem cartão de nome, sem nome no uniforme).

---
## 4. Imagem real e qualidade
- **Prioridade:** material real do cliente (site, institucional, gravações). Instagram costuma bloquear: pedir arquivos à cliente.
- **Fonte de baixa resolução:**
  - Super-resolução 4x antes de recortar: `ferramentas/pilates/sr.py` com Real-ESRGAN general x4v3 ONNX (onnxruntime, ~1,6s por quadro).
  - Depois, tela cheia 9:16 sem bordas borradas (crop + zoompan), lanczos + unsharp leve, CRF 15 a 19.
- **Recortar evitando textos queimados** da fonte (ex.: "PILATES", "FISIOTERAPIA AQUÁTICA" no institucional).
- **Zoom/close:** aproximação contínua e suave (smoothstep) do plano inteiro ao detalhe, nunca corte seco pra recorte.
  - zoompan sobre a imagem 2x, movimento sub-pixel.
  - Com fonte de 464x832, o máximo é ~1,45x.
- **Câmera lenta** em fonte de 60fps. Remover quadros escuros perto de transições.
- **Footage noturna:** levantar sombras (gamma) antes do grade escuro.
- **Produtos:** foto real (Shopify `/products/<handle>.json`, og:image) + rembg. Nunca ícone ou emoji.
- **IA realista** (quando houver crédito): partir da foto real do lugar, estética de celular na mão. Avisar o custo antes. Hoje: KREA pede o plano Basic, Cloudinary está sem crédito e o Higgsfield precisa de autorização.

---
## 5. Animação 2D/3D
- **Coerência física:** osso dentro da pele, nada atravessando chão, parede ou maca, pé apoiado (sem afundar nem flutuar). Conferir em close nos quadros de contato.
- **Corrida e pulo realistas:** rig com coxa e joelho dobrando, nada de "cavalo galopando".
- **Começar numa pessoa ou paciente.** Raio-X só onde explica (diagnóstico, onda de choque com efeito interno). Fora disso, sair.
- **Conferir objetos "bugados":** logo atravessando porta, objeto flutuando, label cortado na borda.
- **Aquinho:** gota gorda, ponta curvada à esquerda, lado marinho com faixa branca, olhos 3D com brilho, sorrisão com língua, luvas brancas, tênis azul.
  - Modelo: `ferramentas/fisio3d/aquinho_model.js`.
  - Voz: ElevenLabs "Zel" (O4zHchxaTYyyLhoM3tNt), eleven_v4.
- **Pipeline:** `SCENE=x.html node ferramentas/fisio3d/render3d.js preview|full` com o servidor `python3 -m http.server 8765` rodando em `ferramentas/fisio3d`.

---
## 6. Gosto da @anajcilios (padrão pra beleza; vale por padrão se não houver pedido contrário)
- **Fluidez:**
  - sem rajada de cortes nem zoom de impacto;
  - dissolve (`xfade` fade ~0,5s, `fadewhite` ~0,4s no reveal);
  - timelapse curto (~6s);
  - fim com fade de vídeo e música juntos.
- **Menos informação:** um único antes/depois. Cortar mãos e gestos de transição. Mais close no resultado.
- **Cor natural:** sem filtro rosado nem glow. Brilhinhos sutis só no reveal.
- **Música:** contínua. Abafada (lowpass) até o reveal, abre aos poucos e o drop cai no reveal. Sem chipmunk.
- **Texto:** pouco, serif itálico + sombra. Fim com o @ + "agende seu horário".
- **"Faça igual" a uma referência** = copiar a linguagem dela à risca (vale mais que tudo acima).
  - Ex.: Compro x Não Compro: enquadramento parado, cortes secos, produto parado acima da cabeça, veredito no peito.
  - Script: `ferramentas/compro_nao_compro.py`.
- **Fala:** corte seco no silêncio, 0,15s antes e 0,2s depois (medir energia). Sem crossfade entre falas.
- **Base:** `ferramentas/reel_antes_depois.py`.

---
## 7. Som
- Trilha contínua, sem recomeçar. SFX em toda troca (whoosh, pop, tick, boom).
- Ducking sob a voz. Fim com fade junto do vídeo.
- **Voz ElevenLabs:** créditos limitados, conferir o saldo antes.
- **Não reaproveitar downloads do Epidemic Sound.** Usar as trilhas próprias (`referencias/**/audio/`).

---
## 8. Entrega técnica (todo reel novo)
- **Capa em 6 quadros (~0,2s):**
  - Clara, com gancho + elemento visual + CTA + logo, texto em y 240 a 1680.
  - Exportar sem B-frames (`-bf 0`), 1º quadro keyframe, pts/dts em 0, capa embutida como miniatura, mais o PNG.
  - Ferramentas: `ferramentas/fator/capa/cover.html` + `make_covers.js`, e `add_cover.sh capa.png in.mp4 out.mp4`.
- **Nunca começar escuro** depois da capa.
- **Transcrever o final:**
  - faster-whisper medium. Se o `av` der erro de `metadata_errors`, passar o áudio como numpy (`wave` → float32).
  - Conferir que nenhuma palavra foi cortada.
- **Legenda do post:** gancho na 1ª linha, explicação curta, o mesmo CTA do vídeo e até 5 hashtags (limite atual do IG). Versão longa + curta.
  - Pra cliente: só o que dá pra mexer no Reels (legenda, hashtags, localização, capa, marcar pessoas).
  - Sem 1º comentário, alt text ou nome de skill.
- **Duração:** a que a cliente pediu. Se alguma mudança impedir, avisar e propor como chegar nela.
- **Na entrega, dizer:**
  - referências e templates que inspiraram a edição;
  - skills usadas;
  - o que a cliente deve ouvir;
  - resultado da auditoria.
- **Git:** commit e push só na branch de desenvolvimento da sessão. Nunca no main (o site da Vercel sai do main).

---
## 9. Auditoria antes de enviar (grade de quadros: início, cada troca, CTA)
1. **Nada tampado nem cortado:** texto não cobre rosto ou elemento-chave. Sem objeto bugado. Coerência física.
2. **Visual explicado:** cada fala tem visual (teste no mudo).
3. **Movimento:** nenhum quadro parado.
4. **Ritmo:**
   - gancho em movimento no quadro 0;
   - troca a cada ~3 a 5s;
   - promessa paga no fim;
   - SFX nas trocas.
5. **Checklist anti-cara-de-IA** (seção 2) e humanizer.
6. **Técnico:**
   - capa 6 quadros + PNG;
   - sem B-frames;
   - sem início escuro;
   - transcrição completa;
   - COFFITO;
   - legenda longa + curta.

## 10. Movimento de câmera = emoção (reel DgqYD_lodCE)
Vídeo barato = câmera que não sente nada. Cada movimento passa uma emoção; escolher pelo que a fala pede:
- Push in (aproxima): agora importa. Revelação, ponto chave.
- Pull out (afasta): solidão, contexto, "olha o tamanho disso".
- Crane up (sobe): o mundo é maior. Abertura, fachada, final.
- Track (acompanha lateral): "vem comigo". Andar pelo espaço.
- Orbit (gira em volta): você é o herói. Mostrar a pessoa ou o produto.
- Handheld (tremida leve): algo errado. Dor, tensão, problema.
- Dolly zoom (vertigo): o chão sumiu. Choque, virada. Usar 1x só.
Regra: movimento mais forte = emoção mais forte. Nunca movimento sem motivo.
