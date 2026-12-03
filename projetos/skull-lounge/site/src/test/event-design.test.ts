import { describe, expect, it } from "vitest";
import { CURRENT_EVENT } from "@/lib/event";
import { formatDateParts } from "@/lib/dates";

describe("Dados iniciais do evento", () => {
  it("não publica data, horário ou endereço inventados", () => {
    expect(CURRENT_EVENT.date).toBe("");
    expect([CURRENT_EVENT.time, CURRENT_EVENT.endTime]).toEqual(["", ""]);
    // Local, endereço e cidade vêm só do painel.
    expect([CURRENT_EVENT.venue, CURRENT_EVENT.address, CURRENT_EVENT.city]).toEqual(["", "", ""]);
  });

  it("mostra um rótulo seguro quando a data ainda não foi cadastrada", () => {
    expect(formatDateParts("").long).toBe("Data a anunciar");
  });
});
