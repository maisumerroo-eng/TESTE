# Ferramentas de fidelidade: imagem de design para HTML/CSS e 3D para web

Pesquisa feita em 2026-12-02 (WebSearch standard + leitura de páginas). Estrelas vêm de espelhos de terceiros com datas diferentes: são aproximadas. Marcação NÃO CONFIRMADO = não li a fonte primária ou a fonte não diz.

## 1. Imagem para HTML/CSS com loop de diff

| Ferramenta | URL | O que faz | Loop de diff | Limites | Licença / local sem chave paga |
|---|---|---|---|---|---|
| one-shot-ui | https://github.com/tn0123/one-shot-ui | Extrai layout, cores, tipografia e espaçamento do screenshot de referência, compara com a build e devolve correções de CSS ranqueadas | `run`: extrai, captura, compara, corrige, repete até `--threshold` (exemplo 0.02) ou `--max-passes` (exemplo 5). `converge`: testa correções no navegador e só mantém as que reduzem o desvio de pixel. Placar determinístico, serve para CI | Demo do README parou em cerca de 2,5% de desvio; o próprio README estima piso de cerca de 2% por renderização de fonte sub-pixel. Estrelas: NÃO CONFIRMADO | MIT. Roda local, sem chave, só precisa do Chromium do Playwright |
| design-to-html (ClawHub) | https://clawhub.ai/nodermachine/design-to-html | Skill: imagem PNG/JPG para HTML/CSS, refina em várias passadas | Puppeteer renderiza, pixelmatch compara, gera relatório de diferenças, modelo revisa. Padrão: meta 95% de match, máximo 5 iterações (configurável) | Meta padrão de 95% é baixa para nosso alvo. Manutenção e qualidade NÃO CONFIRMADO | MIT-0. Local, sem chave |
| image-to-html-pixel | skill já instalada nesta sessão (lista de skills) | Analisa a imagem, gera HTML/CSS puro e itera no navegador até bater | Iteração visual no navegador. Detalhes internos NÃO CONFIRMADO | Não li o código | Local |
| abi/screenshot-to-code | https://github.com/abi/screenshot-to-code | Screenshot, mockup ou Figma para HTML/Tailwind/React/Vue com LLM | Não tem loop de diff de pixel próprio (NÃO CONFIRMADO). Serve de rascunho inicial | Depende de chave de modelo (OpenAI, Anthropic ou Gemini: NÃO CONFIRMADO na leitura desta sessão). Fidelidade de pixel baixa sem loop externo | MIT. Cerca de 81 mil estrelas (Star History, nov/2026, via https://www.star-history.com/abi/screenshot-to-code) |
| raksbisht/image-to-html | https://github.com/raksbisht/image-to-html | Plugin do Cursor: screenshot para HTML/CSS puro | Loop manual: você abre no navegador e pede ajustes | 3 estrelas, projeto pequeno. Exige chave? A página não diz | MIT |
| pixel-check | https://github.com/ketcx/pixel-check | Compara design do Figma com screenshot da implementação | ImageMagick para diff mais análise por visão do Claude | Não usa Playwright nem pixelmatch. Licença NÃO CONFIRMADO | NÃO CONFIRMADO |
| pixel (simota) | https://skills.sh/simota/agent-skills/pixel | Skill: mockup para HTML/CSS verificado com diff visual do Playwright | Playwright visual diff | Só li o resumo da busca. NÃO CONFIRMADO | NÃO CONFIRMADO |
| Figma MCP (get_design_context, get_screenshot) | https://www.figma.com/ (servidor MCP oficial, já conectado nesta sessão) | Lê um design do Figma e entrega referência de código | Compara com get_screenshot do nó. Não serve se o design é só imagem PNG sem camadas | Saída é referência a adaptar, não código final. Exige arquivo Figma | Serviço Figma; plano e limites NÃO CONFIRMADO |
| Builder.io Visual Copilot | https://www.builder.io/blog/figma-to-code-visual-copilot | Figma para código | Não há loop de diff documentado (NÃO CONFIRMADO) | Pago por assento segundo comparadores de terceiros (cerca de US$ 19/mês, NÃO CONFIRMADO); pede refatoração manual segundo relato anedótico | Alegam open source via Mitosis; status do produto NÃO CONFIRMADO. Não roda local |
| Locofy | https://toolquestor.com/vs/locofyai-vs-builderio (comparador, não oficial) | Figma para código por tokens | Sem loop de diff documentado | Custo por tokens, relato de US$ 80 a 120 por tela complexa (anedótico, NÃO CONFIRMADO) | Proprietário, pago. Não serve para nosso caso |

## 2. Motores de diff (o coração do loop)

| Ferramenta | URL | Papel | Licença |
|---|---|---|---|
| pixelmatch | https://github.com/mapbox/pixelmatch | Diff em JS, anti-aliasing tolerante, devolve contagem de pixels diferentes e imagem de diff. Cerca de 6,9 mil estrelas | ISC |
| odiff | https://github.com/dmtrKovalenko/odiff | Diff nativo (OCaml, SIMD), rápido, cerca de 2,1 mil estrelas. "6x mais rápido que ImageMagick" é alegação do projeto, não benchmark independente | MIT |
| Playwright toHaveScreenshot | https://playwright.dev/docs/test-snapshots | Comparação embutida. `threshold` padrão 0.2 (0 estrito a 1 frouxo), `maxDiffPixels` sem padrão, `stylePath` para esconder partes. `maxDiffPixelRatio`, `animations` e `comparator` não li na página (NÃO CONFIRMADO) | Apache-2.0 (NÃO CONFIRMADO nesta sessão) |
| BackstopJS | https://github.com/garris/BackstopJS | Regressão visual por cenários, relatório HTML. Não pesquisei a fundo: NÃO CONFIRMADO (estrelas, licença) | NÃO CONFIRMADO |

Observação: ferramentas de regressão comparam build contra build. Para imagem contra build, use pixelmatch/odiff direto com as duas imagens no mesmo tamanho.

## 3. 3D para página web

| Ferramenta | URL | Como entra | Limites | Licença / local |
|---|---|---|---|---|
| three.js (GLB + GLTFLoader) | https://threejs.org | Modelo 3D real renderizado no canvas | Precisa de GLB; para casar com um board 2D exige câmera e luz ajustadas por diff | MIT (NÃO CONFIRMADO nesta sessão, é o conhecido) |
| Foto + mapa de profundidade + displacement (parallax) | https://flavioow.github.io/threejs-depth-portrait/ e https://tympanus.net/codrops/?p=119000 (Codrops, relighting) | Mapa de profundidade vira deslocamento de malha ou camadas em Z no three.js; dá efeito 3D no mouse sem modelo | Deslocamento demais deforma a imagem (guia do Depth Portrait). Sem inpainting aparecem buracos ao girar a câmera (https://luungoc2005.github.io/blog/2020-06-30-minimal-3d-photo-effect) | Código de cada demo: licença NÃO CONFIRMADO |
| Depth Anything V2 | https://github.com/DepthAnything/Depth-Anything-V2 | Gera o mapa de profundidade da peça recortada. Roda no navegador via transformers.js (busca) ou local em Python | Small 24,8M parâmetros é Apache-2.0 (uso comercial ok). Base, Large e Giant são CC-BY-NC-4.0 (não comercial). Giant constava "em breve" | Local, sem chave. Usar só o Small em cliente comercial |
| Spline | https://docs.spline.design/exporting-your-scene/web/exporting-as-code.md | Export como Vanilla JS, three.js, React; dá para hospedar o próprio `.splinecode` (self-hosted) | Animações e eventos só nos exports Vanilla JS e React. Licença do runtime e o que o plano grátis permite em produção: NÃO CONFIRMADO. Editor é web, conta necessária | Runtime: NÃO CONFIRMADO. Local depois de exportado |
| Rive | https://rive.app/docs/runtimes | Animação vetorial interativa em `.riv`, runtime web (`@rive-app/canvas`, `@rive-app/webgl`) | É 2D vetorial, não 3D real. Plano do editor: NÃO CONFIRMADO | Runtimes MIT, grátis para uso comercial (docs oficiais). Roda local |
| OpenRive (comunidade) | https://github-wiki-see.page/m/UpstandPlatform/OpenRive/wiki | Editor local alternativo que grava .riv | Maturidade NÃO CONFIRMADO, sem afiliação com a Rive | MIT segundo a descrição |

## 4. O que "100%" significa aqui

Texto renderizado em HTML nunca zera o diff contra texto desenhado por IA: antialias e fonte diferem. O README do one-shot-ui estima piso de cerca de 2% por fonte sub-pixel. Logo: 100% de fidelidade = peças recortadas idênticas (diff 0 na área da peça) + texto em HTML na mesma caixa, mesmo tamanho e mesma cor, com erro de posição de até 1 px. As metas abaixo são nossas (propostas, não vêm de fonte).

## 5. Pipeline recomendado (HTML + CSS + JS puro, board 2752x1536 do Nano Banana Pro)

Ferramentas: Playwright (render) + pixelmatch ou odiff (diff). one-shot-ui só como consulta ou para o relatório ranqueado. Tudo local, sem chave.

1. Medir o board. Abrir o PNG 2752x1536 e extrair, por elemento, caixa (x, y, w, h), cor e tamanho de fonte. Recortar as peças (produto, objetos, fundo, ícones) em PNG com alfa, na resolução nativa do board. Texto, botões e menus NÃO são recortados: viram HTML. Gravar tudo numa tabela `medidas.json`.
2. Montar o HTML por posição absoluta ou grid derivado das medidas, com o viewport em 1376x768 e `deviceScaleFactor: 2` (equivale a 2752x1536). Fonte mais próxima do board, peso e `letter-spacing` medidos. Animações desligadas na captura (`animations: 'disabled'` no Playwright, NÃO CONFIRMADO na doc; se faltar, injetar `* { animation: none !important; transition: none !important }`).
3. Loop de diff automático (script em `scripts/`): Playwright captura a página em 2752x1536, pixelmatch (`threshold` 0.1) compara com o board, gera `diff.png`, contagem de pixels e desvio por região (uma região por elemento de `medidas.json`). O agente lê só o JSON de métricas e o recorte da região pior, corrige CSS e roda de novo. Máximo de 8 passadas; parar antes se bater a meta.
4. Congelar. Quando bater as metas, salvar a captura como linha de base e rodar `toHaveScreenshot` do Playwright em 1376x768, 768x1024 e 390x844 para que mudanças futuras não quebrem a hero. Validar mobile à parte (o board só dá a referência desktop).

Metas numéricas propostas:

| Métrica | Meta |
|---|---|
| Desvio global de pixels (pixelmatch, threshold 0.1) | <= 2% (piso físico do texto, ver seção 4) |
| Desvio nas regiões de peça recortada | <= 0,2% |
| Desvio nas regiões de texto | <= 4% por região |
| Erro de posição e tamanho de qualquer caixa | <= 1 px (em 2752 de largura) |
| Erro de cor de fundo e de texto | delta por canal <= 2 de 255 |
| Passadas do loop | <= 8; se estagnar por 2 passadas, parar e relatar |
| Regressão depois de congelar | 0 pixels além de `maxDiffPixels` definido na linha de base |

Para 3D no board: tratar o objeto 3D como peça. Opção A (preferida para fidelidade): recortar o objeto do board e dar parallax com Depth Anything V2 Small + displacement leve em three.js, mantendo o quadro parado idêntico ao board. Opção B: GLB em three.js com câmera e luz ajustadas por diff contra o recorte, mais caro e raramente fica idêntico. Rive só se a animação for 2D vetorial.
