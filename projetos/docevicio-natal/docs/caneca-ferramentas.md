# Caneca sem Higgsfield: passo a passo nas ferramentas grátis

**Atalho:** Krea e Runway têm conector oficial. Adicione em claude.ai/customize/connectors (conector personalizado) e abra uma sessão nova: aí eu gero direto, sem você copiar prompt.
- Krea: `https://api.krea.ai/mcp`
- Runway: `https://mcp.runwayml.com/mcp` (Kling e Veo vêm junto)

Sem conector: você gera com a sua conta e me manda os arquivos aqui no chat. Eu faço encode, encaixo no site, rodo o QA e mando o preview.
Prompts: os mesmos de `caneca.md` (em inglês, cole como estão).

## Planos grátis (pesquisa de 2026-11-28; confira na tela de preço antes)
| Ferramenta | Grátis | Serve para | Atenção |
|---|---|---|---|
| **Krea** | 100 unidades por dia, sem cartão | foto da caneca com o logo | uso comercial só no pago; vídeo no grátis é incerto |
| **OpenArt** | 40 créditos no cadastro (7 dias) + 50 entrando no Discord | foto de reserva | teste é só uso pessoal |
| **Google Flow (Veo 3.1)** | 50 créditos por dia para quem não assina | **vídeo** (melhor opção grátis) | ver se o vídeo grátis sai com marca d'água visível |
| **Kling** | cerca de 66 créditos por mês (5 s em 720p custa uns 30) | vídeo de reserva | grátis tem marca d'água e não faz 1080p |
| **Runway** | 125 créditos uma vez só | finalização (upscale, ajuste) | marca d'água no grátis; modelo mais novo só no pago |

**Uso comercial:** o site é de uma cliente. Krea grátis e OpenArt em teste dizem "uso pessoal". Para publicar, o mais seguro é a foto sair de uma ferramenta que permita uso comercial no grátis, ou pagar um mês do plano básico só para gerar. Confira os termos antes de publicar.

## 1. Foto da caneca (Krea; OpenArt de reserva)
1. Entre em krea.ai › Image (ou "Edit" se quiser partir do logo).
2. Envie o logo (`site/img/logo.png`, eu te mando se precisar) como **imagem de referência**.
3. Cole o prompt da foto de `caneca.md`. Formato **1:1 (quadrado)**, maior resolução disponível.
4. Gere 2 a 4 variações. Escolha a que tem o **logo certo e legível**, sem texto extra, cerâmica perfeita e fundo creme liso.
5. Baixe em PNG ou JPG, na maior resolução, e me mande.

OpenArt: mesmo processo (Create › Image, referência do logo, prompt, 1:1).

## 2. Vídeo da caneca (Google Flow; Kling de reserva)
1. labs.google/flow › novo projeto › **Frames to Video** (ou Image to Video).
2. Primeiro quadro: a foto aprovada da caneca.
3. Cole o prompt do vídeo de `caneca.md`. Duração entre 6 e 8 s, **sem áudio** se der para escolher, formato quadrado ou 16:9 (eu recorto).
4. Gere, assista: a caneca não pode deformar, o logo não pode mudar, sem cortes. Baixe em MP4.

Kling: klingai.com › Image to Video › foto como primeiro quadro › prompt › 5 s. Se sair marca d'água no canto, me avisa: eu recorto se ela ficar longe da caneca.

## 3. Finalização (Runway, só se precisar)
- Vídeo borrado ou pequeno: Runway › Upscale.
- Tudo certo já no Flow: pule esta etapa e economize os 125 créditos.

## O que me mandar
- `caneca.png` (ou jpg): a foto escolhida
- `caneca.mp4`: o vídeo
Eu faço: recorte 1:1, encode desktop (1024, CRF 20) e celular (720, CRF 23), `CANECA = true`, QA, preview.
