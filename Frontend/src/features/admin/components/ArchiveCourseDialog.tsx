import { useState } from "react";
import { FormAlert } from "../../auth/components/FormAlert";
import { Button } from "../../../shared/components/Button";

type ArchiveCourseDialogProps = {
  isSubmitting?: boolean;
  error?: string | null;
  onArchive: (reason: string) => Promise<void>;
};

export function ArchiveCourseDialog({
  isSubmitting = false,
  error,
  onArchive
}: ArchiveCourseDialogProps) {
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  async function submit() {
    const trimmedReason = reason.trim();

    if (trimmedReason.length < 10) {
      setLocalError("Archive reason must be at least 10 characters.");
      return;
    }

    if (!window.confirm("Archive this course?")) {
      return;
    }

    await onArchive(trimmedReason);
  }

  return (
    <section className="surface-panel admin-action-panel">
      <h2>Archive course</h2>
      <p className="empty-copy">Admin archive requires a reason and will be written to audit logs.</p>
      <label className="form-field" htmlFor="archive-reason">
        <span>Archive reason</span>
        <textarea
          id="archive-reason"
          className="form-textarea"
          value={reason}
          minLength={10}
          maxLength={500}
          onChange={(event) => {
            setLocalError(null);
            setReason(event.target.value);
          }}
        />
        <span className="field-hint">{reason.trim().length}/500</span>
      </label>
      {localError ? <FormAlert>{localError}</FormAlert> : null}
      {error ? <FormAlert>{error}</FormAlert> : null}
      <div className="form-actions">
        <Button type="button" variant="secondary" disabled={isSubmitting} onClick={() => void submit()}>
          Archive course
        </Button>
      </div>
    </section>
  );
}

