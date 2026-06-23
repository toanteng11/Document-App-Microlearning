import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase, disconnectDatabase } from "../../src/config/db";

let mongoServer: MongoMemoryServer | null = null;

export async function startMemoryDatabase(): Promise<void> {
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
}

export async function clearMemoryDatabase(): Promise<void> {
  const collections = await mongoose.connection.db?.collections();

  if (!collections) {
    return;
  }

  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

export async function stopMemoryDatabase(): Promise<void> {
  await disconnectDatabase();
  await mongoServer?.stop();
  mongoServer = null;
}
