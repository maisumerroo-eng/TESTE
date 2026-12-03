import { describe, expect, it } from "vitest";
import { eventContentSchema, validateImage } from "@/lib/content-schema";

describe("Conteúdo editável do site", () => {
  it("valida evento com data e local definidos pela organização", () => {
    const event = eventContentSchema.parse({
      title: "Noite Skull",
      date: "2026-11-19",
      time: "22h30",
      venue: "Salão escolhido",
      address: "Rua Nova, 30",
      city: "Rio Verde",
      description: "",
      image_path: "events/12345678-1234-1234-1234-123456789abc.jpg",
      published: true,
    });
    expect([event.date, event.time, event.address]).toEqual([
      "2026-11-19",
      "22h30",
      "Rua Nova, 30",
    ]);
  });

  it("rejects images larger than the hosted request budget", () => {
    expect(() => validateImage({ type: "image/jpeg", size: 2 * 1024 * 1024 + 1 })).toThrow();
  });

  it("rejects SVG uploads", () => {
    expect(() => validateImage({ type: "image/svg+xml", size: 100 })).toThrow();
  });
});
