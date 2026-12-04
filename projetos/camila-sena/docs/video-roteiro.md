# Roteiro do vídeo de apresentação: site da Dra. Camila Sena

Para a Dra. Camila ver por que cada parte do site leva o pai até o WhatsApp. 16:9 (desktop + celular em moldura) e 9:16 (celular). Voz ElevenLabs `eleven_v4`, natural, confiante e próxima (tom de vendedor humano, nada de "explicativo" calmo). Nenhum número de conversão inventado: só o que está no site.

Total da fala: cerca de 1.050 caracteres (≈1.050 créditos ElevenLabs, um take). Duração alvo: 75 a 90 s.

| # | Fala (vai para a voz) | O que aparece | Legenda |
|---|---|---|---|
| 1 | [excited] Dra. Camila, repara no que acontece quando um pai abre o seu site... | hero carregando, dentinho sai do ombro e acena "oi!" | Um oi na hora |
| 2 | [warmly] O dentinho dá oi, olha pro cursor e pula quando a criança toca. É o primeiro sorriso da visita, antes de qualquer consulta. | toque no dentinho, ele pula e troca a fala; arraste com mola | A criança brinca antes de chegar |
| 3 | E a senhora aparece de verdade, sorrindo, logo no topo. Pai escolhe pela PESSOA. | zoom na foto dela com o contorno de adesivo | Gente de verdade vende confiança |
| 4 | O título fala o que o pai quer ouvir: dentista que dá vontade de voltar. E o único botão amarelo da página é o de agendar. | círculo no título; foco escurecido no botão limão | Uma cor só para a ação |
| 5 | [confident] Logo depois, o medo número um: meu filho vai chorar? A página mostra a primeira consulta passo a passo... nada acontece sem a criança saber antes. | rolagem até S1, passos acendendo | Medo respondido antes da dúvida |
| 6 | O pai escolhe a idade do filho, e essa idade já vai escrita na mensagem do WhatsApp. Um toque e pronto. | toque no chip "Até 3 anos"; balão mostrando a mensagem pronta | Menos esforço, mais mensagens |
| 7 | Aqui ele conhece a senhora, com o registro do CRO para conferir. | S3, frase "Eu explico cada passo antes de começar" acendendo | Registro que se confere |
| 8 | Endereço, horário, convênio e as dúvidas dos pais, tudo respondido sem ele precisar perguntar. | S5 e S6, acordeão abrindo "Meu filho vai chorar?" | Nenhuma dúvida trava o contato |
| 9 | E no celular, onde quase todo pai está, o botão de agendar fica sempre embaixo do polegar. | moldura do celular rolando a página com a barra fixa | Agendar a um toque |
| 10 | [warmly] No fim, o dentinho se despede com um até já... e a mensagem já vai pronta. | S7, dentinho acenando "Até já!", toque em Agendar consulta | Até já! |
| 11 | [confident] Faltam só os seus dados: WhatsApp, CRO, endereço e horários. Podemos seguir para o próximo passo? | lista das pendências na tela; botão limão "Podemos seguir?" | Podemos seguir para o próximo passo? |

## Cenas e gatilhos (para `cenas.json` do `scripts/video/cues.py`)
1 `repara` · 2 `dentinho` · 3 `senhora` · 4 `título` (círculo: `amarelo`) · 5 `logo` (gatilho: `passo`) · 6 `escolhe` (gatilho: `toque`) · 7 `aqui` · 8 `endereço` · 9 `celular` (gatilho: `polegar`) · 10 `fim` · 11 `faltam`

## Pendências antes de gravar
- Créditos ElevenLabs (as duas contas estão sem caracteres em 02/12/2026; o usuário vai adicionar).
- Escolher a voz na lista (`creative_list_voices`): feminina ou masculina, natural e confiante. Nunca de memória.
