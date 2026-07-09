import { ServerError } from "@apollo/client/errors";
import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "../../src/graphql/errorMap";
import { extractAppError } from "../../src/shared/lib/formErrors";

describe("form error extraction", () => {
  it("maps HTTP 429 ServerError to the localized rate limit message", () => {
    const bodyText = JSON.stringify({
      error: {
        message: "Too many requests. Please retry later.",
        code: "RATE_LIMITED",
        statusCode: 429,
        requestId: "req_rate_limit"
      }
    });
    const serverError = new ServerError("Response not successful: Received status code 429", {
      response: new Response(bodyText, { status: 429 }),
      bodyText
    });

    expect(extractAppError(serverError)).toMatchObject({
      code: "RATE_LIMITED",
      message: getApiErrorMessage("RATE_LIMITED"),
      requestId: "req_rate_limit"
    });
  });
});
