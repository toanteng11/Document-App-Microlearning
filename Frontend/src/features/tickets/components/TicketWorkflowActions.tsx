import { useMemo, useState } from "react";
import { FormAlert } from "../../auth/components/FormAlert";
import { Button } from "../../../shared/components/Button";
import type { SupportTicket } from "../ticket.types";

export type TicketAdminOption = {
  _id: string;
  full_name: string;
  email: string;
};

type TicketWorkflowActionsProps = {
  ticket: SupportTicket;
  currentAdminId: string;
  adminOptions?: TicketAdminOption[];
  isSubmitting?: boolean;
  error?: string | null;
  onAssign: (assignedTo: string) => Promise<void>;
  onResolve: () => Promise<void>;
  onClose: () => Promise<void>;
};

export function TicketWorkflowActions({
  ticket,
  currentAdminId,
  adminOptions = [],
  isSubmitting = false,
  error,
  onAssign,
  onResolve,
  onClose
}: TicketWorkflowActionsProps) {
  const assignableAdmins = useMemo(() => {
    const options = adminOptions.length
      ? adminOptions
      : [
          {
            _id: currentAdminId,
            full_name: "Current admin",
            email: ""
          }
        ];

    return options.filter(
      (option, index, list) => list.findIndex((item) => item._id === option._id) === index
    );
  }, [adminOptions, currentAdminId]);
  const [selectedAdminId, setSelectedAdminId] = useState(currentAdminId);

  async function confirmAndRun(message: string, action: () => Promise<void>) {
    if (!window.confirm(message)) {
      return;
    }

    await action();
  }

  return (
    <section className="ticket-workflow">
      <h2>Workflow actions</h2>
      {error ? <FormAlert>{error}</FormAlert> : null}
      {ticket.status === "open" ? (
        <div className="stack-form">
          <label className="form-field" htmlFor="ticket-assignee">
            <span>Assignee</span>
            <select
              id="ticket-assignee"
              value={selectedAdminId}
              onChange={(event) => setSelectedAdminId(event.target.value)}
            >
              {assignableAdmins.map((admin) => (
                <option key={admin._id} value={admin._id}>
                  {admin.full_name}
                  {admin.email ? ` (${admin.email})` : ""}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            disabled={isSubmitting || !selectedAdminId}
            onClick={() =>
              void confirmAndRun("Assign this ticket to the selected admin?", () =>
                onAssign(selectedAdminId)
              )
            }
          >
            Assign ticket
          </Button>
        </div>
      ) : null}
      {ticket.status === "in_progress" ? (
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() =>
            void confirmAndRun("Confirm this ticket has been resolved?", onResolve)
          }
        >
          Resolve
        </Button>
      ) : null}
      {ticket.status === "resolved" ? (
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => void confirmAndRun("Close this ticket?", onClose)}
        >
          Close
        </Button>
      ) : null}
      {ticket.status === "closed" ? (
        <p className="empty-copy">This ticket is closed and remains available for review.</p>
      ) : null}
    </section>
  );
}
