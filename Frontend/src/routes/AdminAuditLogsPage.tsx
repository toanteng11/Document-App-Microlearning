import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { AdminFilterBar } from "../features/admin/components/AdminFilterBar";
import { AdminPagination } from "../features/admin/components/AdminPagination";
import { AuditLogTable } from "../features/admin/components/AuditLogTable";
import { AuditMetadataDrawer } from "../features/admin/components/AuditMetadataDrawer";
import type { AuditLog, AuditLogFilterInput, AuditLogListResult } from "../features/admin/admin.types";
import {
  GET_AUDIT_LOGS_QUERY,
  GET_AUDIT_LOG_BY_ID_QUERY
} from "../features/admin/admin.graphql";
import { auditTargetTypes } from "../features/admin/admin.types";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type AuditFilters = {
  actorId: string;
  action: string;
  target_type: string;
  target_id: string;
  date_from: string;
  date_to: string;
};

const emptyFilters: AuditFilters = {
  actorId: "",
  action: "",
  target_type: "",
  target_id: "",
  date_from: "",
  date_to: ""
};

export function AdminAuditLogsPage() {
  const [filters, setFilters] = useState<AuditFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const variables = useMemo(
    () => ({
      filter: {
        actorId: filters.actorId.trim() || null,
        action: filters.action.trim() || null,
        target_type: filters.target_type || null,
        target_id: filters.target_id.trim() || null,
        date_from: filters.date_from || null,
        date_to: filters.date_to || null
      } satisfies AuditLogFilterInput,
      pagination: {
        page,
        limit: 20
      }
    }),
    [filters.action, filters.actorId, filters.date_from, filters.date_to, filters.target_id, filters.target_type, page]
  );
  const { data, loading, error, refetch } = useQuery<
    { getAuditLogs: AuditLogListResult },
    typeof variables
  >(GET_AUDIT_LOGS_QUERY, {
    variables
  });
  const {
    data: detailData,
    loading: detailLoading,
    error: detailError
  } = useQuery<{ getAuditLogById: AuditLog | null }, { id: string }>(GET_AUDIT_LOG_BY_ID_QUERY, {
    skip: !selectedLogId,
    variables: {
      id: selectedLogId ?? ""
    }
  });

  if (loading && !data) {
    return <LoadingState title="Loading audit logs" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load audit logs"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const result = data?.getAuditLogs;

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Admin audit</p>
        <h1>Audit logs</h1>
        <p className="lede">Read-only evidence for admin and destructive actions.</p>
      </header>

      <AdminFilterBar>
        <label htmlFor="audit-action-filter">
          <span>Action</span>
          <input
            id="audit-action-filter"
            value={filters.action}
            placeholder="user.role_update"
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, action: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="audit-actor-filter">
          <span>Actor ID</span>
          <input
            id="audit-actor-filter"
            value={filters.actorId}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, actorId: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="audit-target-type-filter">
          <span>Target type</span>
          <select
            id="audit-target-type-filter"
            value={filters.target_type}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, target_type: event.target.value }));
            }}
          >
            <option value="">All targets</option>
            {auditTargetTypes.map((targetType) => (
              <option key={targetType} value={targetType}>
                {targetType}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="audit-target-id-filter">
          <span>Target ID</span>
          <input
            id="audit-target-id-filter"
            value={filters.target_id}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, target_id: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="audit-date-from-filter">
          <span>From</span>
          <input
            id="audit-date-from-filter"
            type="date"
            value={filters.date_from}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, date_from: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="audit-date-to-filter">
          <span>To</span>
          <input
            id="audit-date-to-filter"
            type="date"
            value={filters.date_to}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, date_to: event.target.value }));
            }}
          />
        </label>
        <div className="filter-bar__actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setPage(1);
              setFilters(emptyFilters);
            }}
          >
            Clear
          </Button>
        </div>
      </AdminFilterBar>

      <div className="result-summary">
        <strong>{result?.pagination.total ?? 0}</strong>
        <span>audit logs</span>
      </div>
      <AuditLogTable logs={result?.logs ?? []} onSelect={setSelectedLogId} />
      {result ? <AdminPagination pagination={result.pagination} onPageChange={setPage} /> : null}
      <AuditMetadataDrawer
        log={detailData?.getAuditLogById ?? null}
        loading={detailLoading}
        error={detailError ? extractAppError(detailError).message : null}
        onClose={() => setSelectedLogId(null)}
      />
    </section>
  );
}
