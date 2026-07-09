import type { AppEnv } from "../../config/env";
import { getReleaseMetadata } from "../../config/release";
import type {
  ReleaseReadinessCheck,
  ReleaseReadinessReport,
  ReleaseReadinessStatus
} from "./release-readiness.types";

type EvaluateReleaseReadinessInput = {
  env: AppEnv;
  rawEnv?: NodeJS.ProcessEnv;
  now?: Date;
};

const secretKeys = [
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "RESET_TOKEN_SECRET",
  "CSRF_SECRET"
] as const;

function isProductionLike(environment: string): boolean {
  return environment === "staging" || environment === "production";
}

function isPlaceholder(value: string | undefined | null): boolean {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) {
    return true;
  }

  return [
    "change-me",
    "changeme",
    "replace",
    "placeholder",
    "<",
    "your_",
    "example-secret"
  ].some((token) => normalized.includes(token));
}

function hasLocalhost(value: string): boolean {
  return /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(value);
}

function addSummary(
  summary: ReleaseReadinessReport["summary"],
  status: ReleaseReadinessStatus
): void {
  summary[status] += 1;
}

function buildReportStatus(checks: ReleaseReadinessCheck[]): ReleaseReadinessStatus {
  if (checks.some((check) => check.status === "fail")) {
    return "fail";
  }

  if (checks.some((check) => check.status === "warn")) {
    return "warn";
  }

  return "pass";
}

export function evaluateReleaseReadiness(
  input: EvaluateReleaseReadinessInput
): ReleaseReadinessReport {
  const rawEnv = input.rawEnv ?? process.env;
  const checkedAt = (input.now ?? new Date()).toISOString();
  const productionLike = isProductionLike(input.env.NODE_ENV);
  const metadata = getReleaseMetadata(rawEnv);
  const checks: ReleaseReadinessCheck[] = [];

  const mongoLooksSafe =
    !isPlaceholder(input.env.MONGODB_URI) &&
    (!productionLike || !hasLocalhost(input.env.MONGODB_URI));
  checks.push({
    id: "CFG-S8-01",
    label: "MongoDB URI is configured for the target environment",
    severity: "P0",
    status: mongoLooksSafe ? "pass" : "fail",
    message: mongoLooksSafe
      ? "MONGODB_URI is present and does not look like a release placeholder."
      : "MONGODB_URI is missing, placeholder-like, or points to localhost in staging/production."
  });

  const invalidSecretKeys = secretKeys.filter((key) => isPlaceholder(rawEnv[key] ?? input.env[key]));
  const secretStatus =
    invalidSecretKeys.length === 0 ? "pass" : productionLike ? "fail" : "warn";
  checks.push({
    id: "CFG-S8-02",
    label: "JWT, reset token and CSRF secrets are non-placeholder values",
    severity: "P0",
    status: secretStatus,
    message:
      invalidSecretKeys.length === 0
        ? "Required secrets are configured with non-placeholder values."
        : `Secret keys need non-placeholder values before staging/production: ${invalidSecretKeys.join(
            ", "
          )}.`
  });

  const hasWildcardCors = input.env.CORS_ALLOWED_ORIGINS_LIST.includes("*");
  const hasReleaseLocalCors =
    productionLike && input.env.CORS_ALLOWED_ORIGINS_LIST.some((origin) => hasLocalhost(origin));
  checks.push({
    id: "CFG-S8-03",
    label: "CORS allow-list is explicit",
    severity: "P0",
    status: !hasWildcardCors && !hasReleaseLocalCors ? "pass" : "fail",
    message:
      !hasWildcardCors && !hasReleaseLocalCors
        ? "CORS_ALLOWED_ORIGINS uses explicit origins."
        : "CORS_ALLOWED_ORIGINS must not use wildcard or localhost origins for release."
  });

  checks.push({
    id: "CFG-S8-04",
    label: "Secure cookies are enabled for staging/production",
    severity: "P0",
    status: productionLike && !input.env.COOKIE_SECURE ? "fail" : "pass",
    message:
      productionLike && !input.env.COOKIE_SECURE
        ? "COOKIE_SECURE must be true in staging/production."
        : "Cookie security setting matches the current environment."
  });

  checks.push({
    id: "CFG-S8-05",
    label: "GraphQL introspection decision is release-safe",
    severity: "P0",
    status: productionLike && input.env.GRAPHQL_INTROSPECTION ? "fail" : "pass",
    message:
      productionLike && input.env.GRAPHQL_INTROSPECTION
        ? "GRAPHQL_INTROSPECTION must be false for staging/production release gates."
        : "GraphQL introspection setting is acceptable for this environment."
  });

  checks.push({
    id: "CFG-S8-06",
    label: "CSRF enforcement is enabled for staging/production",
    severity: "P0",
    status: productionLike && !input.env.CSRF_ENABLED ? "fail" : "pass",
    message:
      productionLike && !input.env.CSRF_ENABLED
        ? "CSRF_ENABLED must be true in staging/production."
        : "CSRF enforcement setting is acceptable for this environment."
  });

  const cloudinaryReady =
    input.env.UPLOAD_PROVIDER !== "cloudinary" ||
    (!isPlaceholder(input.env.CLOUDINARY_CLOUD_NAME) &&
      !isPlaceholder(input.env.CLOUDINARY_API_KEY) &&
      !isPlaceholder(input.env.CLOUDINARY_API_SECRET) &&
      input.env.CLOUDINARY_SECURE_URL_ONLY);
  checks.push({
    id: "CFG-S8-07",
    label: "Upload provider configuration is complete",
    severity: "P1",
    status: cloudinaryReady ? "pass" : "warn",
    message: cloudinaryReady
      ? "Upload provider configuration is complete for the selected provider."
      : "Cloudinary requires cloud name, API key, API secret and secure URLs before release."
  });

  const logLevelReleaseSafe = !productionLike || !["trace", "debug"].includes(input.env.LOG_LEVEL);
  checks.push({
    id: "CFG-S8-08",
    label: "Logging level is release-safe",
    severity: "P1",
    status: logLevelReleaseSafe ? "pass" : "warn",
    message: logLevelReleaseSafe
      ? "LOG_LEVEL does not expose overly verbose release logs."
      : "Use info/warn/error/fatal LOG_LEVEL for staging/production release."
  });

  checks.push({
    id: "CFG-S8-09",
    label: "Job scheduler decision is explicit",
    severity: "P1",
    status: rawEnv.JOB_SCHEDULER_ENABLED === undefined ? "warn" : "pass",
    message:
      rawEnv.JOB_SCHEDULER_ENABLED === undefined
        ? "JOB_SCHEDULER_ENABLED is using a default value; record the release decision explicitly."
        : "JOB_SCHEDULER_ENABLED has an explicit release decision."
  });

  checks.push({
    id: "CFG-S8-10",
    label: "Backup decision is explicit",
    severity: "P1",
    status: rawEnv.BACKUP_ENABLED === undefined ? "warn" : "pass",
    message:
      rawEnv.BACKUP_ENABLED === undefined
        ? "BACKUP_ENABLED is using a default value; record the release decision explicitly."
        : "BACKUP_ENABLED has an explicit release decision."
  });

  const summary = {
    pass: 0,
    warn: 0,
    fail: 0
  };
  checks.forEach((check) => addSummary(summary, check.status));

  return {
    serviceName: metadata.name,
    environment: input.env.NODE_ENV,
    version: metadata.version,
    checkedAt,
    overallStatus: buildReportStatus(checks),
    summary,
    checks
  };
}
