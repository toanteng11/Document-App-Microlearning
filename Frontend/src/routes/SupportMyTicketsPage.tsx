import { useQuery } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { TicketList } from "../features/tickets/components/TicketList";
import type { SupportTicketListResult } from "../features/tickets/ticket.types";
import { GET_MY_TICKETS_QUERY } from "../graphql/queries/tickets";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function SupportMyTicketsPage() {
  const { data, loading, error, refetch } = useQuery<
    { getMyTickets: SupportTicketListResult },
    { pagination: { page: number; limit: number } }
  >(GET_MY_TICKETS_QUERY, {
    variables: {
      pagination: {
        page: 1,
        limit: 30
      }
    }
  });

  if (loading && !data) {
    return <LoadingState title="Đang tải ticket" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Không tải được ticket"
        description={appError.message}
        actionLabel="Thử lại"
        onAction={() => void refetch()}
      />
    );
  }

  const tickets = data?.getMyTickets.tickets ?? [];

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Support</p>
          <h1>Ticket của tôi</h1>
          <p className="lede">Theo dõi trạng thái xử lý yêu cầu hỗ trợ đã gửi.</p>
        </div>
        <Button asChild>
          <Link to="/support/new">Tạo ticket</Link>
        </Button>
      </header>
      <TicketList tickets={tickets} />
    </section>
  );
}
