import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { AdminFilterBar } from "../features/admin/components/AdminFilterBar";
import { AdminPagination } from "../features/admin/components/AdminPagination";
import { AdminUserTable } from "../features/admin/components/AdminUserTable";
import type { AdminUserFilterInput, UserListResult } from "../features/admin/admin.types";
import { GET_ALL_USERS_QUERY } from "../features/admin/admin.graphql";
import type { UserRole } from "../features/auth/auth.types";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type UserFilters = {
  search: string;
  role: "" | UserRole;
  status: "" | "active" | "locked";
};

const emptyFilters: UserFilters = {
  search: "",
  role: "",
  status: ""
};

export function AdminUsersPage() {
  const [filters, setFilters] = useState<UserFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const variables = useMemo(
    () => ({
      filter: {
        search: filters.search.trim() || null,
        role: filters.role || null,
        is_active:
          filters.status === "active" ? true : filters.status === "locked" ? false : null
      } satisfies AdminUserFilterInput,
      pagination: {
        page,
        limit: 20
      }
    }),
    [filters.role, filters.search, filters.status, page]
  );
  const { data, loading, error, refetch } = useQuery<
    { getAllUsers: UserListResult },
    typeof variables
  >(GET_ALL_USERS_QUERY, {
    variables
  });

  if (loading && !data) {
    return <LoadingState title="Loading users" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load users"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const result = data?.getAllUsers;

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Admin users</p>
        <h1>User management</h1>
        <p className="lede">Search, filter and open user detail before changing roles or status.</p>
      </header>

      <AdminFilterBar>
        <label htmlFor="admin-user-search">
          <span>Search</span>
          <input
            id="admin-user-search"
            value={filters.search}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, search: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="admin-user-role">
          <span>Role</span>
          <select
            id="admin-user-role"
            value={filters.role}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, role: event.target.value as UserFilters["role"] }));
            }}
          >
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="instructor">Instructor</option>
            <option value="learner">Learner</option>
          </select>
        </label>
        <label htmlFor="admin-user-status">
          <span>Status</span>
          <select
            id="admin-user-status"
            value={filters.status}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({
                ...current,
                status: event.target.value as UserFilters["status"]
              }));
            }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="locked">Locked</option>
          </select>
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
        <span>users</span>
      </div>
      <AdminUserTable users={result?.users ?? []} />
      {result ? <AdminPagination pagination={result.pagination} onPageChange={setPage} /> : null}
    </section>
  );
}

