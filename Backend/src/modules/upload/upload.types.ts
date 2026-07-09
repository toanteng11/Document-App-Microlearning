import type {
  UploadAssetDocument,
  UploadLinkedTargetType,
  UploadProvider,
  UploadUsageType
} from "../../models/UploadAsset.model";
import type { UploadResourceType, UploadUsagePolicy } from "./upload.constants";

export type AuthMode = "cookie" | "bearer";

export type UploadActor = {
  _id: string;
  roles: Array<"admin" | "instructor" | "learner">;
  is_active: boolean;
};

export type UploadRequestContext = {
  requestId: string;
  ip?: string;
  userAgent?: string;
  authMode: AuthMode;
  actor: UploadActor;
};

export type ValidatedUploadFile = {
  originalName: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  checksumSha256: string;
  buffer: Buffer;
};

export type GeneratedStorageKey = {
  localKey: string;
  cloudinaryPublicId: string;
};

export type StoreUploadInput = {
  key: string;
  buffer: Buffer;
  mimeType: string;
  extension: string;
  usageType: UploadUsageType;
  resourceType: UploadResourceType;
};

export type StoredUploadObject = {
  provider: UploadProvider;
  storageKey: string;
  publicUrl: string;
  resourceType: UploadResourceType;
};

export type StorageProvider = {
  provider: UploadProvider;
  store(input: StoreUploadInput): Promise<StoredUploadObject>;
  delete(input: { storageKey: string; resourceType: UploadResourceType }): Promise<void>;
};

export type UploadServiceInput = {
  usageType: UploadUsageType;
  file: Express.Multer.File;
  context: UploadRequestContext;
  policy: UploadUsagePolicy;
};

export type UploadServiceResult = {
  asset: UploadAssetDocument;
};

export type LinkUploadAssetInput = {
  publicUrl: string | null | undefined;
  usageType: UploadUsageType;
  targetType: UploadLinkedTargetType;
  targetId: string;
};
