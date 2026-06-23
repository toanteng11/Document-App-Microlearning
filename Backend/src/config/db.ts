import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../shared/logger/logger";

const readyStateMap: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting"
};

export async function connectDatabase(uri = env.MONGODB_URI): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000
  });

  logger.info({ databaseState: getDatabaseStatus().status }, "MongoDB connection established");
  return mongoose;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("MongoDB connection closed");
  }
}

export function getDatabaseStatus(): {
  readyState: number;
  status: string;
  isReady: boolean;
} {
  const readyState = mongoose.connection.readyState;

  return {
    readyState,
    status: readyStateMap[readyState] ?? "unknown",
    isReady: readyState === 1
  };
}
