import { describe, expect, it } from "vitest";
import { parseEnv } from "../../src/config/env";
import { evaluateReleaseReadiness } from "../../src/modules/ops/release-readiness.service";

function buildEnv(overrides: NodeJS.ProcessEnv = {}) {
  const source: NodeJS.ProcessEnv = {
    NODE_ENV: "production",
    APP_BASE_URL: "https://app.example.test",
    API_BASE_URL: "https://api.example.test",
    MONGODB_URI: "mongodb+srv://release-user:release-pass@cluster.example.test/microlearning",
    JWT_ACCESS_SECRET: "release-access-secret-123",
    JWT_REFRESH_SECRET: "release-refresh-secret-123",
    RESET_TOKEN_SECRET: "release-reset-secret-123",
    CSRF_SECRET: "release-csrf-secret-123",
    COOKIE_SECURE: "true",
    CORS_ALLOWED_ORIGINS: "https://app.example.test",
    GRAPHQL_INTROSPECTION: "false",
    CSRF_ENABLED: "true",
    UPLOAD_PROVIDER: "cloudinary",
    CLOUDINARY_CLOUD_NAME: "demo-cloud",
    CLOUDINARY_API_KEY: "1234567890",
    CLOUDINARY_API_SECRET: "cloudinary-secret-123",
    CLOUDINARY_SECURE_URL_ONLY: "true",
    LOG_LEVEL: "info",
    JOB_SCHEDULER_ENABLED: "false",
    BACKUP_ENABLED: "true",
    ...overrides
  };

  return {
    rawEnv: source,
    env: parseEnv(source)
  };
}

describe("release readiness service", () => {
  it("passes a production-like environment with explicit release-safe decisions", () => {
    const input = buildEnv();
    const report = evaluateReleaseReadiness({
      env: input.env,
      rawEnv: input.rawEnv,
      now: new Date("2026-07-02T00:00:00.000Z")
    });

    expect(report.overallStatus).toBe("pass");
    expect(report.summary.fail).toBe(0);
    expect(report.checks).toHaveLength(10);
    expect(report.checkedAt).toBe("2026-07-02T00:00:00.000Z");
  });

  it("fails the release gate for unsafe staging or production configuration", () => {
    const input = buildEnv({
      MONGODB_URI: "mongodb://localhost:27017/microlearning",
      COOKIE_SECURE: "false",
      CORS_ALLOWED_ORIGINS: "*",
      GRAPHQL_INTROSPECTION: "true",
      CSRF_ENABLED: "false"
    });
    const report = evaluateReleaseReadiness({
      env: input.env,
      rawEnv: input.rawEnv
    });
    const failedCheckIds = report.checks
      .filter((check) => check.status === "fail")
      .map((check) => check.id);

    expect(report.overallStatus).toBe("fail");
    expect(failedCheckIds).toEqual(
      expect.arrayContaining(["CFG-S8-01", "CFG-S8-03", "CFG-S8-04", "CFG-S8-05", "CFG-S8-06"])
    );
  });

  it("warns, without failing, when local explicit ops decisions are missing", () => {
    const input = buildEnv({
      NODE_ENV: "development",
      MONGODB_URI: "mongodb://localhost:27017/microlearning_dev",
      COOKIE_SECURE: "false",
      GRAPHQL_INTROSPECTION: "true",
      CSRF_ENABLED: "false",
      UPLOAD_PROVIDER: "local",
      CLOUDINARY_CLOUD_NAME: undefined,
      CLOUDINARY_API_KEY: undefined,
      CLOUDINARY_API_SECRET: undefined,
      JOB_SCHEDULER_ENABLED: undefined,
      BACKUP_ENABLED: undefined
    });
    const report = evaluateReleaseReadiness({
      env: input.env,
      rawEnv: input.rawEnv
    });

    expect(report.overallStatus).toBe("warn");
    expect(report.summary.fail).toBe(0);
    expect(report.checks.find((check) => check.id === "CFG-S8-09")?.status).toBe("warn");
    expect(report.checks.find((check) => check.id === "CFG-S8-10")?.status).toBe("warn");
  });
});
