import type { UploadClientError, UploadEndpoint } from "./upload.types";

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 500 * 1024 * 1024;

type UploadPolicy = {
  maxSizeBytes: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  typeMessage: string;
  sizeMessage: string;
};

export const uploadPolicies: Record<UploadEndpoint, UploadPolicy> = {
  avatar: {
    maxSizeBytes: AVATAR_MAX_BYTES,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: ["jpg", "jpeg", "png", "webp"],
    typeMessage: "Only JPG, PNG or WebP is allowed.",
    sizeMessage: "Avatar must be 2MB or smaller."
  },
  "course-thumbnail": {
    maxSizeBytes: IMAGE_MAX_BYTES,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: ["jpg", "jpeg", "png", "webp"],
    typeMessage: "Only JPG, PNG or WebP is allowed.",
    sizeMessage: "Thumbnail must be 5MB or smaller."
  },
  "lesson-thumbnail": {
    maxSizeBytes: IMAGE_MAX_BYTES,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: ["jpg", "jpeg", "png", "webp"],
    typeMessage: "Only JPG, PNG or WebP is allowed.",
    sizeMessage: "Thumbnail must be 5MB or smaller."
  },
  "lesson-video": {
    maxSizeBytes: VIDEO_MAX_BYTES,
    allowedMimeTypes: ["video/mp4", "video/webm"],
    allowedExtensions: ["mp4", "webm"],
    typeMessage: "Only MP4 or WebM video is allowed.",
    sizeMessage: "Video must be 500MB or smaller."
  }
};

function getExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function validateUploadFile(file: File, endpoint: UploadEndpoint): UploadClientError | null {
  const policy = uploadPolicies[endpoint];
  const extension = getExtension(file.name);

  if (
    !policy.allowedMimeTypes.includes(file.type) ||
    !policy.allowedExtensions.includes(extension)
  ) {
    return {
      message: policy.typeMessage,
      code: "UPLOAD_INVALID_TYPE",
      field: "file"
    };
  }

  if (file.size > policy.maxSizeBytes) {
    return {
      message: policy.sizeMessage,
      code: "UPLOAD_FILE_TOO_LARGE",
      statusCode: 413,
      field: "file"
    };
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
