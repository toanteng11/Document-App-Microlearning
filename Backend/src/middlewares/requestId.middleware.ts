import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { RequestWithContext } from "../shared/utils/request";

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incomingRequestId = req.header("X-Request-Id");
  const requestId =
    incomingRequestId && incomingRequestId.trim() ? incomingRequestId : randomUUID();

  (req as RequestWithContext).requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
}
