import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { AdminCourseTable } from "../features/admin/components/AdminCourseTable";
import { AdminFilterBar } from "../features/admin/components/AdminFilterBar";
import { AdminPagination } from "../features/admin/components/AdminPagination";
import type { AdminCourseFilterInput } from "../features/admin/admin.types";
import { GET_ALL_COURSES_ADMIN_QUERY } from "../features/admin/admin.graphql";
import type {
  CourseCategory,
  CourseLevel,
  CourseListResult,
  CourseStatus
} from "../features/catalog/course.types";
import { courseCategories, courseLevels, courseStatuses } from "../features/catalog/courseFilters";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type CourseFilters = {
  search: string;
  status: "" | CourseStatus;
  category: "" | CourseCategory;
  level: "" | CourseLevel;
  instructorId: string;
};

const emptyFilters: CourseFilters = {
  search: "",
  status: "",
  category: "",
  level: "",
  instructorId: ""
};

export function AdminCoursesPage() {
  const [filters, setFilters] = useState<CourseFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const variables = useMemo(
    () => ({
      filter: {
        search: filters.search.trim() || null,
        status: filters.status || null,
        category: filters.category || null,
        level: filters.level || null,
        instructorId: filters.instructorId.trim() || null
      } satisfies AdminCourseFilterInput,
      pagination: {
        page,
        limit: 20
      }
    }),
    [filters.category, filters.instructorId, filters.level, filters.search, filters.status, page]
  );
  const { data, loading, error, refetch } = useQuery<
    { getAllCoursesAdmin: CourseListResult },
    typeof variables
  >(GET_ALL_COURSES_ADMIN_QUERY, {
    variables
  });

  if (loading && !data) {
    return <LoadingState title="Loading courses" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load admin courses"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const result = data?.getAllCoursesAdmin;

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Admin courses</p>
        <h1>Course management</h1>
        <p className="lede">Inspect draft, published and archived courses across instructors.</p>
      </header>

      <AdminFilterBar>
        <label htmlFor="admin-course-search">
          <span>Search</span>
          <input
            id="admin-course-search"
            value={filters.search}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({ ...current, search: event.target.value }));
            }}
          />
        </label>
        <label htmlFor="admin-course-status">
          <span>Status</span>
          <select
            id="admin-course-status"
            value={filters.status}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({
                ...current,
                status: event.target.value as CourseFilters["status"]
              }));
            }}
          >
            {courseStatuses.map((status) => (
              <option key={status.value} value={status.value === "all" ? "" : status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="admin-course-category">
          <span>Category</span>
          <select
            id="admin-course-category"
            value={filters.category}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({
                ...current,
                category: event.target.value as CourseFilters["category"]
              }));
            }}
          >
            <option value="">All categories</option>
            {courseCategories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="admin-course-level">
          <span>Level</span>
          <select
            id="admin-course-level"
            value={filters.level}
            onChange={(event) => {
              setPage(1);
              setFilters((current) => ({
                ...current,
                level: event.target.value as CourseFilters["level"]
              }));
            }}
          >
            <option value="">All levels</option>
            {courseLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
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
        <span>courses</span>
      </div>
      <AdminCourseTable courses={result?.courses ?? []} />
      {result ? <AdminPagination pagination={result.pagination} onPageChange={setPage} /> : null}
    </section>
  );
}

