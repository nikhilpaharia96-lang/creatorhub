import { describe, it, expect } from "vitest";
import { discountPercent, formatCountPlus, formatPrice, showingRange } from "./format";

describe("formatPrice", () => {
  it("formats whole-rupee paise amounts without decimals", () => {
    expect(formatPrice(149900)).toContain("1,499");
    expect(formatPrice(149900)).not.toContain(".");
  });
  it("keeps decimals for non-whole amounts", () => {
    expect(formatPrice(149950)).toContain("1,499.50");
  });
});

describe("formatCountPlus", () => {
  it("shows the exact number with + below 1,000", () => {
    expect(formatCountPlus(980)).toBe("980+");
    expect(formatCountPlus(0)).toBe("0+");
  });
  it("abbreviates thousands to one decimal", () => {
    expect(formatCountPlus(2500)).toBe("2.5k+");
    expect(formatCountPlus(1800)).toBe("1.8k+");
  });
  it("drops a trailing .0", () => {
    expect(formatCountPlus(2000)).toBe("2k+");
  });
  it("truncates rather than rounds up (never overstates)", () => {
    expect(formatCountPlus(2999)).toBe("2.9k+");
  });
  it("supports an upper-case K for sales figures", () => {
    expect(formatCountPlus(5200, { upperK: true })).toBe("5.2K+");
  });
});

describe("discountPercent", () => {
  it("computes a whole-number percentage", () => {
    expect(discountPercent(149900, 299900)).toBe(50);
    expect(discountPercent(39900, 99900)).toBe(60);
  });
  it("returns null when there is no original price", () => {
    expect(discountPercent(149900, null)).toBeNull();
  });
  it("returns null when the original price is not higher", () => {
    expect(discountPercent(149900, 149900)).toBeNull();
    expect(discountPercent(149900, 99900)).toBeNull();
  });
});

describe("showingRange", () => {
  it("returns the first page range", () => {
    expect(showingRange(1, 5, 24)).toEqual({ from: 1, to: 5 });
  });
  it("clamps the last page to the total", () => {
    expect(showingRange(5, 5, 24)).toEqual({ from: 21, to: 24 });
  });
  it("returns zeros for an empty list", () => {
    expect(showingRange(1, 5, 0)).toEqual({ from: 0, to: 0 });
  });
});
