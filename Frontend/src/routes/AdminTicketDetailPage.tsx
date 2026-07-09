import { useMutation, useQuery } from "@apollo/client/react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { AdminUserFilterInput, UserListResult } from "../features/admin/admin.types";
import { GET_ALL_USERS_QUERY } from "../features/admin/admin.graphql";
import { useAuth } from "../features/auth/useAuth";
import { TicketStatusBadge } from "../features/tickets/components/TicketStatusBadge";
import { TicketWorkflowActions } from "../features/tickets/components/TicketWorkflowActions";
import type { SupportTicket } from "../features/tickets/ticket.types";
import { ticketCategoryLabels } from "../features/tickets/ticket.types";
import {
  ASSIGN_TICKET_MUTATION,
  CLOSE_TICKET_MUTATION,
  RESOLVE_TICKET_MUTATION
} from "../graphql/mutations/tickets";
import { GET_TICKET_BY_ID_QUERY } from "../graphql/queries/tickets";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function AdminTicketDetailPage() {
  const auth = useAuth();
  const { ticketId } = useParams<{ ticketId: string }>();
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const adminDirectoryVariables = useMemo(
    () => ({
      filter: {
        search: null,
        role: "admin",
        is_active: true
      } satisfies AdminUserFilterInput,
      pagination: {
        page: 1,
        limit: 50
      }
    }),
    []
  );
  const { data, loading, error, refetch } = useQuery<
    { getTicketById: SupportTicket | null },
    { id: string }
  >(GET_TICKET_BY_ID_QUERY, {
    skip: !ticketId,
    variables: {
      id: ticketId ?? ""
    }
  });
  const { data: adminDirectoryData } = useQuery<
    { getAllUsers: UserListResult },
    typeof adminDirectoryVariables
  >(GET_ALL_USERS_QUERY, {
    variables: adminDirectoryVariables
  });
  const [assignTicket, assignState] = useMutation<
    { assignTicket: SupportTicket },
    { ticketId: string; assignedTo: string }
  >(ASSIGN_TICKET_MUTATION);
  const [resolveTicket, resolveState] = useMutation<
    { resolveTicket: SupportTicket },
    { ticketId: string }
  >(RESOLVE_TICKET_MUTATION);
  const [closeTicket, closeState] = useMutation<
    { closeTicket: SupportTicket },
    { ticketId: string }
  >(CLOSE_TICKET_MUTATION);
  const isSubmitting = assignState.loading || resolveState.loading || closeState.loading;

  async function runWorkflow(action: () => Promise<unknown>) {
    setWorkflowError(null);

    try {
      await action();
      await refetch();
    } catch (workflowActionError) {
      setWorkflowError(extractAppError(workflowActionError).message);
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading ticket detail" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load ticket"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const ticket = data?.getTicketById;

  if (!ticket || !ticketId) {
    return <ErrorState title="Ticket not found" description="This ticket does not exist." />;
  }

  if (!auth.user) {
    return <ErrorState title="Admin session unavailable" description="Please sign in again." />;
  }

  const adminOptions = adminDirectoryData?.getAllUsers.users ?? [auth.user];

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Admin ticket</p>
          <h1>{ticket.subject}</h1>
          <p className="lede">{ticket.description}</p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/admin/tickets">Back to tickets</Link>
        </Button>
      </header>

      <section className="ticket-detail-grid">
        <article className="surface-panel">
          <h2>Ticket information</h2>
          <dl className="definition-list">
            <div>
              <dt>Requester</dt>
              <dd>
                {ticket.created_by.full_name}
                <span>{ticket.created_by.email}</span>
              </dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{ticketCategoryLabels[ticket.category]}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <TicketStatusBadge status={ticket.status} />
              </dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd>
                <TicketStatusBadge priority={ticket.priority} />
              </dd>
            </div>
            <div>
              <dt>Assigned</dt>
              <dd>{ticket.assigned_to?.full_name ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(ticket.created_at)}</dd>
            </div>
            <div>
              <dt>Resolved</dt>
              <dd>{formatDate(ticket.resolved_at)}</dd>
            </div>
          </dl>
        </article>
        <TicketWorkflowActions
          ticket={ticket}
          currentAdminId={auth.user._id}
          adminOptions={adminOptions}
          isSubmitting={isSubmitting}
          error={workflowError}
          onAssign={(assignedTo) =>
            runWorkflow(() =>
              assignTicket({
                variables: {
                  ticketId,
                  assignedTo
                }
              })
            )
          }
          onResolve={() =>
            runWorkflow(() =>
              resolveTicket({
                variables: {
                  ticketId
                }
              })
            )
          }
          onClose={() =>
            runWorkflow(() =>
              closeTicket({
                variables: {
                  ticketId
                }
              })
            )
          }
        />
      </section>
    </section>
  );
}
