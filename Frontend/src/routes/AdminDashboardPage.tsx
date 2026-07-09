import { useQuery } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { AdminKpiGrid } from "../features/admin/components/AdminKpiGrid";
import type { AdminDashboardSummary } from "../features/admin/admin.types";
import { GET_ADMIN_DASHBOARD_SUMMARY_QUERY } from "../features/admin/admin.graphql";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

export function AdminDashboardPage() {
  const { data, loading, error, refetch } = useQuery<{
    getAdminDashboardSummary: AdminDashboardSummary;
  }>(GET_ADMIN_DASHBOARD_SUMMARY_QUERY);

  if (loading && !data) {
    return <LoadingState title="Loading admin dashboard" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load admin dashboard"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const summary = data?.getAdminDashboardSummary;

  if (!summary) {
    return <ErrorState title="Dashboard data is unavailable" />;
  }

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Admin</p>
        <h1>Operations dashboard</h1>
        <p className="lede">Monitor users, courses, tickets and audited admin actions.</p>
      </header>

      <AdminKpiGrid
        items={[
          {
            label: "Users",
            value: summary.users.total,
            helper: `${summary.users.active} active / ${summary.users.inactive} locked`
          },
          {
            label: "Courses",
            value: summary.courses.total,
            helper: `${summary.courses.published} published / ${summary.courses.draft} draft`
          },
          {
            label: "Tickets",
            value: summary.tickets.total,
            helper: `${summary.tickets.open + summary.tickets.in_progress} active`
          },
          {
            label: "Audit 24h",
            value: summary.audit.total_24h,
            helper: "Recent audited events"
          }
        ]}
      />

      <section className="admin-dashboard-grid">
        <article className="surface-panel">
          <div className="page-heading--with-action">
            <div>
              <p className="eyebrow">Tickets</p>
              <h2>Queue snapshot</h2>
            </div>
            <Button asChild variant="secondary">
              <Link to="/admin/tickets">Open tickets</Link>
            </Button>
          </div>
          <dl className="compact-meta compact-meta--inline">
            <div>
              <dt>Open</dt>
              <dd>{summary.tickets.open}</dd>
            </div>
            <div>
              <dt>In progress</dt>
              <dd>{summary.tickets.in_progress}</dd>
            </div>
            <div>
              <dt>Urgent</dt>
              <dd>{summary.tickets.urgent}</dd>
            </div>
          </dl>
        </article>

        <article className="surface-panel">
          <div className="page-heading--with-action">
            <div>
              <p className="eyebrow">Courses</p>
              <h2>Course status</h2>
            </div>
            <Button asChild variant="secondary">
              <Link to="/admin/courses">Open courses</Link>
            </Button>
          </div>
          <dl className="compact-meta compact-meta--inline">
            <div>
              <dt>Draft</dt>
              <dd>{summary.courses.draft}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{summary.courses.published}</dd>
            </div>
            <div>
              <dt>Archived</dt>
              <dd>{summary.courses.archived}</dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="surface-panel surface-panel--wide">
        <div className="page-heading--with-action">
          <div>
            <p className="eyebrow">Audit</p>
            <h2>Recent audit logs</h2>
          </div>
          <Button asChild variant="secondary">
            <Link to="/admin/audit-logs">Open audit</Link>
          </Button>
        </div>
        {summary.audit.recent_logs.length === 0 ? (
          <p className="empty-copy">No audited admin actions yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Target</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {summary.audit.recent_logs.map((log) => (
                  <tr key={log._id}>
                    <td>{log.action}</td>
                    <td>{log.actor?.email ?? "System"}</td>
                    <td>
                      {log.target_type}
                      <span>{log.target_id ?? "N/A"}</span>
                    </td>
                    <td>{formatDate(log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

