import type { CorsOptions } from "cors";
import { env } from "./env";

export function getCorsOptions(): CorsOptions {
  return {
    credentials: true,
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (env.CORS_ALLOWED_ORIGINS_LIST.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin is not allowed by CORS"));
    }
  };
}
