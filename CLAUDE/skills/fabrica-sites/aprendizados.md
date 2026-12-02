# Aprendizados da fabrica-sites

Ler o tema da fase em curso. Regra que se provou em 2 projetos sobe para o modo, o playbook ou `qualidade.md` e sai daqui; fica 1 linha de ponteiro. Dado que muda (plano, preço, modelo) leva data e vai para `referencias/custos.md`. Resumir ao passar de 80 linhas.

## Já promovidos (2026-11-29, só ponteiro)
- Hero primeiro e método do hero idêntico: `referencias/hero-primeiro.md`. Celular lado a lado: `modos/image-to-html.md`. Board para código e foto "quase 3D" por profundidade (Doce Vício): `referencias/board-para-codigo-3d.md`.
- Vitrine + /cardapio e catálogo grande: `negocios/README.md` e `negocios/restaurante.md`. Vídeo narrado com voz de vendedor: `referencias/video-apresentacao.md`.
- Alfa de verdade (`recorta_fundo.py`, `quadros_alfa.py`, Safari sem WebM alfa): `modos/`. Catálogo real, checkout sem backend e painel admin: `modos/hibrido-lovable.md`.
- Header por `#header`, reveal com `.js`, `animation-timeline`, miniaturas `flex: 1 1 0; min-width: 0`: `qualidade.md` > Técnica.
- Reserva de mídia, Higgsfield grátis, vídeo sem crédito, logo no Runway, contas por caminho: `referencias/custos.md`.

## Imagem e foto de produto
- **Produto real do cliente** (fotos de celular): copie para `<projeto>/referencias/` (no `.gitignore`) e peça edição fiel: mesma peça, textura e cor, sem etiqueta ou logo de terceiros (BRAVO veio com ZARA). Apague do catálogo o que não for do cliente.
- **Sem cara de IA**: 1 pessoa por cena; "candid, shot on 35mm film, mid-step, natural skin texture, slightly wrinkled fabric, not glossy, not symmetrical". Mesma descrição da peça em todos os prompts, troque só a cor.
- **Foto "sem fundo" (BRAVO)**: 3 por produto com "pure flat seamless background solid very light warm off-white #FAFAF8, no floor line, no shadow": `-1` modelo posando (varie etnia e idade), `-2` ghost mannequin, `-3` de costas. Meça a cor do canto com PIL e iguale o `--branco` do site.
- **Divisão de ferramentas (BRAVO)**: Lovable com fotos reais faz flat lay fiel; Figma (só texto) faz modelos variados; os modelos do Lovable saem sempre o mesmo homem. Baixe para `referencias/` e promova só o que passar na folha de contato.
- **Edição do board no Nano Banana Pro (construtora)**: a edição desloca a imagem uns 8 px (a 1376) e muda o tom do azul em 10 a 20 pontos; meça e compense antes de empilhar camadas. Peça cada estado a partir da mesma base (não em cadeia), senão o erro soma.

## Layout, hero e celular
- **Hero responsiva**: foto 16:9 com pessoa no terço direito some no celular; use `object-position: var(--foco)` por slide e degradê só do lado do texto.
- **Header**: transparente sobre a hero; vidro (`backdrop-filter: saturate(180%) blur(20px)`) só depois da hero.
- `html{scroll-behavior:smooth}` atrasa `scrollTo` feito por script: em automação, desligue antes de medir.

## Ferramentas e contas
- **Lovable**: créditos podem acabar no meio do build (BRAVO entregou só CSS e imagens; o Claude montou o resto). Não há cancelar: mensagem na fila roda e gasta. O que fazer com pedido novo: `modos/hibrido-lovable.md`.
- **Vercel**: proxy limitado dá 403 ao subir arquivo. Use o conector (`authorize_team_access`; depois projeto ligado ao repo com Root Directory na pasta do site) ou `scripts/deploy_vercel.py` com VERCEL_TOKEN. Passo a passo em `referencias/publicacao.md`.
- **Bash**: o check de segurança barra heredoc enorme e encadeamento longo; grave script em arquivo no scratchpad. `window.fim` devolve o elemento de `id="fim"`: nomeie variáveis globais com prefixo (`__fim`).
- **Skill desatualizada na sessão (dez/2026)**: `~/.claude/skills/fabrica-sites` pode ser cópia antiga do setup. Antes de começar, compare com `CLAUDE/skills/fabrica-sites/SKILL.md` do repo (existe `referencias/hero-primeiro.md`?); se diferir, rode `sh CLAUDE/instalar.sh` ou leia direto do repo.
- **Pessoa real como objeto da hero (Camila Sena)**: `nano_banana_pro` com a foto em `image_references` e a descrição literal dela repetida no prompt ("reproduced exactly as she is... do not alter") manteve o rosto fiel e escreveu o português certo. No plano free do Higgsfield, `gpt_image_2_6` é recusado.
- **Foto recortada por cima de objeto interativo (Camila)**: a caixa transparente do `<img>` rouba o toque; `pointer-events:none` na camada de foto.
- **Mascote vivo a partir de 1 imagem (Camila)**: gere o personagem isolado em verde chroma, peça uma edição "sem olhos" e cole só os remendos; corte o braço pela linha do ombro (não reta vertical) e gire em `transform-origin` no ombro; olhos em SVG seguem o cursor e piscam.
- **`container-type` prende `position:fixed` (Camila)**: botão "fixo" dentro de um palco com `container-type` rola junto. Barra de agendar do celular fica fora do palco, no `body`. O vídeo de apresentação revelou o bug.
- **Voz do vídeo (dez/2026)**: usuário prefere voz masculina; Kaique (VSL conversacional, pt-BR) no eleven_v4 aprovado para gravar.
