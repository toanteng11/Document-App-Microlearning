import { Types, type FilterQuery } from "mongoose";
import {
  SupportTicketModel,
  type SupportTicketDocument,
  type SupportTicketModelFields
} from "../../models/SupportTicket.model";
import { UserModel } from "../../models/User.model";
import type { GraphQLContext } from "../../graphql/context";
import { AuthorizationError, ConflictError, NotFoundError, ValidationError } from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import { notificationService } from "../../services/notification.service";
import { auditService } from "../../services/audit.service";
import type {
  CreateSupportTicketInput,
  SupportTicketListResult,
  TicketFilterInput,
  TicketPaginationInput
} from "./ticket.types";
import {
  normalizeCreateSupportTicketInput,
  normalizeTicketFilter,
  normalizeTicketObjectId,
  normalizeTicketPagination
} from "./ticket.validation";

type NormalizedPagination = ReturnType<typeof normalizeTicketPagination>;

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

function toObjectId(value: string): Types.ObjectId {
  return new Types.ObjectId(value);
}

async function findTicketOrThrow(ticketId: string): Promise<SupportTicketDocument> {
  const normalizedTicketId = normalizeTicketObjectId(ticketId, "ticketId");
  const ticket = (await SupportTicketModel.findById(
    normalizedTicketId
  )) as SupportTicketDocument | null;

  if (!ticket) {
    throw new NotFoundError("Ticket khong ton tai");
  }

  return ticket;
}

async function notifyTicketCreator(ticket: SupportTicketDocument, title: string, body: string) {
  await notificationService.create({
    userId: String(ticket.created_by),
    type: "ticket_update",
    title,
    body,
    refId: String(ticket._id),
    refType: "support_ticket"
  });
}

async function notifyActiveAdmins(ticket: SupportTicketDocument) {
  const admins = await UserModel.find({
    roles: "admin",
    is_active: true
  }).select("_id");

  await notificationService.createMany(
    admins.map((admin) => ({
      userId: String(admin._id),
      type: "ticket_update",
      title: "Ticket moi",
      body: ticket.subject,
      refId: String(ticket._id),
      refType: "support_ticket"
    }))
  );
}

function assertTicketOwnerOrAdmin(ticket: SupportTicketDocument, context: GraphQLContext): void {
  const user = requireAuth(context);

  if (user.roles.includes("admin")) {
    return;
  }

  if (String(ticket.created_by) !== user._id) {
    throw new AuthorizationError("Ban khong co quyen truy cap ticket nay");
  }
}

export async function createSupportTicket(
  input: CreateSupportTicketInput,
  context: GraphQLContext
): Promise<SupportTicketDocument> {
  const user = requireAuth(context);
  requireCsrf(context);

  const normalizedInput = normalizeCreateSupportTicketInput(input);
  const ticket = (await SupportTicketModel.create({
    created_by: toObjectId(user._id),
    ...normalizedInput,
    status: "open",
    priority: "medium",
    assigned_to: null,
    resolved_at: null
  })) as SupportTicketDocument;

  await notifyActiveAdmins(ticket);
  return ticket;
}

export async function getMyTickets(
  paginationInput: TicketPaginationInput | null | undefined,
  context: GraphQLContext
): Promise<SupportTicketListResult<SupportTicketDocument>> {
  const user = requireAuth(context);
  const pagination = normalizeTicketPagination(paginationInput);
  const query = {
    created_by: toObjectId(user._id)
  };
  const [tickets, total] = await Promise.all([
    SupportTicketModel.find(query)
      .sort({ created_at: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    SupportTicketModel.countDocuments(query)
  ]);

  return {
    tickets: tickets as SupportTicketDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getTicketById(
  ticketId: string,
  context: GraphQLContext
): Promise<SupportTicketDocument> {
  const ticket = await findTicketOrThrow(ticketId);
  assertTicketOwnerOrAdmin(ticket, context);
  return ticket;
}

export async function getAllTickets(
  filterInput: TicketFilterInput | null | undefined,
  paginationInput: TicketPaginationInput | null | undefined,
  context: GraphQLContext
): Promise<SupportTicketListResult<SupportTicketDocument>> {
  const user = requireAuth(context);
  requireRole(user, "admin");

  const pagination = normalizeTicketPagination(paginationInput);
  const filter = normalizeTicketFilter(filterInput);
  const query: FilterQuery<SupportTicketModelFields> = {
    ...filter,
    ...(filter.assigned_to ? { assigned_to: toObjectId(filter.assigned_to) } : {})
  };
  const [tickets, total] = await Promise.all([
    SupportTicketModel.find(query)
      .sort({ created_at: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    SupportTicketModel.countDocuments(query)
  ]);

  return {
    tickets: tickets as SupportTicketDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function assignTicket(
  ticketId: string,
  assignedTo: string,
  context: GraphQLContext
): Promise<SupportTicketDocument> {
  const admin = requireAuth(context);
  requireRole(admin, "admin");
  requireCsrf(context);

  const ticket = await findTicketOrThrow(ticketId);

  if (ticket.status !== "open") {
    throw new ConflictError("Chi ticket dang open moi co the assign", {
      field: "ticketId",
      domainCode: "TICKET_INVALID_STATE"
    });
  }

  const assigneeId = normalizeTicketObjectId(assignedTo, "assignedTo");
  const assignee = await UserModel.findById(assigneeId);

  if (!assignee || !assignee.is_active || !assignee.roles.includes("admin")) {
    throw new ValidationError("Nguoi xu ly ticket phai la admin dang active", {
      field: "assignedTo",
      domainCode: "TICKET_ASSIGNEE_NOT_ADMIN"
    });
  }

  ticket.assigned_to = toObjectId(assigneeId);
  ticket.status = "in_progress";
  await ticket.save();
  await auditService.record({
    actorId: admin._id,
    action: "ticket.assign",
    targetType: "support_ticket",
    targetId: String(ticket._id),
    requestId: context.requestId,
    metadata: {
      assignedTo: assigneeId
    }
  });
  await notifyTicketCreator(ticket, "Ticket da duoc gan xu ly", ticket.subject);
  return ticket;
}

export async function resolveTicket(
  ticketId: string,
  context: GraphQLContext
): Promise<SupportTicketDocument> {
  const admin = requireAuth(context);
  requireRole(admin, "admin");
  requireCsrf(context);

  const ticket = await findTicketOrThrow(ticketId);

  if (ticket.status !== "in_progress" || !ticket.assigned_to) {
    throw new ValidationError("Ticket can duoc assign truoc khi resolve", {
      field: "ticketId",
      domainCode: "TICKET_REQUIRES_ASSIGNEE"
    });
  }

  ticket.status = "resolved";
  ticket.resolved_at = context.now;
  await ticket.save();
  await auditService.record({
    actorId: admin._id,
    action: "ticket.resolve",
    targetType: "support_ticket",
    targetId: String(ticket._id),
    requestId: context.requestId
  });
  await notifyTicketCreator(ticket, "Ticket da duoc giai quyet", ticket.subject);
  return ticket;
}

export async function closeTicket(
  ticketId: string,
  context: GraphQLContext
): Promise<SupportTicketDocument> {
  const admin = requireAuth(context);
  requireRole(admin, "admin");
  requireCsrf(context);

  const ticket = await findTicketOrThrow(ticketId);

  if (ticket.status !== "resolved") {
    throw new ConflictError("Chi ticket resolved moi co the close", {
      field: "ticketId",
      domainCode: "TICKET_INVALID_STATE"
    });
  }

  ticket.status = "closed";
  await ticket.save();
  await auditService.record({
    actorId: admin._id,
    action: "ticket.close",
    targetType: "support_ticket",
    targetId: String(ticket._id),
    requestId: context.requestId
  });
  await notifyTicketCreator(ticket, "Ticket da dong", ticket.subject);
  return ticket;
}

