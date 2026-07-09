import type {
  TicketCategory,
  TicketPriority,
  TicketStatus
} from "../../models/SupportTicket.model";
import type { PaginationInfo, PaginationInput } from "../courses/course.types";

export type TicketPaginationInput = PaginationInput;

export type CreateSupportTicketInput = {
  subject: string;
  description: string;
  category: TicketCategory;
};

export type TicketFilterInput = {
  status?: TicketStatus | null;
  priority?: TicketPriority | null;
  category?: TicketCategory | null;
  assigned_to?: string | null;
};

export type SupportTicketListResult<TTicket> = {
  tickets: TTicket[];
  pagination: PaginationInfo;
};

