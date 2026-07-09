import type { AuthUser } from "../auth/auth.types";
import type { PaginationInfo } from "../catalog/course.types";

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketCategory = "technical" | "billing" | "content" | "account" | "other";

export type SupportTicket = {
  __typename?: "SupportTicket";
  _id: string;
  created_by: AuthUser;
  subject: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to?: AuthUser | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type SupportTicketListResult = {
  tickets: SupportTicket[];
  pagination: PaginationInfo;
};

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

export const ticketCategoryLabels: Record<TicketCategory, string> = {
  technical: "Kỹ thuật",
  billing: "Thanh toán",
  content: "Nội dung",
  account: "Tài khoản",
  other: "Khác"
};

export const ticketStatusLabels: Record<TicketStatus, string> = {
  open: "Mới mở",
  in_progress: "Đang xử lý",
  resolved: "Đã giải quyết",
  closed: "Đã đóng"
};

export const ticketPriorityLabels: Record<TicketPriority, string> = {
  low: "Thấp",
  medium: "Trung bình",
  high: "Cao",
  urgent: "Khẩn cấp"
};

export const ticketCategories = Object.keys(ticketCategoryLabels) as TicketCategory[];
export const ticketStatuses = Object.keys(ticketStatusLabels) as TicketStatus[];
export const ticketPriorities = Object.keys(ticketPriorityLabels) as TicketPriority[];
