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
    JWT_ACCESS_TTL_MINUTES: "15",
    JWT_REFRESH_TTL_DAYS: "30",
    REFRESH_TOKEN_ROTATION_ENABLED: "true",
    BCRYPT_COST: "10",
    PASSWORD_RESET_TTL_MINUTES: "15",
    ACCESS_TOKEN_COOKIE_NAME: "accessToken",
    REFRESH_TOKEN_COOKIE_NAME: "refreshToken",
    CSRF_COOKIE_NAME: "csrfToken",
    CSRF_ENABLED: "false",
    ADMIN_EMAIL: "admin@example.test",
    ADMIN_PASSWORD: "AdminPassword123",
    ADMIN_FULL_NAME: "System Admin",
    PAYMENT_SESSION_TTL_MINUTES: "10",
    PAYMENT_MOCK_CHECKOUT_ENABLED: "true",
    PAYMENT_PROVIDER_ENABLED: "false",
    VIDEO_COMPLETION_THRESHOLD_PERCENT: "80",
    UPLOAD_PROVIDER: "local",
    UPLOAD_MAX_AVATAR_MB: "2",
    UPLOAD_MAX_IMAGE_MB: "5",
    UPLOAD_MAX_VIDEO_MB: "500",
    UPLOAD_RATE_LIMIT: "20",
    UPLOAD_ORPHAN_GRACE_HOURS: "24",
    LOCAL_UPLOAD_DIR: "storage/test-uploads",
    CLOUDINARY_SECURE_URL_ONLY: "true",
    EMAIL_PROVIDER: "mock",
    EMAIL_FROM: "no-reply@example.test",
    LOG_LEVEL: "fatal",
    JOB_SCHEDULER_ENABLED: "false",
    AUDIT_RETENTION_DAYS: "365",
    BACKUP_ENABLED: "false"
  };
}

describe("parseEnv", () => {
  it("parses required backend environment variables", () => {
    const parsed = parseEnv(validEnv());

    expect(parsed.PORT).toBe(4000);
    expect(parsed.COOKIE_SECURE).toBe(false);
    expect(parsed.JWT_ACCESS_TTL_MINUTES).toBe(15);
    expect(parsed.JWT_REFRESH_TTL_DAYS).toBe(30);
    expect(parsed.BCRYPT_COST).toBe(10);
    expect(parsed.ADMIN_EMAIL).toBe("admin@example.test");
    expect(parsed.PAYMENT_SESSION_TTL_MINUTES).toBe(10);
    expect(parsed.PAYMENT_MOCK_CHECKOUT_ENABLED).toBe(true);
    expect(parsed.PAYMENT_PROVIDER_ENABLED).toBe(false);
    expect(parsed.VIDEO_COMPLETION_THRESHOLD_PERCENT).toBe(80);
    expect(parsed.UPLOAD_PROVIDER).toBe("local");
    expect(parsed.UPLOAD_MAX_AVATAR_MB).toBe(2);
    expect(parsed.CLOUDINARY_SECURE_URL_ONLY).toBe(true);
    expect(parsed.AUDIT_RETENTION_DAYS).toBe(365);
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

  it("requires Cloudinary credentials when Cloudinary provider is selected", () => {
    const input = validEnv();
    input.UPLOAD_PROVIDER = "cloudinary";

    expect(() => parseEnv(input)).toThrow(/CLOUDINARY_CLOUD_NAME/);
  });
});
