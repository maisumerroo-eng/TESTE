import { describe, expect, it } from "vitest";
import {
  allowedFor,
  cartTotal,
  countPaidTickets,
  describeOrder,
  parseBRLToCents,
  parseCart,
  whatsappLink,
  type TicketCategory,
} from "@/lib/tickets";

const homem: TicketCategory = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Ingresso Homem",
  description: "",
  price_cents: 3500,
  tone: "male",
  active: true,
  sort_order: 0,
};
const mulher: TicketCategory = {
  ...homem,
  id: "22222222-2222-4222-8222-222222222222",
  name: "Ingresso Mulher",
  price_cents: 0,
  tone: "female",
};

describe("carrinho com categorias do painel", () => {
  it("soma pelo preço cadastrado da categoria", () => {
    expect(
      cartTotal(
        [
          { type: homem.id, qty: 2 },
          { type: mulher.id, qty: 3 },
        ],
        [homem, mulher],
      ),
    ).toBe(7000);
  });
  it("ignora categorias que não existem mais", () => {
    expect(cartTotal([{ type: "33333333-3333-4333-8333-333333333333", qty: 1 }], [homem])).toBe(0);
  });
  it("recusa mais de 10 ingressos por pedido e ids inválidos", () => {
    expect(parseCart(`${homem.id}:6,${mulher.id}:5`)).toEqual([]);
    expect(parseCart("lounge:1")).toEqual([]);
    expect(parseCart(`${homem.id}:2`)).toEqual([{ type: homem.id, qty: 2 }]);
  });
  it("não conta entradas grátis para a meta do afiliado", () => {
    expect(
      countPaidTickets([
        { type: homem.id, qty: 1, priceCents: 3500 },
        { type: mulher.id, qty: 2, priceCents: 0 },
      ]),
    ).toBe(1);
  });
  it("descreve pedidos novos e antigos", () => {
    expect(
      describeOrder({
        items: [{ type: homem.id, qty: 2, name: "Ingresso Homem" }],
        ticket_type: homem.id,
        quantity: 2,
      }),
    ).toBe("2x Ingresso Homem");
    expect(describeOrder({ items: null, ticket_type: "lounge", quantity: 1 })).toBe(
      "1x Homem Open Bar",
    );
  });
});

describe("ingresso por sexo da conta", () => {
  const todos: TicketCategory = {
    ...homem,
    id: "33333333-3333-4333-8333-333333333333",
    tone: "neutral",
  };
  const lista = [homem, mulher, todos];
  it("homem vê ingressos de homem e os para todos", () => {
    expect(lista.filter(allowedFor("male")).map((c) => c.id)).toEqual([homem.id, todos.id]);
  });
  it("mulher vê ingressos de mulher e os para todos", () => {
    expect(lista.filter(allowedFor("female")).map((c) => c.id)).toEqual([mulher.id, todos.id]);
  });
  it("sem conta mostra tudo (a compra pede login)", () => {
    expect(lista.filter(allowedFor(undefined))).toHaveLength(3);
  });
});

describe("utilitários do painel", () => {
  it("lê preços em reais", () => {
    expect(parseBRLToCents("35")).toBe(3500);
    expect(parseBRLToCents("35,50")).toBe(3550);
    expect(parseBRLToCents("R$ 1.234,50")).toBe(123450);
    expect(parseBRLToCents("")).toBeNull();
  });
  it("monta link do WhatsApp com DDI do Brasil", () => {
    expect(whatsappLink("(64) 99933-2113", "oi")).toBe("https://wa.me/5564999332113?text=oi");
  });
});
