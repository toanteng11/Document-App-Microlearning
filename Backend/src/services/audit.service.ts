import { Types } from "mongoose";
import { AuditLogModel, type AuditTargetType } from "../models/AuditLog.model";

const SENSITIVE_METADATA_KEYS = new Set([
  "authorization",
  "accessToken",
  "refreshToken",
  "token",
  "password",
  "password_hash",
  "newPassword",
  "currentPassword"
]);

export type AuditEvent = {
  actorId?: string;
  action: string;
  targetType?: AuditTargetType;
  targetId?: string;
  requestId?: string;
  ip?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
};

export interface AuditService {
  record(event: AuditEvent): Promise<void>;
}

function toObjectIdOrNull(value?: string) {
  if (!value || !Types.ObjectId.isValid(value)) {
    return null;
  }

  return new Types.ObjectId(value);
}

function sanitizeMetadata(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeMetadata);
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, nestedValue]) => [
      key,
      SENSITIVE_METADATA_KEYS.has(key) ? "[REDACTED]" : sanitizeMetadata(nestedValue)
    ])
  );
}

export class MongoAuditService implements AuditService {
  async record(event: AuditEvent): Promise<void> {
    await AuditLogModel.create({
      actor_id: toObjectIdOrNull(event.actorId),
      action: event.action,
      target_type: event.targetType ?? "system",
      target_id: event.targetId ?? null,
      request_id: event.requestId ?? null,
      ip: event.ip ?? null,
      user_agent: event.userAgent ?? null,
      metadata: event.metadata ? sanitizeMetadata(event.metadata) : null
    });
  }
}

export const auditService: AuditService = new MongoAuditService();
