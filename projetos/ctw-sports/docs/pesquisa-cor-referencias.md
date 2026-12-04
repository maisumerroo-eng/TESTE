# CTW Sports: pesquisa de cor e referências para a hero (2026-12-04)

Base: logo "CTW SPORTS" em letreiro neon ciano #00F5FF sobre azul-marinho #0B1020. Nenhum preço, plano ou dado da CTW foi inventado.

## 1. Teoria das cores (academia/fitness)

Princípios:
- Fitness vende energia e esforço. Escuro de fundo + 1 cor viva de acento é a fórmula dominante (sala de treino à noite, tela de equipamento, neon).
- Azul-marinho passa confiança e disciplina. Ciano neon passa tecnologia, frescor e "luz acesa". Os dois já estão no logo, então a hero deve parecer o letreiro aceso.
- Ciano em fundo escuro tem contraste alto (texto e botão legíveis). Em fundo claro ele some: nunca usar ciano como texto sobre branco.
- Neon funciona como acento raro. Se o ciano cobrir tudo, perde o efeito de letreiro.
- Cor quente (laranja, amarelo) é o complemento natural do ciano e serve para o botão de ação, que precisa se separar do resto.

### Paleta A (recomendada): "Letreiro aceso"
| Papel | % | Hex | Porquê |
|---|---|---|---|
| Fundo | 60 | #0B1020 | Navy do logo, a hero herda o cartaz da marca |
| Apoio | 30 | #141C36 e #E8EEF9 | Navy mais claro para cards/seções, branco azulado para texto |
| Acento | 10 | #00F5FF | Ciano do logo só em título destacado, linha, brilho e foco |

Botão de ação: #00F5FF com texto #0B1020 (contraste alto, mantém a identidade sem inventar cor nova). Brilho: `text-shadow`/`box-shadow` ciano suave imitando neon.

### Paleta B: "Ciano + brasa"
| Papel | % | Hex | Porquê |
|---|---|---|---|
| Fundo | 60 | #0B1020 | Mesma base |
| Apoio | 30 | #1B2547 e #F2F5FB | Profundidade e leitura |
| Acento | 10 | #FF6A1F | Laranja complementar do ciano: botão salta da tela, lembra esforço e calor |

Ciano vira só detalhe de marca (logo, linhas). Risco: dois acentos disputam atenção se o laranja passar de 10%.

### Paleta C: "Ciano elétrico + lima"
| Papel | % | Hex | Porquê |
|---|---|---|---|
| Fundo | 60 | #070B16 | Mais preto, estilo clube noturno |
| Apoio | 30 | #0B1020 e #1A2342 | Navy do logo como camada média |
| Acento | 10 | #C6FF3D | Lima neon: energia e "go", par frio-vibrante com o ciano |

Visual mais jovem e esportivo. Risco: lima + ciano juntos podem parecer "gamer" e fugir do público de bairro.

Recomendação: A. Menos cores, fiel ao logo, e o ciano continua raro o bastante para parecer neon. Se o botão não se destacar nos testes, trocar só o botão para o laranja da B.

## 2. Cinco referências reais de hero

Limite: WebFetch lê o markup, não vê vídeo nem animação. Onde não deu para confirmar, está dito. Smart Fit vem do print da própria sessão (docs/ref-smartfit.md). Skyfit não carregou (host fora da rede da sessão).

| # | Site | O que a hero faz | O que roubar (ideia, sem copiar marca) |
|---|---|---|---|
| 1 | Smart Fit, smartfit.com.br (print 1440x900) | Foto/vídeo cheio da sala de musculação com gente real, escurecido. Título de 3 linhas gigante em caixa alta, última linha na cor da marca com traço curvo. Campo "Buscar academia mais próxima". Sem preço. | Título em 3 linhas com a última na cor de acento. Ação direta na hero (para a CTW: botão de WhatsApp/visita, não busca). Gente real treinando. |
| 2 | Barry's, barrys.com | Carrossel de 2 slides com controle de play/pause (provável vídeo de fundo, não confirmado). Título "THE BEST WORKOUT IN THE WORLD" em caixa alta, subtítulo curto sobre luzes, música e gente. Botão fixo "Book Your First Class". | A sala vendida como experiência (luz, som, energia). Botão fixo de primeira aula, que vira "Agende uma aula experimental" sem inventar oferta. |
| 3 | Gymshark, gymshark.com | Hero com imagem estática em carrossel automático com botão de pausar. Título curto "New in", 2 botões, fileira de cards logo abaixo. | Pausa de movimento acessível e cards logo abaixo da dobra. Mostra que movimento não precisa ser vídeo pesado. |
| 4 | Equinox, equinox.com | Imagem estática, título em caixa alta ("LOCK IN YOUR 2026 RATE"), 1 linha de apoio, 1 botão "Find a Club". | Uma frase, um botão, nada mais. Referência de hero limpa e premium. Não copiar o foco em preço. |
| 5 | Bluefit, bluefit.com.br | Banner de campanha em largura total, versão desktop e mobile separadas, tira animada no mobile (provável GIF convertido). Botão "Matricule-se" no cabeçalho. | Versão mobile pensada à parte (a maioria do tráfego de academia é celular) e CTA sempre visível no cabeçalho. |

Ideia a levar para a CTW: fundo navy com letreiro ciano que "acende" (flicker curto de neon na entrada, uma vez, respeitando prefers-reduced-motion), foto real da sala por baixo, título em 3 linhas com a última em ciano, 1 botão.

## 3. Mercado local e posicionamento

### O que concorrentes de bairro mostram (Setor Sudoeste, Goiânia)
Fontes: listagens de diretório e Wellhub/TotalPass, de data incerta.
- MOV Sports (Av C7): lista musculação, hidroginástica e natação; aceita TotalPass.
- Academia Mega Force (Av C-15): fala de treino de força e indoor bike; aparece em agregador (Wellhub).
- Oxigym (Rua C 59): só aparece em diretório com horário.
- Padrão: presença em agregadores e diretórios, pouca marca própria, foto genérica, horário e endereço como informação principal.

ATENÇÃO, dado a confirmar com o dono: a página da CTW no Wellhub (wellhub.com/pt-br/search/partners/ctw-sports-setor-sudoeste) lista natação adulta, infantil e hidroginástica, sem musculação. O briefing diz musculação. Confirmar o que a CTW realmente oferece antes de escrever copy. Endereço que consta lá: R. C 63, 343 (conferir).

### Promessa que o aluno quer ouvir (hipótese, validar com a CTW)
- "Treino sério sem fila de aparelho e sem se sentir perdido."
- "Perto de casa, cabe na rotina" (hora e deslocamento são o maior motivo de desistência).
- "Alguém te orienta e te conhece pelo nome."
- Frase-base: ver resultado sem complicação, num lugar que parece seu. Nenhum número de resultado sem dado real.

### Objeto-símbolo do nicho
Anilha (disco de ferro) de halter/barra: forma redonda, leitura imediata, funciona como elemento gráfico (anel neon ciano em volta do título ou do CTA, ou "O" do logotipo). Alternativa: barra com anilhas em silhueta.

### Clichês a evitar
- Halter genérico de banco de imagem e corpo "sarado" sem rosto.
- Frases prontas ("Transforme seu corpo", "Sem desculpas", "Seja sua melhor versão").
- Antes e depois sem autorização e sem dado.
- Neon por toda parte: ciano só como acento.
- Contagem regressiva falsa, preço "promoção por tempo limitado" sem dado da CTW.

## Fontes
- https://www.barrys.com (markup lido em 2026-12-04)
- https://www.gymshark.com (idem)
- https://www.equinox.com (idem)
- https://www.bluefit.com.br (idem)
- docs/ref-smartfit.md (print interno)
- https://wellhub.com/pt-br/search/partners/ctw-sports-setor-sudoeste/ e listagens MOV Sports (TotalPass) e Mega Force (Wellhub), via busca
