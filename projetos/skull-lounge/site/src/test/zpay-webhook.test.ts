import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyZPayWebhookSignature } from "@/lib/zpay-webhook";

describe("Z.PAY webhook signature", () => {
  const secret = "zwhsec_test";
  const timestamp = "1800000000";
  const body = '{"event":"payment.paid"}';
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");

  it("accepts a valid signature within the allowed time window", () => {
    expect(verifyZPayWebhookSignature(body, timestamp, signature, secret, 1_800_000_000)).toBe(
      true,
    );
  });

  it("rejects a modified body or signature", () => {
    expect(
      verifyZPayWebhookSignature(`${body} `, timestamp, signature, secret, 1_800_000_000),
    ).toBe(false);
    expect(verifyZPayWebhookSignature(body, timestamp, "0".repeat(64), secret, 1_800_000_000)).toBe(
      false,
    );
  });

  it("rejects timestamps outside the five-minute window", () => {
    expect(verifyZPayWebhookSignature(body, timestamp, signature, secret, 1_800_030_001)).toBe(
      false,
    );
  });
});
