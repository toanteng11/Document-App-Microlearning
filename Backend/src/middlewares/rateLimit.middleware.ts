import type { NextFunction, Request, Response } from "express";
import { Kind, parse } from "graphql";
import { env } from "../config/env";
import { RateLimitError } from "../shared/errors";
import { recordRateLimitRejected } from "../services/metrics.service";

type RateLimitOptions = {
  windowMs?: number;
  limit: number;
  keyGenerator?: (req: Request) => string;
  skip?: (req: Request) => boolean;
};

type Bucket = {
  count: number;
  resetAt: number;
};

export type RateLimitMiddleware = ReturnType<typeof createRateLimitMiddleware> & {
  reset: () => void;
};

export function createRateLimitMiddleware(options: RateLimitOptions) {
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const buckets = new Map<string, Bucket>();

  const middleware = (req: Request, res: Response, next: NextFunction): void => {
    if (options.skip?.(req)) {
      next();
      return;
    }

    const now = Date.now();
    const key =
      options.keyGenerator?.(req) ?? `${req.ip ?? req.socket.remoteAddress ?? "unknown"}`;
    const current = buckets.get(key);
    const bucket =
      current && current.resetAt > now
        ? current
        : {
            count: 0,
            resetAt: now + windowMs
          };

    bucket.count += 1;
    buckets.set(key, bucket);

    const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    const remaining = Math.max(0, options.limit - bucket.count);

    res.setHeader("X-RateLimit-Limit", String(options.limit));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (bucket.count > options.limit) {
      res.setHeader("Retry-After", String(retryAfterSeconds));
      recordRateLimitRejected();
      next(
        new RateLimitError("Too many requests. Please retry later.", {
          domainCode: "RATE_LIMITED"
        })
      );
      return;
    }

    next();
  };

  return Object.assign(middleware, {
    reset() {
      buckets.clear();
    }
  });
}

export function createPublicRateLimitMiddleware() {
  return createRateLimitMiddleware({
    limit: env.RATE_LIMIT_PUBLIC,
    keyGenerator: (req) => `public:${req.ip ?? req.socket.remoteAddress ?? "unknown"}`
  });
}

const AUTH_OPERATION_NAMES = new Set(["Login", "Register", "ForgotPassword", "ResetPassword"]);
const ALWAYS_ALLOWED_GRAPHQL_OPERATIONS = new Set(["Logout"]);

export function createGraphQLRateLimitMiddleware(): RateLimitMiddleware {
  const authLimiter = createRateLimitMiddleware({
    limit: env.RATE_LIMIT_AUTH,
    keyGenerator: (req) => {
      const operationName = getGraphQLOperationName(req) ?? "anonymous";
      const subject = getGraphQLAuthSubject(req) ?? req.ip ?? req.socket.remoteAddress ?? "unknown";

      return `graphql:auth:${operationName}:${subject}`;
    }
  });
  const publicLimiter = createRateLimitMiddleware({
    limit: env.RATE_LIMIT_PUBLIC,
    keyGenerator: (req) => {
      const operationName = getGraphQLOperationName(req) ?? "anonymous";
      const subject = req.ip ?? req.socket.remoteAddress ?? "unknown";

      return `graphql:public:${operationName}:${subject}`;
    }
  });

  const middleware = (req: Request, res: Response, next: NextFunction): void => {
    const operationName = getGraphQLOperationName(req);

    if (operationName && ALWAYS_ALLOWED_GRAPHQL_OPERATIONS.has(operationName)) {
      next();
      return;
    }

    if (operationName && AUTH_OPERATION_NAMES.has(operationName)) {
      authLimiter(req, res, next);
      return;
    }

    publicLimiter(req, res, next);
  };

  return Object.assign(middleware, {
    reset() {
      authLimiter.reset();
      publicLimiter.reset();
    }
  });
}

export function createUploadRateLimitMiddleware() {
  return createRateLimitMiddleware({
    limit: env.UPLOAD_RATE_LIMIT,
    keyGenerator: (req) =>
      `upload:${resLocalsUserId(req) ?? req.ip ?? req.socket.remoteAddress ?? "unknown"}:${
        req.path
      }`
  });
}

function resLocalsUserId(req: Request): string | undefined {
  return typeof req.res?.locals.userId === "string" ? req.res.locals.userId : undefined;
}

type GraphQLPayload = {
  operationName?: unknown;
  query?: unknown;
  variables?: unknown;
};

function getGraphQLPayload(req: Request): GraphQLPayload | undefined {
  const body = req.body as unknown;
  const payload = Array.isArray(body) ? body[0] : body;

  if (!payload || typeof payload !== "object") {
    return undefined;
  }

  return payload as GraphQLPayload;
}

function getGraphQLOperationName(req: Request): string | undefined {
  const payload = getGraphQLPayload(req);

  if (!payload) {
    return undefined;
  }

  if (typeof payload.operationName === "string" && payload.operationName.trim()) {
    return payload.operationName.trim();
  }

  if (typeof payload.query !== "string") {
    return undefined;
  }

  try {
    const document = parse(payload.query);
    const operation = document.definitions.find(
      (definition) => definition.kind === Kind.OPERATION_DEFINITION
    );

    return operation?.kind === Kind.OPERATION_DEFINITION ? operation.name?.value : undefined;
  } catch (_error) {
    return undefined;
  }
}

function getGraphQLAuthSubject(req: Request): string | undefined {
  const payload = getGraphQLPayload(req);
  const variables = payload?.variables;

  if (!variables || typeof variables !== "object") {
    return undefined;
  }

  const record = variables as Record<string, unknown>;
  const directEmail = record.email;

  if (typeof directEmail === "string" && directEmail.trim()) {
    return directEmail.trim().toLowerCase();
  }

  const input = record.input;

  if (!input || typeof input !== "object") {
    return undefined;
  }

  const nestedEmail = (input as Record<string, unknown>).email;

  return typeof nestedEmail === "string" && nestedEmail.trim()
    ? nestedEmail.trim().toLowerCase()
    : undefined;
}
