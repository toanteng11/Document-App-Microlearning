import type { CorsOptions } from "cors";
import { env } from "./env";

const developmentOrigins = [
  "http://localhost:4000",
  "http://127.0.0.1:4000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://studio.apollographql.com",
  "https://sandbox.embed.apollographql.com"
];

function getAllowedOrigins(): string[] {
  if (env.NODE_ENV === "production" || env.NODE_ENV === "staging") {
    return env.CORS_ALLOWED_ORIGINS_LIST;
  }

  return Array.from(new Set([...env.CORS_ALLOWED_ORIGINS_LIST, ...developmentOrigins]));
}

export function getCorsOptions(): CorsOptions {
  return {
    credentials: true,
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (getAllowedOrigins().includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin is not allowed by CORS"));
    }
  };
}
