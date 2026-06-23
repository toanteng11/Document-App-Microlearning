import type { Request } from "express";

export type RequestWithContext = Request & {
  requestId?: string;
};

export function getRequestId(req: Request): string {
  return (req as RequestWithContext).requestId ?? "unknown";
}
