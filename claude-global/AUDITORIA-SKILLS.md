# Auditoria das skills (nov/2026)

Custo que importa: a **descrição** de toda skill instalada entra em todo turno. O **corpo** só entra quando a skill é carregada. Antes da auditoria: 39 skills locais + 19 do claude.ai = cerca de 5.900 tokens por turno só de descrições.

## Veredito por skill

| Skill | Origem | Veredito | Por quê |
|---|---|---|---|
| write-swift | Emil | **removida** | Swift/iOS; 42 KB; você não programa iOS |
| animate-expo | Emil | **removida** | React Native/Expo; sua stack é web |
| ask-sonner, pick-ui-library | Emil | **removidas** | bibliotecas React; sua stack é HTML puro |
| ask-emil | Emil | **removida** | roteador das skills do Emil; o CLAUDE.md já roteia |
| animation-vocabulary | Emil | **removida** | glossário de nomes de animação; uso raro |
| gestures, choreograph, prototype | Emil | **removidas** | casos raros (arrastar, coreografia, protótipos múltiplos); `animate` cobre o básico |
| learn-taste | Emil | **removida** | duplica o papel dos `aprendizados.md` |
| find/improve/remove-animations | Emil | **removidas** | três auditorias de animação; `review-animations` basta |
| token-optimizer | EconomyX | **removida** | regras desatualizadas (diz que MCP custa 75k tokens, mas hoje as ferramentas são carregadas sob demanda); proíbe criar `.md`, o que quebra o handoff por arquivo da operacao-site; coberta pelo núcleo do CLAUDE.md |
| megacave | caveman | **removida** | modo em chinês clássico |
| emil-design-eng, animate, review-animations, animation-performance, mobile-native, break-ui, apple-design | Emil | mantidas | polimento, animação, celular, teste de estresse, vidro Apple (usado no BRAVO) |
| caveman, ultracave | caveman | mantidas | estilo de resposta |
| frontend-design, web-design-guidelines, impeccable | Anthropic, Vercel, pbakaus | mantidas | direção visual e revisão; impeccable é pesada, usar só em crítica/polimento |
| site-hibrido-ia | sua | **otimizada** | aprendizados (60% do arquivo) foram para `aprendizados.md`; corpo caiu de 13,4 KB para 7,2 KB; descrição virou "fase visual" para não disputar com a operacao-site; autoteste trocado pelo `qa.mjs`; deixou de mandar carregar a site-de-10k (10 mil tokens) só para "barra de qualidade" |
| site-de-10k | sua (claude.ai) | **descrição estreitada** | corpo de 40 KB; a descrição antiga disparava em qualquer pedido de site. Nova: só cinematográfico/vídeo hero/HostGator |
| site-sem-cara-de-ia | sua (claude.ai) | **ajustada** | ótima; alinhada ao `qa.mjs` (390/1440) e à lista única de clichês |
| memoria-projetos | sua (claude.ai) | **bug corrigido** | gravava em `~/.claude/memoria/`, que some na nuvem: a memória nunca persistia nas sessões web. Nova versão usa repo privado na nuvem |
| operacao-site, evolucao-ia, regras-* | novas | ajustadas | eu tinha repetido a lista de proibidos em 4 lugares; agora há fonte única (`site-sem-cara-de-ia` e `operacao-site/cliches.txt`) |

## Mudanças estruturais
1. **Fonte única de clichês**: `operacao-site/cliches.txt`. O `qa.mjs`, o agente copywriter e as regras de texto leem dela.
2. **Uma porta de entrada para sites**: `operacao-site`. As outras são fases (`site-hibrido-ia` = visual, `site-sem-cara-de-ia` = checklist, `site-de-10k` = só cinematográfico).
3. **Aprendizados fora do SKILL.md**: crescem sem pesar no carregamento.
4. **Setup enxuto**: o ambiente instala só as 7 skills do Emil usadas, não as 20.

## Resultado
- Descrições: cerca de 1.400 tokens a menos **por turno** (15 skills removidas).
- Carregar a skill de site: de 13,4 KB (mais 40 KB da site-de-10k, que ela mandava carregar) para 7,2 KB.

## Pendente com o usuário
- Subir no claude.ai (Configurações › Capacidades › Skills) as 3 versões novas: site-de-10k, site-sem-cara-de-ia, memoria-projetos.
- memoria-projetos: definir o repo privado onde a memória mora na nuvem (placeholder `REPO_MEMORIA`).
