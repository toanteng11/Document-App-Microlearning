import { expressMiddleware } from "@as-integrations/express4";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import path from "node:path";
import { getCorsOptions } from "../config/cors";
import { env } from "../config/env";
import { createGraphQLContext } from "../graphql/context";
import { createApolloServer } from "../graphql/schema";
import { errorMiddleware } from "../middlewares/error.middleware";
import { createGraphQLRateLimitMiddleware } from "../middlewares/rateLimit.middleware";
import { requestLoggingMiddleware } from "../middlewares/requestLogging.middleware";
import { requestIdMiddleware } from "../middlewares/requestId.middleware";
import { securityHeadersMiddleware } from "../middlewares/securityHeaders.middleware";
import { createUploadRouter } from "../modules/upload/upload.routes";
import { NotFoundError } from "../shared/errors";
import { createBaseRouter } from "./routes";

export async function createApp(): Promise<Express> {
  const app = express();
  const apolloServer = createApolloServer();

  await apolloServer.start();

  app.disable("x-powered-by");
  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(requestLoggingMiddleware);
  app.use(cors(getCorsOptions()));
  app.use(cookieParser());
  app.use("/uploads", express.static(path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR)));
  app.use("/upload", createUploadRouter());
  app.use(express.json({ limit: "1mb" }));
  app.use(createBaseRouter());
  app.use(
    "/graphql",
    createGraphQLRateLimitMiddleware(),
    express.json({ limit: "1mb" }),
    expressMiddleware(apolloServer, {
      context: createGraphQLContext
    })
  );
  app.use((_req, _res, next) => {
    next(new NotFoundError("Route not found"));
  });
  app.use(errorMiddleware);

  if (env.NODE_ENV !== "test") {
    app.set("trust proxy", 1);
  }

  return app;
}
