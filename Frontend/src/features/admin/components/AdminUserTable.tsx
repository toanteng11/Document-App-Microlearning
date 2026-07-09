import { Link } from "react-router-dom";
import type { AuthUser, UserRole } from "../../auth/auth.types";
import { Button } from "../../../shared/components/Button";
import { adminRoleLabels } from "../admin.types";

type AdminUserTableProps = {
  users: AuthUser[];
};

function formatDate(value?: string | null) {
  if (!value) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export function RoleBadge({ role }: { role: UserRole }) {
  return <span className={`status-pill status-pill--role-${role}`}>{adminRoleLabels[role]}</span>;
}

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className={isActive ? "status-pill status-pill--paid" : "status-pill status-pill--expired"}>
      {isActive ? "Active" : "Locked"}
    </span>
  );
}

export function AdminUserTable({ users }: AdminUserTableProps) {
  if (users.length === 0) {
    return (
      <section className="empty-state">
        <h2>No users found</h2>
        <p className="empty-copy">Change filters to inspect another user group.</p>
      </section>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Roles</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>
                <strong>{user.full_name}</strong>
                <span>{user.email}</span>
              </td>
              <td>
                <div className="metadata-row">
                  {user.roles.map((role) => (
                    <RoleBadge key={role} role={role} />
                  ))}
                </div>
              </td>
              <td>
                <UserStatusBadge isActive={user.is_active} />
              </td>
              <td>{formatDate(user.created_at)}</td>
              <td>
                <Button asChild variant="secondary">
                  <Link to={`/admin/users/${user._id}`}>View</Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

