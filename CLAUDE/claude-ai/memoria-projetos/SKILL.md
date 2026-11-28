---
name: "memoria-projetos"
description: "Consulta e atualiza a memória persistente do Gabriel (Fator Marketing): clientes, projetos, decisões e preferências. Use ao iniciar qualquer projeto ou quando precisar de contexto de outro."
---

# Memória de projetos do Gabriel

Gabriel trabalha na Fator Marketing (Instagram @fator.marketing) e cria landing pages e sites para clientes. Esta skill dá continuidade entre sessões e projetos: o Claude consulta o que já foi feito antes de perguntar ou começar do zero, e registra o que aprendeu ao terminar.

## Onde fica a memória

Pasta: `~/.claude/memoria/`, que aponta para `CLAUDE/memoria/` do repo `maisumerroo-eng/TESTE`.

- **Na nuvem**: o setup do ambiente liga `~/.claude/memoria` à pasta do repo. Se não existir: `add_repo` de `maisumerroo-eng/TESTE`, clone e use `<clone>/CLAUDE/memoria`.
- **No PC**: `~/.claude/memoria` é uma ligação (ln -s / mklink /J) para `<repo>/CLAUDE/memoria`. Sem a ligação, use a pasta do repo direto.
- Depois de atualizar: commit e push no repo (mensagem "memoria: <slug>").
- **O repo é público**: nome de empresa cliente, cidade e status podem; nada do que está em "O que nunca salvar".

- `INDEX.md`: uma linha por projeto (slug, nome, status, resumo de uma frase).
- `projetos/<slug>.md`: um arquivo por projeto ou cliente.
- `preferencias.md`: como o Gabriel gosta de trabalhar (idioma, tom, nível de detalhe, ferramentas).
- `padroes.md`: o que é reutilizável (stack, estrutura de site e de proposta, estilos, trechos, fluxos de deploy).

## Ao começar qualquer tarefa

1. Leia `INDEX.md` (e `preferencias.md` se existir). Só o INDEX; o arquivo do projeto só se o pedido citar ou parecer com ele.
2. Se o pedido citar um projeto/cliente, ou parecer com um existente, leia o arquivo dele em `projetos/`.
3. Se o pedido for de um tipo já feito antes (site de restaurante, proposta em PDF, CRM, login com planos...), leia `padroes.md` e os projetos parecidos para reaproveitar a abordagem.
4. Só pergunte ao Gabriel o que não estiver na memória.
5. Não anuncie que consultou a memória; apenas use a informação.

## Reaproveitar entre projetos

- Reaproveite **padrões**: stack, estrutura de páginas, paleta e estilo que funcionou, fluxo de deploy, modelo de proposta, faixa de preço, decisões técnicas.
- **Não copie dados de um cliente para outro**: nomes, contatos, métricas, textos e fotos de um cliente nunca entram no projeto de outro.
- Quando um projeto servir de referência, diga qual (ex.: "mesma base do site do Divino Sabor").

## Ao terminar ou quando algo relevante for decidido

Atualize a memória sem esperar o Gabriel pedir:

1. Atualize o arquivo do projeto no formato abaixo (edite, não duplique; remova o que ficou obsoleto).
2. Atualize a linha no `INDEX.md` (status e resumo).
3. Se surgiu algo reutilizável, acrescente em `padroes.md`.
4. Se o Gabriel corrigiu seu jeito de trabalhar de forma duradoura, registre em `preferencias.md`.

Formato de `projetos/<slug>.md`:

```
# Nome do projeto
Status: (ideia | em andamento | entregue | pausado) · Atualizado: AAAA-MM-DD
Cliente/contexto: ...
Stack e hospedagem: ...
Decisões: (o que ficou combinado e por quê, em tópicos curtos)
Pendências: ...
Links: (repositório, deploy, prévia; nada de senhas)
Aprendizados reutilizáveis: ...
```

## Atalhos

- "salva isso" / "lembra disso": registre agora no arquivo certo.
- "o que temos sobre X": leia e resuma o arquivo de X.
- "esquece X": apague a informação do arquivo, sem deixar rastro nem versão suavizada.

## O que nunca salvar

Senhas, tokens, chaves de API, conteúdo de `.env`, números de documento ou cartão, dados bancários, dados de saúde e dados pessoais de terceiros. Para credenciais, registre só onde ficam (ex.: "variável X no painel da Vercel"), nunca o valor.

## Regras de escrita

- Fatos curtos e verificáveis; só registre o que o Gabriel disse ou o que está no código/entrega. Não invente nem deduza preferências.
- Use datas absolutas (AAAA-MM-DD), nunca "ontem" ou "semana que vem".
- Prefira atualizar uma linha existente a acrescentar outra parecida.
- Mantenha cada arquivo enxuto; se passar de ~150 linhas, resuma o antigo ou divida.
- Escreva em português.

## Projetos conhecidos (semente do INDEX.md)

Crie o `INDEX.md` com estas linhas se ele não existir; os detalhes entram nos arquivos de projeto conforme forem sendo trabalhados.

- site-divino-sabor: landing do restaurante Divino Sabor (Marabá-PA), dark mode dourado/creme, React + Tailwind + Lucide.
- site-vitor-araujo: portfólio do videomaker Vitor Araújo (Curitiba-PR), tema dark, subpáginas.
- site-bazel-variedades: site da loja Bazel Variedades, feito com Claude Code, hero 3D, catálogo e WhatsApp.
- landing-prime-school: proposta de landing para a Prime School (escola de inglês, Goiás), com prévia no Lovable.
- proposta-big-english: prospecção da Big English (escola de inglês, Goiânia-GO), proposta em PDF.
- proposta-anna-bueno-ribas: prospecção do consultório da Anna Bueno Ribas, proposta em PDF e prévia visual.
- proposta-sdm-construcoes-piscinas: prospecção da SDM Construções e Piscinas, proposta em PDF de site profissional.
- crm-fator-marketing: CRM da Fator Marketing (VS Code + Copilot, Vercel, GitHub): follow-up com IA, score, dashboard, propostas, relatórios.
- calculadora-notas: SENAIERS, CRM escolar de notas com login e planos.
- gravafacil: GravaFácil (LinoTech), estúdio de gravação: backend Java, site HTML, login, agendamento, painel admin.
- soci: Soci (soci.site), rede social estilo X com loops e Stories.
- projeto-startup-audio-packet-tracer: projeto acadêmico de rede de startup de áudio (Packet Tracer, servidor Java, painel web).
- camisas-interclasse: planilha HTML editável das camisas do interclasse.
- ingresso-lounge: ingresso em PDF para o lounge, gerado após o pagamento no site.
- espetaculo-cinco-passos: peça teatral "A Cinco Passos de Você" (roteiro e PDFs).
- rap-titas-primordiais: produção do "Rap dos 9 Titãs Primordiais" na voz do usuário.
- prompt-vendedor-chatgpt: projeto de treinar o ChatGPT como vendedor de elite.