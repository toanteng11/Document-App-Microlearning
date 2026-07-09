import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { TicketList } from "../features/tickets/components/TicketList";
import type {
  SupportTicketListResult,
  TicketCategory,
  TicketFilterInput,
  TicketPriority,
  TicketStatus
} from "../features/tickets/ticket.types";
import {
  ticketCategories,
  ticketCategoryLabels,
  ticketPriorities,
  ticketPriorityLabels,
  ticketStatuses,
  ticketStatusLabels
} from "../features/tickets/ticket.types";
import { GET_ALL_TICKETS_QUERY } from "../graphql/queries/tickets";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type AdminTicketFilters = {
  status: "" | TicketStatus;
  priority: "" | TicketPriority;
  category: "" | TicketCategory;
};

const emptyFilters: AdminTicketFilters = {
  status: "",
  priority: "",
  category: ""
};

export function AdminTicketsPage() {
  const [filters, setFilters] = useState<AdminTicketFilters>(emptyFilters);
  const variables = useMemo(
    () => ({
      filter: {
        status: filters.status || null,
        priority: filters.priority || null,
        category: filters.category || null
      } satisfies TicketFilterInput,
      pagination: {
        page: 1,
        limit: 50
      }
    }),
    [filters.category, filters.priority, filters.status]
  );
  const { data, loading, error, refetch } = useQuery<
    { getAllTickets: SupportTicketListResult },
    typeof variables
  >(GET_ALL_TICKETS_QUERY, {
    variables
  });

  if (loading && !data) {
    return <LoadingState title="Đang tải ticket admin" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Không tải được ticket admin"
        description={appError.message}
        actionLabel="Thử lại"
        onAction={() => void refetch()}
      />
    );
  }

  const tickets = data?.getAllTickets.tickets ?? [];

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Admin</p>
        <h1>Support ticket queue</h1>
        <p className="lede">Lọc, xem chi tiết và xử lý ticket hỗ trợ trong hệ thống.</p>
      </header>

      <section className="filter-bar filter-bar--compact">
        <label htmlFor="ticket-status-filter">
          <span>Trạng thái</span>
          <select
            id="ticket-status-filter"
            value={filters.status}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                status: event.target.value as AdminTicketFilters["status"]
              }))
            }
          >
            <option value="">Tất cả</option>
            {ticketStatuses.map((status) => (
              <option key={status} value={status}>
                {ticketStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="ticket-priority-filter">
          <span>Ưu tiên</span>
          <select
            id="ticket-priority-filter"
            value={filters.priority}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                priority: event.target.value as AdminTicketFilters["priority"]
              }))
            }
          >
            <option value="">Tất cả</option>
            {ticketPriorities.map((priority) => (
              <option key={priority} value={priority}>
                {ticketPriorityLabels[priority]}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="ticket-category-filter">
          <span>Nhóm</span>
          <select
            id="ticket-category-filter"
            value={filters.category}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                category: event.target.value as AdminTicketFilters["category"]
              }))
            }
          >
            <option value="">Tất cả</option>
            {ticketCategories.map((category) => (
              <option key={category} value={category}>
                {ticketCategoryLabels[category]}
              </option>
            ))}
          </select>
        </label>
        <div className="filter-bar__actions">
          <Button type="button" variant="secondary" onClick={() => setFilters(emptyFilters)}>
            Xóa lọc
          </Button>
        </div>
      </section>

      <div className="result-summary">
        <strong>{data?.getAllTickets.pagination.total ?? tickets.length}</strong>
        <span>ticket</span>
      </div>
      <TicketList tickets={tickets} mode="admin" />
    </section>
  );
}
