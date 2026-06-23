import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { logger } from "../shared/logger/logger";
import { toAppError } from "../shared/errors";
import { getRequestId } from "../shared/utils/request";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const appError = toAppError(error);
  const requestId = getRequestId(req);

  logger.error(
    {
      requestId,
      code: appError.code,
      statusCode: appError.statusCode,
      err: env.NODE_ENV === "production" ? undefined : appError
    },
    appError.message
  );

  res.status(appError.statusCode).json({
    error: {
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      requestId,
      ...(env.NODE_ENV === "production" ? {} : { details: appError.details })
    }
  });
}
