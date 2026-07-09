import { connectDatabase, disconnectDatabase } from "../../config/db";
import { env } from "../../config/env";
import { UploadAssetModel, type UploadAssetDocument } from "../../models/UploadAsset.model";
import { logger } from "../../shared/logger/logger";
import { createStorageProviderByName } from "./storage.provider";
import { getResourceTypeForUsage, isUploadProvider } from "./upload.service";

type CleanupMode = "dry-run" | "apply";

type CleanupSummary = {
  mode: CleanupMode;
  matched: number;
  deleted: number;
  failed: number;
};

function parseMode(argv: string[]): CleanupMode {
  const modeArg = argv.find((arg) => arg.startsWith("--mode="));
  const mode = modeArg?.split("=")[1];

  return mode === "apply" ? "apply" : "dry-run";
}

async function deleteAssetObject(asset: UploadAssetDocument): Promise<void> {
  if (!isUploadProvider(asset.provider)) {
    throw new Error(`Unsupported upload provider: ${asset.provider}`);
  }

  const provider = createStorageProviderByName(asset.provider);
  await provider.delete({
    storageKey: asset.storage_key,
    resourceType: getResourceTypeForUsage(asset.usage_type)
  });
}

export async function cleanupUploadAssets(mode: CleanupMode): Promise<CleanupSummary> {
  const cutoff = new Date(Date.now() - env.UPLOAD_ORPHAN_GRACE_HOURS * 60 * 60 * 1000);
  const candidates = (await UploadAssetModel.find({
    status: { $in: ["uploaded", "orphaned"] },
    created_at: { $lte: cutoff }
  }).sort({ created_at: 1 })) as UploadAssetDocument[];
  const summary: CleanupSummary = {
    mode,
    matched: candidates.length,
    deleted: 0,
    failed: 0
  };

  if (mode === "dry-run") {
    return summary;
  }

  for (const asset of candidates) {
    try {
      await deleteAssetObject(asset);
      asset.status = "deleted";
      asset.deleted_at = new Date();
      await asset.save();
      summary.deleted += 1;
    } catch (error) {
      summary.failed += 1;
      logger.warn(
        {
          jobName: "upload-cleanup",
          assetId: String(asset._id),
          provider: asset.provider,
          err: error
        },
        "upload cleanup failed for asset"
      );
    }
  }

  return summary;
}

async function main(): Promise<void> {
  const mode = parseMode(process.argv.slice(2));
  const startedAt = Date.now();

  await connectDatabase();

  try {
    const summary = await cleanupUploadAssets(mode);
    const output = {
      ...summary,
      durationMs: Date.now() - startedAt
    };

    logger.info(
      {
        jobName: "upload-cleanup",
        ...output
      },
      "upload cleanup completed"
    );
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  void main().catch(async (error) => {
    logger.fatal({ err: error }, "upload cleanup failed");
    await disconnectDatabase();
    process.exit(1);
  });
}
