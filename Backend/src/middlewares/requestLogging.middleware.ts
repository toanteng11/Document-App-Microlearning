import type { NextFunction, Request, Response } from "express";
import { logger } from "../shared/logger/logger";
import { getRequestId } from "../shared/utils/request";
import { recordRequest } from "../services/metrics.service";

export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    recordRequest(res.statusCode);

    logger.info(
      {
        requestId: getRequestId(req),
        method: req.method,
        route: req.originalUrl.split("?")[0],
        statusCode: res.statusCode,
        durationMs: Math.round(durationMs),
        userId: res.locals.userId,
        role: res.locals.userRoles
      },
      "request completed"
    );
  });

  next();
}
