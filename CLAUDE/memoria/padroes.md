# Padrões reutilizáveis

Detalhe técnico mora nas skills; aqui só o ponteiro e a decisão.

- Site ou loja: skill `fabrica-sites` (modos Híbrido, Higgsfield, Image to HTML); playbooks em `negocios/`.
- Estrutura de e-commerce HTML puro: a do BRAVO (`projetos/bravo`), descrita em `fabrica-sites/modos/hibrido-lovable.md` §5.
- Checkout sem backend: sacola no localStorage + mensagem pronta para `wa.me`.
- Fotos de produto "sem fundo": modelo de frente, peça em ghost mannequin, modelo de costas, flat lay; fundo igual ao `--branco` do site.
- QA antes de entregar: `fabrica-sites/scripts/qa.mjs` em 390 e 1440 até "OK".
- Deploy estático: Vercel com `outputDirectory` = pasta do projeto (`vercel.json` na raiz do repo serve o BRAVO).
- Projeto novo no repo: `projetos/<slug>/` com `docs/` (briefing, negocio, ref, copy, qa) e `README.md`; arquivo em `CLAUDE/memoria/projetos/<slug>.md`; linha no INDEX.
- UX e cor: checklist de `fabrica-sites/ux-retencao.md` (um acento só no CTA, AA 4.5:1, uma ação por dobra, urgência e depoimento só reais).
- Movimento no scroll: CSS `animation-timeline: view()` dentro de `@supports` + `prefers-reduced-motion:no-preference`; usar `scale`/`translate` individuais para não brigar com `transform` do hover.
