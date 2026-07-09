import { Link } from "react-router-dom";
import type { SupportTicket } from "../ticket.types";
import { ticketCategoryLabels } from "../ticket.types";
import { TicketStatusBadge } from "./TicketStatusBadge";

type TicketListProps = {
  tickets: SupportTicket[];
  mode?: "mine" | "admin";
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function TicketList({ tickets, mode = "mine" }: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <section className="empty-state">
        <h2>Chưa có ticket</h2>
        <p className="empty-copy">Khi có yêu cầu hỗ trợ, danh sách sẽ hiển thị tại đây.</p>
      </section>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Ticket</th>
            {mode === "admin" ? <th>Người gửi</th> : null}
            <th>Nhóm</th>
            <th>Trạng thái</th>
            <th>Ưu tiên</th>
            <th>Cập nhật</th>
            {mode === "admin" ? <th>Thao tác</th> : null}
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td>
                <strong>{ticket.subject}</strong>
                <span>{ticket.description}</span>
              </td>
              {mode === "admin" ? (
                <td>
                  <strong>{ticket.created_by.full_name}</strong>
                  <span>{ticket.created_by.email}</span>
                </td>
              ) : null}
              <td>{ticketCategoryLabels[ticket.category]}</td>
              <td>
                <TicketStatusBadge status={ticket.status} />
              </td>
              <td>
                <TicketStatusBadge priority={ticket.priority} />
              </td>
              <td>
                <time dateTime={ticket.updated_at}>{formatDate(ticket.updated_at)}</time>
                {ticket.assigned_to ? <span>{ticket.assigned_to.full_name}</span> : null}
              </td>
              {mode === "admin" ? (
                <td>
                  <Link className="text-button" to={`/admin/tickets/${ticket._id}`}>
                    Chi tiết
                  </Link>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
