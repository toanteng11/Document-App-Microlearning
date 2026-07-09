import type { AuditLogDocument } from "../../models/AuditLog.model";
import type { PaginationInfo, PaginationInput } from "../courses/course.types";

export type AuditLogFilterInput = {
  actorId?: string | null;
  action?: string | null;
  target_type?: string | null;
  target_id?: string | null;
  date_from?: Date | string | null;
  date_to?: Date | string | null;
};

export type AuditLogPaginationInput = PaginationInput;

export type AuditLogListResult<TLog = AuditLogDocument> = {
  logs: TLog[];
  pagination: PaginationInfo;
};

