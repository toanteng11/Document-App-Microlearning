import { Writable } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../../src/config/env";
import { CloudinaryStorageProvider } from "../../src/modules/upload/cloudinary-storage.provider";

vi.mock("cloudinary", () => {
  type UploadCallback = (
    error: Error | null,
    response: { public_id: string; secure_url: string; bytes: number }
  ) => void;

  const uploadStream = vi.fn((options: { public_id: string }, callback: UploadCallback) => {
    const chunks: Buffer[] = [];

    return new Writable({
      write(chunk: Buffer, _encoding, done) {
        chunks.push(chunk);
        done();
      },
      final(done) {
        callback(null, {
          public_id: options.public_id,
          secure_url: `https://res.cloudinary.com/demo/image/upload/${options.public_id}`,
          bytes: Buffer.concat(chunks).byteLength
        });
        done();
      }
    });
  });
  const destroy = vi.fn().mockResolvedValue({ result: "ok" });
  const config = vi.fn();

  return {
    v2: {
      config,
      uploader: {
        upload_stream: uploadStream,
        destroy
      }
    }
  };
});

describe("CloudinaryStorageProvider", () => {
  it("stores files with server-side credentials without exposing secrets in result", async () => {
    env.CLOUDINARY_CLOUD_NAME = "demo";
    env.CLOUDINARY_API_KEY = "api-key";
    env.CLOUDINARY_API_SECRET = "api-secret";
    env.CLOUDINARY_SECURE_URL_ONLY = true;

    const provider = new CloudinaryStorageProvider();
    const stored = await provider.store({
      key: "microlearning/test/avatar/asset-id",
      buffer: Buffer.from("file-body"),
      mimeType: "image/png",
      extension: "png",
      usageType: "avatar",
      resourceType: "image"
    });

    expect(cloudinary.config).toHaveBeenCalledWith({
      cloud_name: "demo",
      api_key: "api-key",
      api_secret: "api-secret",
      secure: true
    });
    expect(stored).toMatchObject({
      provider: "cloudinary",
      storageKey: "microlearning/test/avatar/asset-id",
      publicUrl: "https://res.cloudinary.com/demo/image/upload/microlearning/test/avatar/asset-id",
      resourceType: "image"
    });
    expect(JSON.stringify(stored)).not.toContain("api-secret");
  });

  it("deletes by Cloudinary public_id and resource type", async () => {
    env.CLOUDINARY_CLOUD_NAME = "demo";
    env.CLOUDINARY_API_KEY = "api-key";
    env.CLOUDINARY_API_SECRET = "api-secret";

    const provider = new CloudinaryStorageProvider();

    await provider.delete({
      storageKey: "microlearning/test/video/asset-id",
      resourceType: "video"
    });

    expect(cloudinary.uploader.destroy).toHaveBeenCalledWith("microlearning/test/video/asset-id", {
      resource_type: "video",
      invalidate: true
    });
  });
});
