# Aprendizados da fabrica-sites

Ler o tema da fase em curso. Regra que se provou em 2 projetos sobe para o modo, o playbook ou `qualidade.md` e sai daqui. Resumir ao passar de 80 linhas.
Promovidas em 2026-11-29: hero primeiro + método do hero idêntico (`referencias/hero-primeiro.md`), celular lado a lado (`modos/image-to-html.md`), vitrine + /cardapio (`negocios/restaurante.md`), vídeo narrado (`referencias/video-apresentacao.md`), board para código (`referencias/board-para-codigo-3d.md`).

## Imagem e foto de produto
- **Produto real do cliente** (fotos de celular): copie para `<projeto>/referencias/` (no `.gitignore`) e peça edição fiel: mesma peça, textura e cor, sem etiqueta ou logo de terceiros (BRAVO veio com ZARA). Apague do catálogo o que não for do cliente.
- **Sem cara de IA**: 1 pessoa por cena; "candid, shot on 35mm film, mid-step, natural skin texture, slightly wrinkled fabric, not glossy, not symmetrical". Mesma descrição da peça em todos os prompts, troque só a cor.
- **Foto "sem fundo" (BRAVO)**: 3 por produto com "pure flat seamless background solid very light warm off-white #FAFAF8, no floor line, no shadow": `-1` modelo posando (varie etnia e idade), `-2` ghost mannequin, `-3` de costas. Meça a cor do canto com PIL e iguale o `--branco` do site.
- **Divisão de ferramentas (BRAVO)**: Lovable com fotos reais faz flat lay fiel; Figma (só texto) faz modelos variados; os modelos do Lovable saem sempre o mesmo homem. Baixe para `referencias/` e promova só o que passar na folha de contato.
- **Alfa de verdade, não blend**: `mix-blend-mode` num pai com `transform` não mistura e `multiply` deixa o objeto transparente. Use `scripts/recorta_fundo.py --segmentar` (foto) e `scripts/quadros_alfa.py --segmentar` (WebM com alfa). Objeto e fundo da mesma cor: rembg isnet-general-use. Safari não mostra WebM com alfa: lá vai a foto WebP.
- **Produto "quase 3D" sem crédito (Doce Vício)**: foto + profundidade (Depth Anything V2 Small em ONNX, CPU) + shader WebGL com 3 passos de parallax e faixa de brilho; mouse, giroscópio e balanço parado. Normalize a profundidade só dentro do objeto e some um cilindro. Zere o RGB dos pixels transparentes. Camada de fundo que anda ao contrário (`--tx/--ty`) dobra a sensação de profundidade.

## Layout, hero e celular
- **Hero responsiva**: foto 16:9 com pessoa no terço direito some no celular; use `object-position: var(--foco)` por slide e degradê só do lado do texto.
- **Header**: selecione por `#header`, nunca `[data-header]` (o body casa junto). Transparente sobre a hero; vidro (`backdrop-filter: saturate(180%) blur(20px)`) só depois da hero.
- **Fileira de miniaturas no celular**: largura fixa estoura 390 px por 2 px; use `flex: 1 1 0; min-width: 0`. O `qa.mjs` pega, o olho não.
- **Reveal**: sempre `.js .reveal{opacity:0}` com a classe `js` posta no `<head>`; sem JS o site não some.
- **Movimento no scroll**: `animation-timeline: view()` dentro de `@supports` e `prefers-reduced-motion: no-preference`; anime `scale`/`translate` individuais para não brigar com o `transform` do hover. `html{scroll-behavior:smooth}` atrasa `scrollTo` feito por script: em automação, desligue antes de medir.

## Conversão e catálogo
- **Catálogo real**: cada cor = 1 produto; sem preço, `preco: null` e "Consulte no WhatsApp". WhatsApp (55 + 11 dígitos) é a ação principal: barra, página do produto com mensagem pronta (item, opção, quantidade, total), CTA final, rodapé.
- **Checkout sem backend**: sacola no localStorage, checkout com entrega/retirada (ViaCEP) e pagamento, mensagem para `wa.me`. Nunca pedir número de cartão.
- **Painel admin**: `admin.html` + `admin.css` com telas e ganchos `data-*`, `admin.js` só com TODO. KPI sem dado mostra "—".

## Vídeo e voz
- Narração: o usuário quer **voz de vendedor** (forte, amigável, confiante, humana). Voz calma e explicativa foi rejeitada como "desanimada". Receita em `referencias/video-apresentacao.md`.

## Ferramentas, créditos e contas
- **Lovable**: créditos podem acabar no meio do build (BRAVO entregou só CSS e imagens; o Claude montou o resto). Não há cancelar: mensagem na fila roda e gasta. Pedido novo vai para outro workspace via remix.
- **Higgsfield grátis**: vídeo (MAGI-2, Seedance Mini, Kling 4 Flash) e `gpt_image_2_6` pedem plano Basic mesmo com saldo; `nano_banana_pro` roda (2 créditos, 2K, até 2 referências) e é o caminho para boards. Não confiar só no `estimate_*`.
- **Vídeo sem crédito**: Wan 2.2 no Hugging Face (`gradio_client`, Space `zerogpu-aoti/wan2-2-fp8da-aoti-faster`); a cota ZeroGPU anônima acaba em 1 ou 2 vídeos. Modelos pequenos (profundidade, recorte, Whisper tiny) rodam em CPU local sem cota.
- **Foto de produto com logo (Doce Vício)**: Runway (conector) Nano Banana Pro com o logo como referência, 20 créditos, venceu o Krea.
- **Contas diferentes por caminho**: a chave injetada pelo proxy (ElevenLabs, Vercel) pode ser de outra conta, zerada ou limitada; o conector MCP do mesmo serviço costuma ser a conta do usuário. Teste um e passe para o outro antes de desistir.
- **Vercel**: proxy limitado dá 403 ao subir arquivo. Use o conector (`authorize_team_access` gera link que o usuário aprova; depois projeto ligado ao repo com Root Directory na pasta do site) ou `scripts/deploy_vercel.py` com VERCEL_TOKEN.
- **Bash**: o check de segurança barra heredoc enorme e encadeamento longo; grave script em arquivo no scratchpad. `window.fim` devolve o elemento de `id="fim"`: nomeie variáveis globais com prefixo (`__fim`).
- **Edição do board no Nano Banana Pro (construtora)**: a edição desloca a imagem uns 8 px (a 1376) e muda o tom do azul em 10 a 20 pontos; meça e compense antes de empilhar camadas. Peça cada estado a partir da mesma base (não em cadeia), senão o erro soma.
