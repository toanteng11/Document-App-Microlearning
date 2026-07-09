import type { TicketPriority, TicketStatus } from "../ticket.types";
import { ticketPriorityLabels, ticketStatusLabels } from "../ticket.types";

type TicketStatusBadgeProps = {
  status?: TicketStatus;
  priority?: TicketPriority;
};

export function TicketStatusBadge({ status, priority }: TicketStatusBadgeProps) {
  if (status) {
    return (
      <span className={`status-pill status-pill--ticket-${status}`}>
        {ticketStatusLabels[status]}
      </span>
    );
  }

  if (priority) {
    return (
      <span className={`status-pill status-pill--priority-${priority}`}>
        {ticketPriorityLabels[priority]}
      </span>
    );
  }

  return null;
}
