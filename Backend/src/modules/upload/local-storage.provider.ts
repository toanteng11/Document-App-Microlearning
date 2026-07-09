import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/env";
import { UploadError } from "../../shared/errors";
import type { StorageProvider, StoreUploadInput, StoredUploadObject } from "./upload.types";

function resolveUploadRoot(): string {
  return path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR);
}

function resolveStoragePath(storageKey: string): string {
  const root = resolveUploadRoot();
  const absolutePath = path.resolve(root, storageKey);
  const relativePath = path.relative(root, absolutePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new UploadError("Invalid storage key.", "UPLOAD_STORAGE_FAILED", 500, {
      domainCode: "UPLOAD_STORAGE_KEY_INVALID"
    });
  }

  return absolutePath;
}

export class LocalUploadStorageProvider implements StorageProvider {
  public readonly provider = "local" as const;

  async store(input: StoreUploadInput): Promise<StoredUploadObject> {
    const absolutePath = resolveStoragePath(input.key);

    try {
      await fs.mkdir(path.dirname(absolutePath), { recursive: true });
      await fs.writeFile(absolutePath, input.buffer, { flag: "wx" });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") {
        throw new UploadError("Storage key already exists.", "UPLOAD_STORAGE_FAILED", 500, {
          domainCode: "UPLOAD_STORAGE_COLLISION"
        });
      }

      throw new UploadError("Could not store uploaded file.", "UPLOAD_STORAGE_FAILED", 500, {
        domainCode: "UPLOAD_STORAGE_WRITE_FAILED"
      });
    }

    return {
      provider: this.provider,
      storageKey: input.key,
      publicUrl: `${env.API_BASE_URL.replace(/\/$/, "")}/uploads/${input.key}`,
      resourceType: input.resourceType
    };
  }

  async delete(input: { storageKey: string }): Promise<void> {
    const absolutePath = resolveStoragePath(input.storageKey);

    try {
      await fs.rm(absolutePath, { force: true });
    } catch (_error) {
      throw new UploadError("Could not delete uploaded file.", "UPLOAD_STORAGE_FAILED", 500, {
        domainCode: "UPLOAD_STORAGE_DELETE_FAILED"
      });
    }
  }
}
