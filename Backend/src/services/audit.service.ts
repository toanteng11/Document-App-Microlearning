export type AuditEvent = {
  actorId?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  requestId?: string;
  metadata?: Record<string, unknown>;
};

export interface AuditService {
  record(event: AuditEvent): Promise<void>;
}

export class NoopAuditService implements AuditService {
  async record(_event: AuditEvent): Promise<void> {
    return Promise.resolve();
  }
}

export const auditService: AuditService = new NoopAuditService();
