import { Readable } from "node:stream";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { env } from "../../config/env";
import { UploadError } from "../../shared/errors";
import type { StorageProvider, StoreUploadInput, StoredUploadObject } from "./upload.types";

function requiredEnv(name: "CLOUDINARY_CLOUD_NAME" | "CLOUDINARY_API_KEY" | "CLOUDINARY_API_SECRET") {
  const value = env[name];

  if (!value) {
    throw new UploadError(`${name} is required for Cloudinary upload.`, "UPLOAD_STORAGE_FAILED", 500, {
      domainCode: "CLOUDINARY_ENV_MISSING"
    });
  }

  return value;
}

export class CloudinaryStorageProvider implements StorageProvider {
  public readonly provider = "cloudinary" as const;

  constructor() {
    cloudinary.config({
      cloud_name: requiredEnv("CLOUDINARY_CLOUD_NAME"),
      api_key: requiredEnv("CLOUDINARY_API_KEY"),
      api_secret: requiredEnv("CLOUDINARY_API_SECRET"),
      secure: env.CLOUDINARY_SECURE_URL_ONLY
    });
  }

  async store(input: StoreUploadInput): Promise<StoredUploadObject> {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          public_id: input.key,
          resource_type: input.resourceType,
          overwrite: false,
          use_filename: false,
          unique_filename: false
        },
        (error, response) => {
          if (error || !response) {
            reject(error ?? new Error("Cloudinary upload failed"));
            return;
          }

          resolve(response);
        }
      );

      Readable.from(input.buffer).pipe(uploadStream);
    }).catch((error: unknown) => {
      throw new UploadError("Cloudinary upload failed.", "UPLOAD_STORAGE_FAILED", 500, {
        domainCode: "CLOUDINARY_UPLOAD_FAILED",
        reason: error instanceof Error ? error.message : "unknown"
      });
    });

    return {
      provider: this.provider,
      storageKey: result.public_id,
      publicUrl: result.secure_url,
      resourceType: input.resourceType
    };
  }

  async delete(input: { storageKey: string; resourceType: "image" | "video" }): Promise<void> {
    await cloudinary.uploader
      .destroy(input.storageKey, {
        resource_type: input.resourceType,
        invalidate: true
      })
      .catch((error: unknown) => {
        throw new UploadError("Cloudinary delete failed.", "UPLOAD_STORAGE_FAILED", 500, {
          domainCode: "CLOUDINARY_DELETE_FAILED",
          reason: error instanceof Error ? error.message : "unknown"
        });
      });
  }
}
