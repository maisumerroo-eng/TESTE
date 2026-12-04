# BRAVO Menswear
Status: entregue (ajustes) · Atualizado: 2026-11-28
Cliente/contexto: loja de conjuntos masculinos (Ondas, Jacquard, Canelado; 12 cores; P ao GG), venda pelo WhatsApp.
Stack e hospedagem: HTML + CSS + JS puro em `projetos/bravo`; Vercel lê `vercel.json` da raiz (`outputDirectory: projetos/bravo`).
Decisões:
- Estrutura estilo John John; estética de campanha "Hugo Boss"; fotos sem fundo (#F7F7F5).
- Sem preço: "Consulte o preço no WhatsApp"; checkout monta a mensagem e abre wa.me.
- Admin só com telas e ganchos; JS em TODO para o usuário codar.
Pendências: preços, composição do Jacquard e do Canelado, e-mail, CNPJ e endereço (o rodapé precisa de CNPJ e endereço pelo Decreto 7.962/2013).
Links: repo `projetos/bravo`; briefing em `projetos/bravo/docs/briefing.md`.
Aprendizados reutilizáveis: ver `fabrica-sites/aprendizados.md` (seção BRAVO).
