import { Types, type FilterQuery } from "mongoose";
import {
  AuditLogModel,
  type AuditLogDocument,
  type AuditLogModelFields
} from "../../models/AuditLog.model";
import type { GraphQLContext } from "../../graphql/context";
import { NotFoundError } from "../../shared/errors";
import { requireAuth, requireRole } from "../auth/auth.guards";
import type {
  AuditLogFilterInput,
  AuditLogListResult,
  AuditLogPaginationInput
} from "./audit.types";
import {
  normalizeAuditFilter,
  normalizeAuditObjectId,
  normalizeAuditPagination
} from "./audit.validation";

type NormalizedPagination = ReturnType<typeof normalizeAuditPagination>;

function toPaginationInfo(total: number, pagination: NormalizedPagination) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPrevPage: pagination.page > 1
  };
}

function requireAdmin(context: GraphQLContext) {
  const user = requireAuth(context);
  requireRole(user, "admin");
  return user;
}

export async function getAuditLogs(
  filterInput: AuditLogFilterInput | null | undefined,
  paginationInput: AuditLogPaginationInput | null | undefined,
  context: GraphQLContext
): Promise<AuditLogListResult> {
  requireAdmin(context);

  const filter = normalizeAuditFilter(filterInput);
  const pagination = normalizeAuditPagination(paginationInput);
  const query: FilterQuery<AuditLogModelFields> = {};

  if (filter.actorId) {
    query.actor_id = new Types.ObjectId(filter.actorId);
  }

  if (filter.action) {
    query.action = filter.action;
  }

  if (filter.target_type) {
    query.target_type = filter.target_type;
  }

  if (filter.target_id) {
    query.target_id = filter.target_id;
  }

  if (filter.date_from || filter.date_to) {
    query.created_at = {
      ...(filter.date_from ? { $gte: filter.date_from } : {}),
      ...(filter.date_to ? { $lte: filter.date_to } : {})
    };
  }

  const [logs, total] = await Promise.all([
    AuditLogModel.find(query)
      .sort({ created_at: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    AuditLogModel.countDocuments(query)
  ]);

  return {
    logs: logs as AuditLogDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getAuditLogById(
  id: string,
  context: GraphQLContext
): Promise<AuditLogDocument> {
  requireAdmin(context);

  const normalizedId = normalizeAuditObjectId(id);
  const log = (await AuditLogModel.findById(normalizedId)) as AuditLogDocument | null;

  if (!log) {
    throw new NotFoundError("Audit log khong ton tai");
  }

  return log;
}

