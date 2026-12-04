import { describe, expect, it } from "vitest";
import {
  getGoogleMapsDirectionsUrl,
  getGoogleMapsEmbedUrl,
  isGoogleMapsUrl,
} from "@/lib/google-maps";

describe("Links de localização do Google Maps", () => {
  it("aceita apenas links HTTPS de domínios do Google Maps", () => {
    expect(isGoogleMapsUrl("https://maps.google.com/?q=Skull")).toBe(true);
    expect(isGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
    expect(isGoogleMapsUrl("http://maps.google.com/?q=Skull")).toBe(false);
    expect(isGoogleMapsUrl("https://google.com.attacker.test/maps")).toBe(false);
    expect(isGoogleMapsUrl("https://goo.gl/abc123")).toBe(false);
  });

  it("usa o destino do link no mapa incorporado", () => {
    expect(
      getGoogleMapsEmbedUrl(
        "https://www.google.com/maps/place/Skull+Lounge/@-23.55,-46.63,15z",
        "Endereço antigo",
      ),
    ).toBe("https://www.google.com/maps?q=Skull%20Lounge&output=embed");
  });

  it("mantém links de incorporação e usa endereço como alternativa", () => {
    expect(
      getGoogleMapsEmbedUrl("https://www.google.com/maps/embed?pb=abc", "Rua Skull, São Paulo"),
    ).toBe("https://www.google.com/maps/embed?pb=abc");
    expect(getGoogleMapsEmbedUrl("", "Rua Skull, São Paulo")).toBe(
      "https://www.google.com/maps?q=Rua%20Skull%2C%20S%C3%A3o%20Paulo&output=embed",
    );
  });

  it("nunca incorpora URL de outro domínio e mantém o link para abrir a rota", () => {
    expect(getGoogleMapsEmbedUrl("https://attacker.test/map", "Rua Skull")).toBe(
      "https://www.google.com/maps?q=Rua%20Skull&output=embed",
    );
    expect(getGoogleMapsDirectionsUrl("https://maps.app.goo.gl/abc123", "")).toBe(
      "https://maps.app.goo.gl/abc123",
    );
  });
});
