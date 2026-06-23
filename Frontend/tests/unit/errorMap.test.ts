import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "../../src/graphql/errorMap";

describe("getApiErrorMessage", () => {
  it("maps known API error codes to friendly messages", () => {
    expect(getApiErrorMessage("FORBIDDEN")).toContain("không có quyền");
    expect(getApiErrorMessage("PAYMENT_SESSION_EXPIRED")).toContain("hết hạn");
  });

  it("falls back to an internal error message for unknown codes", () => {
    expect(getApiErrorMessage("SOMETHING_ELSE")).toContain("Hệ thống");
  });
});
