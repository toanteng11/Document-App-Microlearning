import crypto from "node:crypto";
import path from "node:path";
import { UploadError } from "../../shared/errors";
import type { UploadUsagePolicy } from "./upload.constants";
import type { ValidatedUploadFile } from "./upload.types";

function sanitizeOriginalName(value: string): string {
  const baseName = path.basename(value || "upload");
  return baseName.replace(/[^\w.\- ()]/g, "_").slice(0, 255) || "upload";
}

function getExtension(originalName: string): string {
  return path.extname(originalName).replace(".", "").toLowerCase();
}

function hasJpegSignature(buffer: Buffer): boolean {
  return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function hasPngSignature(buffer: Buffer): boolean {
  return (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  );
}

function hasWebpSignature(buffer: Buffer): boolean {
  return (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

function hasMp4Signature(buffer: Buffer): boolean {
  return buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp";
}

function hasWebmSignature(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  );
}

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  switch (mimeType) {
    case "image/jpeg":
      return hasJpegSignature(buffer);
    case "image/png":
      return hasPngSignature(buffer);
    case "image/webp":
      return hasWebpSignature(buffer);
    case "video/mp4":
      return hasMp4Signature(buffer);
    case "video/webm":
      return hasWebmSignature(buffer);
    default:
      return false;
  }
}

export function validateUploadFile(
  file: Express.Multer.File | undefined,
  policy: UploadUsagePolicy
): ValidatedUploadFile {
  if (!file) {
    throw new UploadError("File is required.", "UPLOAD_FILE_REQUIRED", 400, {
      field: "file"
    });
  }

  if (file.size > policy.maxSizeBytes) {
    throw new UploadError("File is too large.", "UPLOAD_FILE_TOO_LARGE", 413, {
      field: "file",
      domainCode: "UPLOAD_SIZE_LIMIT",
      maxSizeBytes: policy.maxSizeBytes
    });
  }

  const originalName = sanitizeOriginalName(file.originalname);
  const extension = getExtension(originalName);

  if (!policy.allowedExtensions.includes(extension)) {
    throw new UploadError("File extension is not allowed.", "UPLOAD_INVALID_TYPE", 400, {
      field: "file",
      domainCode: "UPLOAD_EXTENSION_INVALID"
    });
  }

  if (!policy.allowedMimeTypes.includes(file.mimetype)) {
    throw new UploadError("File MIME type is not allowed.", "UPLOAD_INVALID_TYPE", 400, {
      field: "file",
      domainCode: "UPLOAD_MIME_INVALID"
    });
  }

  if (!validateMagicBytes(file.buffer, file.mimetype)) {
    throw new UploadError("File content does not match the declared type.", "UPLOAD_INVALID_TYPE", 400, {
      field: "file",
      domainCode: "UPLOAD_MAGIC_BYTES_INVALID"
    });
  }

  return {
    originalName,
    extension,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    checksumSha256: crypto.createHash("sha256").update(file.buffer).digest("hex"),
    buffer: file.buffer
  };
}
