import { env } from "../../config/env";
import type { UploadUsageType } from "../../models/UploadAsset.model";

export type UploadResourceType = "image" | "video";

export type UploadUsagePolicy = {
  usageType: UploadUsageType;
  maxSizeBytes: number;
  allowedExtensions: string[];
  allowedMimeTypes: string[];
  resourceType: UploadResourceType;
  allowedRoles: Array<"admin" | "instructor" | "learner">;
};

function megabytes(value: number): number {
  return value * 1024 * 1024;
}

export function getUploadUsagePolicy(usageType: UploadUsageType): UploadUsagePolicy {
  const policies: Record<UploadUsageType, UploadUsagePolicy> = {
    avatar: {
      usageType: "avatar",
      maxSizeBytes: megabytes(env.UPLOAD_MAX_AVATAR_MB),
      allowedExtensions: ["jpg", "jpeg", "png", "webp"],
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      resourceType: "image",
      allowedRoles: ["admin", "instructor", "learner"]
    },
    course_thumbnail: {
      usageType: "course_thumbnail",
      maxSizeBytes: megabytes(env.UPLOAD_MAX_IMAGE_MB),
      allowedExtensions: ["jpg", "jpeg", "png", "webp"],
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      resourceType: "image",
      allowedRoles: ["admin", "instructor"]
    },
    lesson_thumbnail: {
      usageType: "lesson_thumbnail",
      maxSizeBytes: megabytes(env.UPLOAD_MAX_IMAGE_MB),
      allowedExtensions: ["jpg", "jpeg", "png", "webp"],
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      resourceType: "image",
      allowedRoles: ["admin", "instructor"]
    },
    lesson_video: {
      usageType: "lesson_video",
      maxSizeBytes: megabytes(env.UPLOAD_MAX_VIDEO_MB),
      allowedExtensions: ["mp4", "webm"],
      allowedMimeTypes: ["video/mp4", "video/webm"],
      resourceType: "video",
      allowedRoles: ["admin", "instructor"]
    }
  };

  return policies[usageType];
}
