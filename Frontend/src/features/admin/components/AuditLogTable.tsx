import type { AuditLog } from "../admin.types";

type AuditLogTableProps = {
  logs: AuditLog[];
  onSelect: (logId: string) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function AuditLogTable({ logs, onSelect }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <section className="empty-state">
        <h2>No audit logs found</h2>
        <p className="empty-copy">Change filters or run an audited admin action.</p>
      </section>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Target</th>
            <th>Request</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id}>
              <td>{formatDate(log.created_at)}</td>
              <td>
                <strong>{log.actor?.full_name ?? "System"}</strong>
                <span>{log.actor?.email ?? log.actor_id ?? "No actor"}</span>
              </td>
              <td>
                <span className="status-pill status-pill--audit">{log.action}</span>
              </td>
              <td>
                {log.target_type}
                <span>{log.target_id ?? "N/A"}</span>
              </td>
              <td>{log.request_id ?? "N/A"}</td>
              <td>
                <button type="button" className="text-button" onClick={() => onSelect(log._id)}>
                  Open
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

