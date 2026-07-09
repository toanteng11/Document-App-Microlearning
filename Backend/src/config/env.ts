import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const booleanFromString = z.preprocess((value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return value;
}, z.boolean());

const optionalString = z.preprocess((value) => {
  if (value === "") {
    return undefined;
  }

  return value;
}, z.string().optional());

const envSchema = z
  .object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_BASE_URL: z.string().url(),
  API_BASE_URL: z.string().url(),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be at least 16 characters"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 characters"),
  RESET_TOKEN_SECRET: z.string().min(16, "RESET_TOKEN_SECRET must be at least 16 characters"),
  CSRF_SECRET: z.string().min(16, "CSRF_SECRET must be at least 16 characters"),

  COOKIE_DOMAIN: optionalString,
  COOKIE_SECURE: booleanFromString.default(false),
  CORS_ALLOWED_ORIGINS: z.string().min(1),

  GRAPHQL_INTROSPECTION: booleanFromString.default(true),
  GRAPHQL_DEPTH_LIMIT: z.coerce.number().int().positive().default(8),
  GRAPHQL_COMPLEXITY_LIMIT: z.coerce.number().int().positive().default(1000),
  RATE_LIMIT_PUBLIC: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_AUTH: z.coerce.number().int().positive().default(10),

  PAYMENT_SESSION_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  PAYMENT_MOCK_CHECKOUT_ENABLED: booleanFromString.default(true),
  PAYMENT_PROVIDER_ENABLED: booleanFromString.default(false),
  VIDEO_COMPLETION_THRESHOLD_PERCENT: z.coerce.number().int().min(1).max(100).default(80),

  JWT_ACCESS_TTL_MINUTES: z.coerce.number().int().min(1).max(60).default(15),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  REFRESH_TOKEN_ROTATION_ENABLED: booleanFromString.default(true),
  BCRYPT_COST: z.coerce.number().int().min(10).max(14).default(12),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(5).max(60).default(15),
  ACCESS_TOKEN_COOKIE_NAME: z.string().min(1).default("accessToken"),
  REFRESH_TOKEN_COOKIE_NAME: z.string().min(1).default("refreshToken"),
  CSRF_COOKIE_NAME: z.string().min(1).default("csrfToken"),
  CSRF_ENABLED: booleanFromString.default(false),
  ADMIN_EMAIL: z.string().email().default("admin@example.test"),
  ADMIN_PASSWORD: optionalString,
  ADMIN_FULL_NAME: z.string().trim().min(2).max(100).default("System Admin"),

  UPLOAD_PROVIDER: z.enum(["local", "cloudinary"]).default("local"),
  UPLOAD_MAX_AVATAR_MB: z.coerce.number().int().positive().default(2),
  UPLOAD_MAX_IMAGE_MB: z.coerce.number().int().positive().default(5),
  UPLOAD_MAX_VIDEO_MB: z.coerce.number().int().positive().default(500),
  UPLOAD_RATE_LIMIT: z.coerce.number().int().positive().default(20),
  UPLOAD_ORPHAN_GRACE_HOURS: z.coerce.number().int().positive().default(24),
  LOCAL_UPLOAD_DIR: z.string().min(1).default("storage/uploads"),
  CLOUDINARY_CLOUD_NAME: optionalString,
  CLOUDINARY_API_KEY: optionalString,
  CLOUDINARY_API_SECRET: optionalString,
  CLOUDINARY_UPLOAD_FOLDER: optionalString,
  CLOUDINARY_SECURE_URL_ONLY: booleanFromString.default(true),
  STORAGE_BUCKET: z.string().default("local-dev"),
  STORAGE_REGION: optionalString,
  STORAGE_ACCESS_KEY_ID: optionalString,
  STORAGE_SECRET_ACCESS_KEY: optionalString,

  EMAIL_PROVIDER: z.string().default("mock"),
  EMAIL_FROM: z.string().email().default("no-reply@example.test"),
  SMTP_HOST: optionalString,
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,

  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
  SENTRY_DSN: optionalString,
  JOB_SCHEDULER_ENABLED: booleanFromString.default(false),
  AUDIT_RETENTION_DAYS: z.coerce.number().int().positive().default(365),
  BACKUP_ENABLED: booleanFromString.default(false)
  })
  .superRefine((value, context) => {
    if (value.UPLOAD_PROVIDER !== "cloudinary") {
      return;
    }

    for (const key of [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET"
    ] as const) {
      if (!value[key]) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `${key} is required when UPLOAD_PROVIDER=cloudinary`
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema> & {
  CORS_ALLOWED_ORIGINS_LIST: string[];
};

export function parseEnv(source: NodeJS.ProcessEnv): AppEnv {
  const parsed = envSchema.safeParse(source);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return {
    ...parsed.data,
    CORS_ALLOWED_ORIGINS_LIST: parsed.data.CORS_ALLOWED_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  };
}

export const env = parseEnv(process.env);
