import { useCallback, useMemo } from "react";
import { useQuery } from "@apollo/client/react";
import { useSearchParams } from "react-router-dom";
import {
  CourseFilterBar,
  type CourseFilterValues
} from "../features/catalog/components/CourseFilterBar";
import { CourseGrid } from "../features/catalog/components/CourseGrid";
import type {
  CourseCategory,
  CourseLevel,
  CourseListResult,
  PriceType
} from "../features/catalog/course.types";
import { GET_PUBLISHED_COURSES_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

const pageLimit = 12;

function getFilterValues(searchParams: URLSearchParams): CourseFilterValues {
  return {
    search: searchParams.get("search") ?? "",
    category: (searchParams.get("category") as CourseCategory | null) ?? "",
    level: (searchParams.get("level") as CourseLevel | null) ?? "",
    priceType: ((searchParams.get("priceType") as PriceType | null) ?? "all") as PriceType
  };
}

function getPage(searchParams: URLSearchParams): number {
  const page = Number(searchParams.get("page") ?? "1");

  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPage(searchParams);
  const committedFilters = useMemo(() => getFilterValues(searchParams), [searchParams]);
  const variables = useMemo(
    () => ({
      filter: {
        search: committedFilters.search || null,
        category: committedFilters.category || null,
        level: committedFilters.level || null,
        priceType: committedFilters.priceType
      },
      pagination: {
        page,
        limit: pageLimit
      }
    }),
    [committedFilters, page]
  );
  const filterKey = useMemo(
    () =>
      [
        committedFilters.search,
        committedFilters.category,
        committedFilters.level,
        committedFilters.priceType
      ].join("|"),
    [committedFilters]
  );
  const { data, loading, error, refetch } = useQuery<
    { getPublishedCourses: CourseListResult },
    typeof variables
  >(GET_PUBLISHED_COURSES_QUERY, {
    variables
  });

  const commitFilters = useCallback(
    (nextFilters: CourseFilterValues, nextPage = 1) => {
      const params = new URLSearchParams();

      if (nextFilters.search.trim()) {
        params.set("search", nextFilters.search.trim());
      }

      if (nextFilters.category) {
        params.set("category", nextFilters.category);
      }

      if (nextFilters.level) {
        params.set("level", nextFilters.level);
      }

      if (nextFilters.priceType !== "all") {
        params.set("priceType", nextFilters.priceType);
      }

      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      setSearchParams(params);
    },
    [setSearchParams]
  );

  function clearFilters() {
    const nextFilters: CourseFilterValues = {
      search: "",
      category: "",
      level: "",
      priceType: "all"
    };

    commitFilters(nextFilters, 1);
  }

  const handleFilterChange = useCallback(
    (nextFilters: CourseFilterValues) => commitFilters(nextFilters, 1),
    [commitFilters]
  );

  const handleFilterSubmit = useCallback(
    (nextFilters: CourseFilterValues) => commitFilters(nextFilters, 1),
    [commitFilters]
  );

  if (loading && !data) {
    return <LoadingState title="Loading course catalog" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Could not load courses"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const result = data?.getPublishedCourses;
  const courses = result?.courses ?? [];
  const pagination = result?.pagination;

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Course catalog</p>
        <h1>Find short courses</h1>
        <p className="lede">
          Browse published microlearning courses. Enrollment and payment actions are prepared for
          Sprint 4.
        </p>
      </header>

      <CourseFilterBar
        key={filterKey}
        value={committedFilters}
        onChange={handleFilterChange}
        onSubmit={handleFilterSubmit}
        onClear={clearFilters}
      />

      {courses.length > 0 ? (
        <>
          <div className="result-summary">
            <strong>{pagination?.total ?? courses.length}</strong>
            <span>published courses</span>
          </div>
          <CourseGrid courses={courses} />
        </>
      ) : (
        <section className="surface-panel">
          <p className="eyebrow">Empty</p>
          <h2>No courses match the current filters</h2>
          <p className="lede">Clear filters or try a broader keyword.</p>
          <Button onClick={clearFilters}>Clear filters</Button>
        </section>
      )}

      {pagination && pagination.totalPages > 1 ? (
        <nav className="pagination-bar" aria-label="Course pagination">
          <Button
            type="button"
            variant="secondary"
            disabled={!pagination.hasPrevPage}
            onClick={() => commitFilters(committedFilters, page - 1)}
          >
            Previous
          </Button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            disabled={!pagination.hasNextPage}
            onClick={() => commitFilters(committedFilters, page + 1)}
          >
            Next
          </Button>
        </nav>
      ) : null}
    </section>
  );
}
