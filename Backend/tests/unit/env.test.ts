import { describe, expect, it } from "vitest";
import { parseEnv } from "../../src/config/env";

function validEnv(): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    PORT: "4000",
    APP_BASE_URL: "http://localhost:5173",
    API_BASE_URL: "http://localhost:4000",
    MONGODB_URI: "mongodb://localhost:27017/microlearning_test",
    JWT_ACCESS_SECRET: "test-access-secret-value",
    JWT_REFRESH_SECRET: "test-refresh-secret-value",
    RESET_TOKEN_SECRET: "test-reset-secret-value",
    CSRF_SECRET: "test-csrf-secret-value",
    COOKIE_SECURE: "false",
    CORS_ALLOWED_ORIGINS: "http://localhost:5173,http://localhost:4173",
    GRAPHQL_INTROSPECTION: "true",
    GRAPHQL_DEPTH_LIMIT: "8",
    GRAPHQL_COMPLEXITY_LIMIT: "1000",
    RATE_LIMIT_PUBLIC: "100",
    RATE_LIMIT_AUTH: "10",
    PAYMENT_SESSION_TTL_MINUTES: "10",
    PAYMENT_MOCK_CHECKOUT_ENABLED: "true",
    PAYMENT_PROVIDER_ENABLED: "false",
    UPLOAD_PROVIDER: "local",
    EMAIL_PROVIDER: "mock",
    EMAIL_FROM: "no-reply@example.test",
    LOG_LEVEL: "fatal",
    JOB_SCHEDULER_ENABLED: "false",
    BACKUP_ENABLED: "false"
  };
}

describe("parseEnv", () => {
  it("parses required backend environment variables", () => {
    const parsed = parseEnv(validEnv());

    expect(parsed.PORT).toBe(4000);
    expect(parsed.COOKIE_SECURE).toBe(false);
    expect(parsed.PAYMENT_SESSION_TTL_MINUTES).toBe(10);
    expect(parsed.PAYMENT_MOCK_CHECKOUT_ENABLED).toBe(true);
    expect(parsed.PAYMENT_PROVIDER_ENABLED).toBe(false);
    expect(parsed.CORS_ALLOWED_ORIGINS_LIST).toEqual([
      "http://localhost:5173",
      "http://localhost:4173"
    ]);
  });

  it("fails fast when MONGODB_URI is missing", () => {
    const input = validEnv();
    delete input.MONGODB_URI;

    expect(() => parseEnv(input)).toThrow(/MONGODB_URI/);
  });
});
