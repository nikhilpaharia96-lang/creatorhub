import { describe, it, expect } from "vitest";
import { isValidCompareAt } from "./pricing";

describe("isValidCompareAt", () => {
  it("accepts a compare-at price higher than the price", () => {
    expect(isValidCompareAt(149900, 299900)).toBe(true);
  });
  it("rejects a compare-at price equal to the price", () => {
    expect(isValidCompareAt(149900, 149900)).toBe(false);
  });
  it("rejects a compare-at price lower than the price", () => {
    expect(isValidCompareAt(149900, 99900)).toBe(false);
  });
  it("accepts null or undefined (no strike-through price)", () => {
    expect(isValidCompareAt(149900, null)).toBe(true);
    expect(isValidCompareAt(149900, undefined)).toBe(true);
  });
});
