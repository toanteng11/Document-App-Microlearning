import type { CreateSupportTicketInput, TicketCategory } from "./ticket.types";
import { ticketCategories } from "./ticket.types";

export type TicketFieldErrors = Partial<Record<keyof CreateSupportTicketInput, string>>;

function isTicketCategory(value: string): value is TicketCategory {
  return ticketCategories.includes(value as TicketCategory);
}

export function validateTicketForm(values: CreateSupportTicketInput): TicketFieldErrors {
  const errors: TicketFieldErrors = {};
  const subject = values.subject.trim();
  const description = values.description.trim();

  if (!isTicketCategory(values.category)) {
    errors.category = "Vui lòng chọn nhóm hỗ trợ.";
  }

  if (subject.length < 10 || subject.length > 200) {
    errors.subject = "Tiêu đề cần từ 10 đến 200 ký tự.";
  }

  if (description.length < 20) {
    errors.description = "Mô tả cần ít nhất 20 ký tự.";
  }

  return errors;
}
