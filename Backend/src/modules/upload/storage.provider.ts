import { env } from "../../config/env";
import type { StorageProvider } from "./upload.types";
import { CloudinaryStorageProvider } from "./cloudinary-storage.provider";
import { LocalUploadStorageProvider } from "./local-storage.provider";

let cachedProvider: StorageProvider | null = null;

export function getUploadStorageProvider(): StorageProvider {
  if (cachedProvider) {
    return cachedProvider;
  }

  cachedProvider =
    env.UPLOAD_PROVIDER === "cloudinary"
      ? new CloudinaryStorageProvider()
      : new LocalUploadStorageProvider();

  return cachedProvider;
}

export function createStorageProviderByName(provider: "local" | "cloudinary"): StorageProvider {
  return provider === "cloudinary"
    ? new CloudinaryStorageProvider()
    : new LocalUploadStorageProvider();
}

export function resetUploadStorageProviderForTests(): void {
  cachedProvider = null;
}
