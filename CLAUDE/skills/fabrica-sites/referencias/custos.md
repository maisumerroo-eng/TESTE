# Custos e reserva de mídia (nov/2026)
Fonte única. Números mudam sem aviso: antes de gastar, reconfira com `estimate_image_cost` / `estimate_video_cost` e com o saldo, e diga o total ao usuário. Os outros arquivos apontam para cá. Ao conferir um número, atualize a data da linha.
## Custos
| Item | Custo | Conferido |
|---|---|---|
| Board no Higgsfield (`nano_banana_pro`, 2K, 16:9) | 2 créditos | nov/2026 |
| Board no Runway (Nano Banana Pro, logo como referência) | 20 créditos | nov/2026 |
| Base + 2 estados do board (3 edições) | 6 créditos no Higgsfield, 60 no Runway | nov/2026 |
| Vídeo de hero (1080p, 6 s, sem áudio, só se o usuário pedir vídeo) | de uns 10 a 55 créditos conforme o modelo; cerca de 54 no mais caro | nov/2026 |
| Narração do vídeo de apresentação (ElevenLabs) | cerca de 1 crédito por caractere | nov/2026 |
| Runway, plano grátis (conta do usuário) | saldo visto pelo `whoami`: 460 antes da construtora, 320 depois (29/11/2026); quanto o plano dá de início: verificar. Nano Banana Pro 2K = 20 por imagem | 29/11/2026, conferir com `whoami` antes de gastar |
| MuAPI | saldo 0 | 2026-11-28 |
| Hospedagem HostGator | poucos reais por mês na promoção, mais na renovação; conferir em hostgator.com.br | verificar |
| Publicar e republicar | sem custo | |
## Reserva de mídia (quando faltar crédito)
Ordem: Higgsfield `nano_banana_pro` > Runway Nano Banana Pro (logo do cliente como referência; venceu o Krea na Doce Vício) > Krea.
- Higgsfield no plano grátis (nov/2026): vídeo (MAGI-2, Seedance Mini, Kling 4 Flash) e `gpt_image_2_6` pediram plano Basic mesmo com saldo; `nano_banana_pro` rodou. Não confie só no `estimate_*`. Reconfira com `models_explore` antes de decidir.
- Vídeo sem crédito: Wan 2.2 no Hugging Face (ver `extensoes.md`); a cota ZeroGPU anônima acaba em 1 ou 2 vídeos.
- Modelos pequenos rodam em CPU local, sem cota: profundidade (Depth Anything V2 Small em ONNX), recorte (rembg), Whisper tiny.
- Lovable: crédito pode acabar no meio do build e mensagem na fila gasta mesmo assim. O que fazer está em `modos/hibrido-lovable.md`.
- Contas diferentes por caminho: a chave injetada pelo proxy (ElevenLabs, Vercel) pode ser de outra conta, zerada ou limitada; o conector MCP do mesmo serviço costuma ser a conta do usuário. Teste um e passe para o outro antes de desistir.

Saldos vistos em 01/12/2026: Runway no limite da conta; Krea 0; ElevenLabs 2 de 10000 (renova no ciclo mensal); Canva gerou imagem (limite renovado em 01/12); Higgsfield pede reautorização em claude.ai > Conectores.
