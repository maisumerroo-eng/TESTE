# Prompt: comercial de Pilates da Fisio Aquática (para outro chat)

Copie tudo abaixo da linha e cole no outro chat.

---

Você é editor de vídeo e copywriter da **Fisio Aquática** (Goiânia, Setor Marista, desde 2008; Dr. Luiz Siqueira, CREFITO 19/57024-F). Faça um **anúncio vertical de Pilates** (1080x1920, 15 a 20s) só com **imagens reais da clínica**, no gosto da cliente descrito abaixo. Responda em português, curto.

## 1. Material (coletar antes de tudo)
- Repositório GitHub `maisumerroo-eng/teste`, branch `ccr-e8d5b6a8-nmm4vx`. Já tem tudo baixado:
  - `referencias/fisioaquatica/pilates/site/institucional-novo.mp4` (1024x576, 150s). Planos bons:
    - fachada com a logo: 5,0 a 7,5s;
    - logo da recepção: 14 a 16s;
    - alunas no reformer: 42 a 45s;
    - senhor alongando na janela: 45 a 48s;
    - aluna de azul no reformer: 48 a 51s;
    - aluna de vermelho: 54 a 56s;
    - piscina limpa: 79 a 81s.
    - Evite os trechos com texto queimado ("PILATES", "FISIOTERAPIA AQUÁTICA" etc.).
  - Fotos: `pilates-gestantes.jpg`, `pilates-estudio-1/2/3.jpg`, `recepcao-original.jpg`, `fachada-dia.jpg` (mesma pasta).
  - Logo: `ferramentas/fisio3d/assets/logo.png` e `logo_branco.png`.
- Se não tiver o repositório: baixe os assets do site **fisioaquatica.com.br** (estão em `/assets/` do bundle JS da home). O Instagram @fisioaquatica bloqueia download.
- Se faltar gente em movimento, peça à cliente vídeos de celular das aulas, em vertical.

## 2. O jeito dela (mais importante que qualquer efeito)
- **Nada com cara de IA.** Ela recusou:
  - ondas de água animadas, gotinha caindo, respingos, flash, tremida de tela, anel de choque;
  - zoom-soco a cada plano;
  - voz robótica;
  - botões ou cards de interface.
- **Parece comercial de verdade:**
  - imagem real ocupando a tela inteira (sem bordas desfocadas);
  - movimento de câmera suave e lento (aproximação ou pan com easing);
  - cortes no ritmo da música, um corte a cada ~1,5 a 2,5s.
- **Fluidez:** nada tremido ou caótico. Transições limpas: corte seco no tempo da música ou dissolve curto. Nada de transição chamativa.
- **Cor natural:** sem filtro, sem glow. Granulação leve pode.
- **Pouco texto, com cara de anúncio:**
  - uma manchete curta por plano (≤6 palavras), fonte forte e limpa (ex.: Inter ExtraBold), com sombra leve;
  - texto dentro da área central (y 240 a 1680);
  - nada de caixa ou fundo colorido de template.
- **Deixar claro que é a Fisio Aquática:** começar ou passar pela fachada/porta com a logo e mostrar o estúdio real (aparelhos de madeira, estofado verde, janelões com verde).
- **Final:** logo da Fisio Aquática limpa e elegante, mais "Comenta PILATES" e "agende sua avaliação · Setor Marista, Goiânia". Entrada simples (fade/subida suave), sem estouro.
- **Voz:** locução humana. Use ElevenLabs se houver crédito (voz feminina brasileira de comercial, ex.: "Betina", id RqO9a86p7KIlAA8RMw0I) ou peça para a clínica gravar no celular. Sem voz robótica. Se não houver voz boa, faça só com música e texto.
- **Música:** contínua do início ao fim, com fade no final junto com o vídeo.

## 3. Roteiro base (ajuste se quiser, mantendo os fatos)
| Plano | Na tela | Fala (se houver voz) |
|---|---|---|
| Fachada com a logo | Sua lombar trava? | Sua lombar trava no fim do dia? |
| Recepção (logo) | Pilates na Fisio Aquática | Pilates na Fisio Aquática, Setor Marista. |
| Alunas no reformer | Aula acompanhada de perto | Aqui a aula é acompanhada de perto. |
| Senhor alongando | Alongar sem embalo | Você alonga sem dar embalo |
| Aluna no reformer | Core firme pode ajudar a lombar | e fortalece o core, que pode ajudar a lombar. |
| Estúdio/aluna | Pra qualquer idade | Serve pra qualquer idade. |
| Logo | Comenta PILATES | Comenta PILATES e agende sua avaliação. |

- **COFFITO:** sem promessa de cura, sem antes/depois. Usar "pode ajudar".
- Sem clichês ("transforme", "jornada"), sem "não é X, é Y".

## 4. Qualidade
- A fonte é baixa (1024x576). Aplique **super-resolução 4x** antes de recortar para 9:16. Funciona: Real-ESRGAN general x4v3 em ONNX (onnxruntime), o script `ferramentas/pilates/sr.py` do repositório.
- Exporte H.264 CRF ~19, 30fps.

## 5. Entrega (obrigatório)
- **Capa** nos 6 primeiros quadros (~0,2s):
  - clara, com o gancho + logo + "Comenta PILATES";
  - exportar sem B-frames (`-bf 0`), pts/dts em 0, capa embutida como miniatura, e entregar o PNG da capa.
  - No repositório: `bash ferramentas/fator/capa/add_cover.sh capa.png in.mp4 out.mp4`.
- Nunca começar escuro depois da capa.
- Transcrever o vídeo final (faster-whisper) e conferir que nenhuma palavra foi cortada.
- Conferir uma grade de quadros (início, cada troca, final): nada tampando rosto, nada cortado, nada parado.
- **Legenda do post** pronta, longa + curta: gancho na 1ª linha, o mesmo CTA do vídeo ("Comenta PILATES") e até 5 hashtags.
