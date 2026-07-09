import multer from "multer";
import { Router, type NextFunction, type Response } from "express";
import { UploadError } from "../../shared/errors";
import { getRequestId } from "../../shared/utils/request";
import { recordUploadAccepted, recordUploadRejected } from "../../services/metrics.service";
import { createUploadRateLimitMiddleware } from "../../middlewares/rateLimit.middleware";
import { getUploadUsagePolicy } from "./upload.constants";
import { authenticateUploadRequest, requireUploadCsrf } from "./upload.auth";
import type { UploadAuthenticatedRequest } from "./upload.auth";
import { uploadFile } from "./upload.service";
import type { UploadUsageType } from "../../models/UploadAsset.model";

const uploadRateLimit = createUploadRateLimitMiddleware();

type UploadEndpointConfig = {
  path: string;
  usageType: UploadUsageType;
};

const uploadEndpoints: UploadEndpointConfig[] = [
  {
    path: "/avatar",
    usageType: "avatar"
  },
  {
    path: "/course-thumbnail",
    usageType: "course_thumbnail"
  },
  {
    path: "/lesson-thumbnail",
    usageType: "lesson_thumbnail"
  },
  {
    path: "/lesson-video",
    usageType: "lesson_video"
  }
];

function createSingleFileParser(usageType: UploadUsageType) {
  const policy = getUploadUsagePolicy(usageType);
  const parser = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: policy.maxSizeBytes,
      files: 1
    }
  }).single("file");

  return (req: UploadAuthenticatedRequest, res: Response, next: NextFunction): void => {
    parser(req, res, (error: unknown) => {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          recordUploadRejected();
          next(
            new UploadError("File is too large.", "UPLOAD_FILE_TOO_LARGE", 413, {
              field: "file",
              domainCode: "UPLOAD_SIZE_LIMIT",
              maxSizeBytes: policy.maxSizeBytes
            })
          );
          return;
        }

        if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
          recordUploadRejected();
          next(
            new UploadError("Only one file field named file is allowed.", "UPLOAD_TOO_MANY_FILES", 400, {
              field: "file",
              domainCode: "UPLOAD_TOO_MANY_FILES"
            })
          );
          return;
        }
      }

      next(error);
    });
  };
}

function createUploadHandler(usageType: UploadUsageType) {
  const policy = getUploadUsagePolicy(usageType);

  return async (req: UploadAuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.uploadContext) {
        throw new UploadError("Upload context is missing.", "UPLOAD_STORAGE_FAILED", 500, {
          domainCode: "UPLOAD_CONTEXT_MISSING"
        });
      }

      const result = await uploadFile({
        usageType,
        file: req.file as Express.Multer.File,
        context: req.uploadContext,
        policy
      });

      recordUploadAccepted();

      res.status(201).json({
        asset: {
          _id: String(result.asset._id),
          usage_type: result.asset.usage_type,
          mime_type: result.asset.mime_type,
          extension: result.asset.extension,
          size_bytes: result.asset.size_bytes,
          provider: result.asset.provider,
          public_url: result.asset.public_url,
          created_at: result.asset.created_at
        },
        requestId: getRequestId(req)
      });
    } catch (error) {
      recordUploadRejected();
      next(error);
    }
  };
}

export function createUploadRouter(): Router {
  const router = Router();

  for (const endpoint of uploadEndpoints) {
    router.post(
      endpoint.path,
      authenticateUploadRequest,
      requireUploadCsrf,
      uploadRateLimit,
      createSingleFileParser(endpoint.usageType),
      createUploadHandler(endpoint.usageType)
    );
  }

  return router;
}

export function resetUploadRateLimitForTests(): void {
  uploadRateLimit.reset();
}
