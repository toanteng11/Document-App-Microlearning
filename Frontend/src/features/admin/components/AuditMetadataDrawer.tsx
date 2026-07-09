import type { AuditLog } from "../admin.types";
import { Button } from "../../../shared/components/Button";

type AuditMetadataDrawerProps = {
  log: AuditLog | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
};

function formatJson(value: unknown) {
  if (value === undefined || value === null) {
    return "{}";
  }

  return JSON.stringify(value, null, 2);
}

export function AuditMetadataDrawer({ log, loading = false, error, onClose }: AuditMetadataDrawerProps) {
  if (!log && !loading && !error) {
    return null;
  }

  return (
    <aside className="surface-panel surface-panel--wide audit-drawer" aria-label="Audit metadata">
      <div className="page-heading--with-action">
        <div>
          <p className="eyebrow">Audit detail</p>
          <h2>{log?.action ?? "Loading"}</h2>
        </div>
        <Button type="button" variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
      {loading ? <p className="empty-copy">Loading audit metadata...</p> : null}
      {error ? <p className="inline-alert">{error}</p> : null}
      {log ? (
        <>
          <dl className="compact-meta compact-meta--inline">
            <div>
              <dt>Actor</dt>
              <dd>{log.actor?.email ?? "System"}</dd>
            </div>
            <div>
              <dt>Target</dt>
              <dd>
                {log.target_type} / {log.target_id ?? "N/A"}
              </dd>
            </div>
            <div>
              <dt>Request ID</dt>
              <dd>{log.request_id ?? "N/A"}</dd>
            </div>
            <div>
              <dt>IP</dt>
              <dd>{log.ip ?? "N/A"}</dd>
            </div>
          </dl>
          <pre className="metadata-json">{formatJson(log.metadata)}</pre>
        </>
      ) : null}
    </aside>
  );
}

