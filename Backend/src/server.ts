import http from "node:http";
import { createApp } from "./app/createApp";
import { connectDatabase, disconnectDatabase } from "./config/db";
import { env } from "./config/env";
import { logger } from "./shared/logger/logger";

type NodeListenError = Error & {
  code?: string;
  port?: number;
};

async function bootstrap(): Promise<void> {
  const app = await createApp();

  await connectDatabase();

  const server = http.createServer(app);

  server.on("error", async (error: NodeListenError) => {
    if (error.code === "EADDRINUSE") {
      logger.error(
        {
          port: env.PORT,
          code: error.code
        },
        "Backend port is already in use. Stop the existing process or change PORT in .env."
      );
    } else {
      logger.fatal({ err: error }, "Backend server failed");
    }

    await disconnectDatabase();
    process.exit(1);
  });

  server.listen(env.PORT, () => {
    logger.info(
      {
        port: env.PORT,
        environment: env.NODE_ENV,
        graphqlPath: "/graphql"
      },
      "Microlearning backend is running"
    );
  });

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    logger.info({ signal }, "Shutting down backend");

    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

void bootstrap().catch((error) => {
  logger.fatal({ err: error }, "Backend failed to start");
  process.exit(1);
});
