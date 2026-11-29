# Extensões para a operação de sites

Pesquisado em nov/2026. Contagens de estrelas variam; confira o repo antes de instalar. Custos e reserva de mídia: `referencias/custos.md`.
Cortado em 2026-11-29 por estar fora do escopo (proxy de modelo grátis, roteador de modelos, ccusage, repomix, marketplaces de plugins, Context7): recuperável no git.

## Já disponíveis nesta conta (não instalar de novo)
| O quê | Para quê |
|---|---|
| Higgsfield (conector) | boards e imagem/vídeo; precisa autorizar em claude.ai > conectores |
| Runway (conector) | reserva dos boards |
| Lovable (conector) | CSS e imagens, só no modo Híbrido |
| Figma (conector) | `generate_image` de reserva |
| Vercel (conector + `api.vercel.com`) | publicação |
| Playwright + Chromium pré-instalados | `scripts/qa.mjs` |
| `frontend-design`, `impeccable`, `web-design-guidelines`, `emil-design-eng` | consulta pontual; o fluxo é a fabrica-sites |
| shadcn MCP, 21st.dev Magic MCP | componentes, se o projeto for React |

## Conectores de imagem e vídeo (alternativas ao Higgsfield)
Adicionar em claude.ai/customize/connectors > conector personalizado > URL abaixo > entrar com a conta (OAuth, sem chave). Vale a partir da próxima sessão.
| Serviço | URL MCP (nov/2026: responde 401 = existe) | Modelos |
|---|---|---|
| Krea (oficial) | `https://api.krea.ai/mcp` | Krea 3, Veo 3.1 (vídeo) |
| Runway (oficial) | `https://mcp.runwayml.com/mcp` | Kling 3.0, Veo 3.1, Seedance 2.5, Gen-4.5, GPT Image 2, Nano Banana Pro |
- Kling não tem MCP oficial: chega pelo Runway ou pela MuAPI (`api.muapi.ai`, host conectado nesta conta).
- "Open Higgsfield" (github.com/Anil-matcha/Open-Generative-AI e cópias) é só uma interface sobre a MuAPI: precisa de saldo MuAPI.
- Google Flow: sem MCP; Veo pela API do Google Cloud exige projeto e cobrança.

## Vídeo grátis sem conta: Spaces do Hugging Face
- `pip install gradio_client`; `Client("zerogpu-aoti/wan2-2-fp8da-aoti-faster").predict(input_image=handle_file(img), prompt=..., duration_seconds=5, api_name="/generate_video")`. Imagem para vídeo, 640 px, cerca de 2 min na fila grátis.
- Reservas: `multimodalart/wan2-1-fast`, `Lightricks/ltx-video-distilled` (`/image_to_video`). Licença: Apache 2.0 (Wan); LTX, ver o repo antes de uso comercial.
- Recorte local para objeto sobre a página: `rembg` (`pip install "rembg[cpu]"`), usado por `scripts/recorta_fundo.py` e `quadros_alfa.py` com `--segmentar`.

## Regra de instalação
Antes de instalar qualquer coisa: qual passo usa, quanto contexto custa, e se algo já disponível resolve. Na dúvida, não instale.
