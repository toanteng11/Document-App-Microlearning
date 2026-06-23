import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "../../src/graphql/errorMap";

describe("getApiErrorMessage", () => {
  it("maps known API error codes to friendly messages", () => {
    expect(getApiErrorMessage("FORBIDDEN")).toContain("permission");
    expect(getApiErrorMessage("PAYMENT_SESSION_EXPIRED")).toContain("expired");
  });

  it("falls back to an internal error message for unknown codes", () => {
    expect(getApiErrorMessage("SOMETHING_ELSE")).toContain("system");
  });
});
