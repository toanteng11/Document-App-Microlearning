import type { Request } from "express";
import { getRequestId } from "../shared/utils/request";

export type AuthContextUser = {
  _id: string;
  roles: string[];
  is_active: boolean;
} | null;

export type GraphQLContext = {
  requestId: string;
  user: AuthContextUser;
  auth: {
    mode: "anonymous" | "cookie" | "bearer";
  };
  loaders: Record<string, never>;
  ip: string;
  userAgent: string | undefined;
  now: Date;
};

export async function createGraphQLContext({ req }: { req: Request }): Promise<GraphQLContext> {
  return {
    requestId: getRequestId(req),
    user: null,
    auth: {
      mode: "anonymous"
    },
    loaders: {},
    ip: req.ip ?? req.socket.remoteAddress ?? "unknown",
    userAgent: req.get("user-agent"),
    now: new Date()
  };
}
