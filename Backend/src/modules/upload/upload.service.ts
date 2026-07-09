import crypto from "node:crypto";
import { Types } from "mongoose";
import {
  UploadAssetModel,
  type UploadAssetDocument,
  type UploadLinkedTargetType,
  type UploadProvider,
  type UploadUsageType
} from "../../models/UploadAsset.model";
import { AuthorizationError } from "../../shared/errors";
import { env } from "../../config/env";
import { getUploadUsagePolicy } from "./upload.constants";
import { getUploadStorageProvider } from "./storage.provider";
import { validateUploadFile } from "./upload.validation";
import type {
  GeneratedStorageKey,
  LinkUploadAssetInput,
  UploadRequestContext,
  UploadServiceInput,
  UploadServiceResult
} from "./upload.types";

function assertAllowedRole(context: UploadRequestContext, usageType: UploadUsageType): void {
  const policy = getUploadUsagePolicy(usageType);
  const allowed = policy.allowedRoles.some((role) => context.actor.roles.includes(role));

  if (!allowed) {
    throw new AuthorizationError("You do not have permission to upload this file.", {
      domainCode: "ROLE_REQUIRED"
    });
  }
}

function safePathPart(value: string): string {
  return value.replace(/[^\w-]/g, "_");
}

function buildCloudinaryBaseFolder(): string {
  const configuredFolder = env.CLOUDINARY_UPLOAD_FOLDER?.trim();
  const baseFolder = configuredFolder || `microlearning/${env.NODE_ENV}`;

  return baseFolder.replace(/^\/+|\/+$/g, "");
}

function generateStorageKey(input: {
  usageType: UploadUsageType;
  ownerId: string;
  extension: string;
  now?: Date;
}): GeneratedStorageKey {
  const now = input.now ?? new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const ownerId = safePathPart(input.ownerId);
  const uuid = crypto.randomUUID();
  const relativePath = `${env.NODE_ENV}/${input.usageType}/${year}/${month}/${ownerId}/${uuid}`;

  return {
    localKey: `${relativePath}.${input.extension}`,
    cloudinaryPublicId: `${buildCloudinaryBaseFolder()}/${input.usageType}/${year}/${month}/${ownerId}/${uuid}`
  };
}

function toAssetResponseDocument(asset: UploadAssetDocument): UploadAssetDocument {
  return asset;
}

export async function uploadFile(input: UploadServiceInput): Promise<UploadServiceResult> {
  assertAllowedRole(input.context, input.usageType);

  const validatedFile = validateUploadFile(input.file, input.policy);
  const storage = getUploadStorageProvider();
  const storageKeys = generateStorageKey({
    usageType: input.usageType,
    ownerId: input.context.actor._id,
    extension: validatedFile.extension
  });
  const providerKey =
    storage.provider === "cloudinary" ? storageKeys.cloudinaryPublicId : storageKeys.localKey;
  const storedObject = await storage.store({
    key: providerKey,
    buffer: validatedFile.buffer,
    mimeType: validatedFile.mimeType,
    extension: validatedFile.extension,
    usageType: input.usageType,
    resourceType: input.policy.resourceType
  });
  const asset = (await UploadAssetModel.create({
    owner_id: new Types.ObjectId(input.context.actor._id),
    usage_type: input.usageType,
    provider: storedObject.provider,
    storage_key: storedObject.storageKey,
    public_url: storedObject.publicUrl,
    original_name: validatedFile.originalName,
    mime_type: validatedFile.mimeType,
    extension: validatedFile.extension,
    size_bytes: validatedFile.sizeBytes,
    checksum_sha256: validatedFile.checksumSha256,
    status: "uploaded"
  })) as UploadAssetDocument;

  return {
    asset: toAssetResponseDocument(asset)
  };
}

async function orphanExistingLinkedAssets(input: {
  usageType: UploadUsageType;
  targetType: UploadLinkedTargetType;
  targetId: string;
  excludeId?: string;
}): Promise<void> {
  await UploadAssetModel.updateMany(
    {
      usage_type: input.usageType,
      linked_to_type: input.targetType,
      linked_to_id: input.targetId,
      status: "linked",
      ...(input.excludeId ? { _id: { $ne: new Types.ObjectId(input.excludeId) } } : {})
    },
    {
      $set: {
        status: "orphaned"
      }
    }
  );
}

export async function linkUploadAssetByUrl(input: LinkUploadAssetInput): Promise<void> {
  await orphanExistingLinkedAssets({
    usageType: input.usageType,
    targetType: input.targetType,
    targetId: input.targetId
  });

  if (!input.publicUrl) {
    return;
  }

  const asset = (await UploadAssetModel.findOne({
    public_url: input.publicUrl,
    usage_type: input.usageType,
    status: { $in: ["uploaded", "linked", "orphaned"] }
  })) as UploadAssetDocument | null;

  if (!asset) {
    return;
  }

  await orphanExistingLinkedAssets({
    usageType: input.usageType,
    targetType: input.targetType,
    targetId: input.targetId,
    excludeId: String(asset._id)
  });

  asset.status = "linked";
  asset.linked_to_type = input.targetType;
  asset.linked_to_id = input.targetId;
  asset.linked_at = new Date();
  await asset.save();
}

export function getResourceTypeForUsage(usageType: UploadUsageType) {
  return getUploadUsagePolicy(usageType).resourceType;
}

export function isUploadProvider(value: string): value is UploadProvider {
  return value === "local" || value === "cloudinary";
}
