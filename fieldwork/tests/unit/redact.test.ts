import { describe, expect, it } from "vitest";
import { redact } from "@/lib/redact";

describe("redact", () => {
  it("removes email addresses", () => {
    expect(redact("Write to jane.doe+orders@example.co.uk today")).toBe("Write to [email removed] today");
  });

  it("removes phone numbers in common formats", () => {
    for (const phone of ["(503) 555-0142", "503-555-0142", "503.555.0142", "+1 503 555 0142", "+44 20 7946 0958", "5035550142"]) {
      expect(redact(`Call ${phone} now`)).toBe("Call [phone removed] now");
    }
  });

  it("removes card-like numbers", () => {
    expect(redact("Card 4111 1111 1111 1111 exp 12/29")).toBe("Card [card number removed] exp 12/29");
    expect(redact("Card 4111-1111-1111-1111.")).toBe("Card [card number removed].");
    expect(redact("378282246310005")).toBe("[card number removed]");
  });

  it("leaves prices, times, dates and short numbers alone", () => {
    const text = "Open 7:00 am to 3:00 pm. A loaf is $8.50, cakes from $65. Refunds within 2 days. Since 2019-2024. Dated 2026-12-28. Order 12345.";
    expect(redact(text)).toBe(text);
  });

  it("handles several items in one text", () => {
    expect(redact("a@b.com or (503) 555-0142, card 5555 5555 5555 4444")).toBe(
      "[email removed] or [phone removed], card [card number removed]",
    );
  });
});
