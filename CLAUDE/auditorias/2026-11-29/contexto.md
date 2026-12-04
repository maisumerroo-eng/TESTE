# Régua da auditoria: o que deu certo (Doce Vício e construtora, nov/2026)

Usuário: dono de agência pequena, fala português (BR), quer sites "mega estilizados", nada genérico, cobra fidelidade total ao board aprovado e economia de token. Avaliou os dois projetos como sucesso e aprovou o fluxo.

## O que funcionou (manter como padrão)
1. Fluxo por partes: hero primeiro com foco total, questionário clicável, pesquisa do nicho, 2-3 boards por IA (Higgsfield nano_banana_pro; Runway Nano Banana Pro quando o Higgsfield cai), escolha, GATE; depois seção por seção até o footer, sempre perguntando "posso seguir?".
2. Ficha da parte: mensagem única, gancho de 2 s, diferencial visível, animação com motivo (no máximo 1 momento forte por parte), design 100%, teste de pronto (desfoque, diferencial em 1 frase, motivo de cada animação, sobreposição com o board).
3. Hero idêntico ao board: base = o próprio board editado (remove só texto, botão e elementos que animam); estados de animação = edições da base, alinhadas (correlação de fase) e com cor igualada; peças (fitas, logo) recortadas do board; texto em HTML com fonte identificada (folha visual de candidatas) e calibrada pela altura das maiúsculas linha a linha; conferência por sobreposição a 50% e mapa de diferença.
4. "Ação na hero": momento assinatura ligado ao nicho (construtora: cortar a fita EM OBRA no botão, metades caem, papel picado, selo "Inaugurado!"; Doce Vício: caneca "foto 3D" em WebGL com mapa de profundidade, vapor, mouse e giroscópio).
5. Paleta tricolor 60-30-10 explicada pela teoria das cores (complementar só na ação). Faixas, painel de cor atrás do objeto, palavra gigante vazada/script em camadas, selo físico no CTA, texto sobreposto ao objeto (estética dos boards do Higgsfield).
6. Celular: pôster lado a lado (título | objeto), nunca empilhar o objeto em cima do texto (o usuário reprovou).
7. Movimento ligado ao scroll em CSS (`animation-timeline: view()`), movimento reduzido sempre.
8. Cardápio/catálogo grande: vitrine na home (1 foto por categoria, 3 colunas também no celular) + página própria com busca, categorias fixas e página do item em `<dialog>` com endereço próprio e pedido pronto no WhatsApp.
9. Entrega "pronto": QA (`qa.mjs`), publicar (Vercel via conector), vídeo de apresentação narrado com voz de vendedor (ElevenLabs eleven_v4 + tags de emoção; Whisper local para sincronizar círculos na palavra; palco HTML + CDP screencast + ffmpeg), 16:9 e 9:16, prints.
10. Prévia sempre dentro do Claude (Artifact). Commit pequeno em português. Nunca inventar dado (PENDENTE).

## O que deu errado e foi corrigido (evitar)
- Peça isolada redesenhada pela IA mudou a perspectiva do board -> usar o próprio board como base.
- Fita/elementos refeitos em CSS ficaram diferentes -> recortar do board.
- Fonte "mais estreita" falsa por causa do acento colado -> medir linha a linha.
- Legenda do vídeo cobrindo o elemento circulado; rolagem suave do site atrapalhando medição; voz calma "desanimada".
- Higgsfield/ElevenLabs/Vercel com contas e créditos diferentes entre proxy e conector.
