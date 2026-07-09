import { useState } from "react";
import { FormAlert } from "../../auth/components/FormAlert";
import type { UserRole } from "../../auth/auth.types";
import { Button } from "../../../shared/components/Button";
import { adminRoleLabels } from "../admin.types";

type UserRoleEditorProps = {
  roles: UserRole[];
  isSubmitting?: boolean;
  error?: string | null;
  success?: string | null;
  onSubmit: (roles: UserRole[]) => Promise<void>;
};

const roleOptions: UserRole[] = ["admin", "instructor", "learner"];

function toRoleKey(roles: UserRole[]) {
  return [...roles].sort().join("|");
}

export function UserRoleEditor({
  roles,
  isSubmitting = false,
  error,
  success,
  onSubmit
}: UserRoleEditorProps) {
  const rolesKey = toRoleKey(roles);
  const [draft, setDraft] = useState<{
    rolesKey: string;
    selectedRoles: UserRole[];
  }>({
    rolesKey,
    selectedRoles: roles
  });
  const [localError, setLocalError] = useState<string | null>(null);
  const selectedRoles = draft.rolesKey === rolesKey ? draft.selectedRoles : roles;

  function toggleRole(role: UserRole) {
    setLocalError(null);
    setDraft({
      rolesKey,
      selectedRoles: selectedRoles.includes(role)
        ? selectedRoles.filter((item) => item !== role)
        : [...selectedRoles, role]
    });
  }

  async function submit() {
    if (selectedRoles.length === 0) {
      setLocalError("Select at least one role.");
      return;
    }

    if (!window.confirm("Update roles for this user?")) {
      return;
    }

    await onSubmit(selectedRoles);
  }

  return (
    <section className="surface-panel admin-action-panel">
      <h2>Roles</h2>
      <div className="role-checkbox-grid">
        {roleOptions.map((role) => (
          <label key={role} className="checkbox-field">
            <input
              type="checkbox"
              checked={selectedRoles.includes(role)}
              onChange={() => toggleRole(role)}
            />
            <span>{adminRoleLabels[role]}</span>
          </label>
        ))}
      </div>
      {localError ? <FormAlert>{localError}</FormAlert> : null}
      {error ? <FormAlert>{error}</FormAlert> : null}
      {success ? <FormAlert type="success">{success}</FormAlert> : null}
      <div className="form-actions">
        <Button type="button" disabled={isSubmitting} onClick={() => void submit()}>
          Save roles
        </Button>
      </div>
    </section>
  );
}
