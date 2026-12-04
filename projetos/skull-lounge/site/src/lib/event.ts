import cover from "@/assets/hero-woman-shirt.jpg";

/**
 * Valores padrão da festa da vez. Tudo aqui pode ser trocado no painel (aba "Festa"),
 * e o que estiver salvo no Neon tem prioridade.
 */
export const CURRENT_EVENT = {
  title: "SKULL LOUNGE",
  subtitle: "",
  date: "",
  time: "",
  endTime: "",
  venue: "",
  address: "",
  city: "",
  locationMapUrl: "",
  cover,
  salesOpen: true,
  /** Link de convite do grupo do WhatsApp (painel, aba Festa). */
  whatsappGroupUrl: "",
  producer: "Skull Lounge & Nightclub",
  producerAbout:
    "A Skull não tem festa toda semana. Quando a gente anuncia uma data, é porque vai ser especial.",
  ageRating: "18 anos",
  description: "Uma noite só, com a pista cheia e os seus por perto.",
  highlights: [] as string[],
  policy:
    "Documento com foto obrigatório. Cada QR Code vale para a quantidade de pessoas do pedido e é lido uma única vez na entrada.",
  faq: [
    {
      q: "Como recebo meu ingresso?",
      a: "Assim que o pagamento é confirmado, o QR Code aparece na página do pedido e fica disponível em PDF. Salve um print ou baixe o arquivo.",
    },
    {
      q: "Quais formas de pagamento?",
      a: "Pix ou cartão de crédito, pelo checkout seguro da InfinitePay.",
    },
    {
      q: "Posso comprar para amigos?",
      a: "Sim. Escolha a quantidade de cada ingresso. O grupo todo entra junto com o mesmo QR Code, no nome de quem comprou.",
    },
    {
      q: "Posso pedir reembolso?",
      a: "Fale com a Skull pelo WhatsApp para saber as condições de cancelamento.",
    },
  ],
};

export const splitLines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

export const splitParagraphs = (value: string) =>
  value
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
