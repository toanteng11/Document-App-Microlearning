import { FormAlert } from "../../auth/components/FormAlert";
import type { AuthUser } from "../../auth/auth.types";
import { Button } from "../../../shared/components/Button";
import { UserStatusBadge } from "./AdminUserTable";

type UserStatusActionsProps = {
  user: AuthUser;
  currentUserId: string;
  isSubmitting?: boolean;
  error?: string | null;
  success?: string | null;
  onToggle: (isActive: boolean) => Promise<void>;
};

export function UserStatusActions({
  user,
  currentUserId,
  isSubmitting = false,
  error,
  success,
  onToggle
}: UserStatusActionsProps) {
  const isSelf = user._id === currentUserId;
  const nextActive = !user.is_active;
  const actionLabel = user.is_active ? "Lock user" : "Unlock user";
  const disabled = isSubmitting || (isSelf && user.is_active);

  async function submit() {
    if (!window.confirm(`${actionLabel}?`)) {
      return;
    }

    await onToggle(nextActive);
  }

  return (
    <section className="surface-panel admin-action-panel">
      <h2>Account status</h2>
      <UserStatusBadge isActive={user.is_active} />
      {isSelf ? <p className="empty-copy">Current admin account cannot lock itself.</p> : null}
      {error ? <FormAlert>{error}</FormAlert> : null}
      {success ? <FormAlert type="success">{success}</FormAlert> : null}
      <div className="form-actions">
        <Button type="button" variant={user.is_active ? "secondary" : "primary"} disabled={disabled} onClick={() => void submit()}>
          {actionLabel}
        </Button>
      </div>
    </section>
  );
}

