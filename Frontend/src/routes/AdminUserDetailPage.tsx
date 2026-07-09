import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Link, useParams } from "react-router-dom";
import { RoleBadge, UserStatusBadge } from "../features/admin/components/AdminUserTable";
import { UserRoleEditor } from "../features/admin/components/UserRoleEditor";
import { UserStatusActions } from "../features/admin/components/UserStatusActions";
import {
  GET_USER_BY_ID_QUERY,
  TOGGLE_USER_ACTIVE_MUTATION,
  UPDATE_USER_ROLE_MUTATION
} from "../features/admin/admin.graphql";
import { useAuth } from "../features/auth/useAuth";
import type { AuthUser, UserRole } from "../features/auth/auth.types";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

function formatDate(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function AdminUserDetailPage() {
  const auth = useAuth();
  const { userId } = useParams<{ userId: string }>();
  const [roleMessage, setRoleMessage] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const { data, loading, error, refetch } = useQuery<{ getUserById: AuthUser | null }, { id: string }>(
    GET_USER_BY_ID_QUERY,
    {
      skip: !userId,
      variables: {
        id: userId ?? ""
      }
    }
  );
  const [updateRole, updateRoleState] = useMutation<
    { updateUserRole: AuthUser },
    { userId: string; roles: UserRole[] }
  >(UPDATE_USER_ROLE_MUTATION);
  const [toggleUserActive, toggleState] = useMutation<
    { toggleUserActive: AuthUser },
    { userId: string; isActive: boolean }
  >(TOGGLE_USER_ACTIVE_MUTATION);

  async function submitRoles(roles: UserRole[]) {
    if (!userId) {
      return;
    }

    setRoleError(null);
    setRoleMessage(null);

    try {
      await updateRole({
        variables: {
          userId,
          roles
        }
      });
      setRoleMessage("Roles updated.");
      await refetch();
    } catch (mutationError) {
      setRoleError(extractAppError(mutationError).message);
    }
  }

  async function submitStatus(isActive: boolean) {
    if (!userId) {
      return;
    }

    setStatusError(null);
    setStatusMessage(null);

    try {
      await toggleUserActive({
        variables: {
          userId,
          isActive
        }
      });
      setStatusMessage(isActive ? "User unlocked." : "User locked.");
      await refetch();
    } catch (mutationError) {
      setStatusError(extractAppError(mutationError).message);
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading user detail" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load user"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const user = data?.getUserById;

  if (!user || !userId) {
    return <ErrorState title="User not found" description="This user does not exist." />;
  }

  if (!auth.user) {
    return <ErrorState title="Admin session unavailable" />;
  }

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Admin user</p>
          <h1>{user.full_name}</h1>
          <p className="lede">{user.email}</p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/admin/users">Back to users</Link>
        </Button>
      </header>

      <section className="admin-detail-grid">
        <article className="surface-panel">
          <h2>User profile</h2>
          <dl className="definition-list">
            <div>
              <dt>Status</dt>
              <dd>
                <UserStatusBadge isActive={user.is_active} />
              </dd>
            </div>
            <div>
              <dt>Roles</dt>
              <dd>
                <div className="metadata-row">
                  {user.roles.map((role) => (
                    <RoleBadge key={role} role={role} />
                  ))}
                </div>
              </dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatDate(user.updated_at)}</dd>
            </div>
          </dl>
          <p className="empty-copy">Role and status changes are written to audit logs.</p>
        </article>

        <div className="page-stack">
          <UserRoleEditor
            roles={user.roles}
            isSubmitting={updateRoleState.loading}
            error={roleError}
            success={roleMessage}
            onSubmit={submitRoles}
          />
          <UserStatusActions
            user={user}
            currentUserId={auth.user._id}
            isSubmitting={toggleState.loading}
            error={statusError}
            success={statusMessage}
            onToggle={submitStatus}
          />
        </div>
      </section>
    </section>
  );
}

