# skull-lounge

- Cliente: Skull Lounge (festa/lounge, Goiânia; Espaço Terraço). Site de ingressos: skullingresso.vercel.app (React/Vite + admin; "Um projeto Fator Marketing"). Código-fonte não está no git; projeto Vercel em time que exige autorização (pendente).
- Marca: caveira geométrica em linha dourada, Big Shoulders Display + Manrope, fundo #141210, ouro #D6AE5C.
- 2026-12-03: pesquisa em projetos/skull-lounge/docs/pesquisa-hero.md; board da hero fixa (substitui a capa do admin) no Runway Nano Banana Pro: caveira do logo como escultura de tubo de latão neon, "SKULL" vazado gigante atrás, ingresso dourado com canhoto magenta #FF2E7E como CTA, terraço com LED rosa/violeta. Aguarda aprovação (G2). Runway: 120 créditos.
- Pendente: apagar ingresso falso (~R$9 mil) que travou o dashboard (precisa acesso Vercel/banco e confirmação antes de apagar).
- 2026-12-03: hero nova no código (commits 81b88bb, db229b6, 1793b3d): fundo limpo do board (Runway, `public/assets/hero-palco*.webp`), caveira 3D three.js em tiras de latão com neon (`src/components/hero/SkullScene.tsx`), entra da esquerda girando e gira com o scroll; ingresso dourado com canhoto magenta que rasga; capa do admin virou flyer na chamada final; cabeçalho com "Comprar". Deploy travado: proxy da Vercel sem token válido e deploy por GitHub dá 429. Falta: deploy, apagar pedido fake no admin, DDoS/LGPD.
