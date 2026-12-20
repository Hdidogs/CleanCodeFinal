import { describe, expect, it } from "vitest";
import { InvalidCardError } from "../../../src/domain/card/InvalidCardError.js";
import { ModulePath } from "../../../src/domain/card/ModulePath.js";

describe("ModulePath", () => {
  it("removes surrounding spaces", () => {
    expect(ModulePath.from("  src/order/OrderService.ts ").value).toBe(
      "src/order/OrderService.ts",
    );
  });

  it.each(["", "   "])("rejects the blank path '%s'", (blankPath) => {
    expect(() => ModulePath.from(blankPath)).toThrow(InvalidCardError);
  });
});
