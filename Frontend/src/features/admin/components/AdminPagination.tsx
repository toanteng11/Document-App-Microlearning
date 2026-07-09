import type { PaginationInfo } from "../../catalog/course.types";
import { Button } from "../../../shared/components/Button";

type AdminPaginationProps = {
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
};

export function AdminPagination({ pagination, onPageChange }: AdminPaginationProps) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  return (
    <nav className="pagination-bar" aria-label="Pagination">
      <Button
        type="button"
        variant="secondary"
        disabled={!pagination.hasPrevPage}
        onClick={() => onPageChange(pagination.page - 1)}
      >
        Previous
      </Button>
      <span>
        Page {pagination.page} / {pagination.totalPages}
      </span>
      <Button
        type="button"
        variant="secondary"
        disabled={!pagination.hasNextPage}
        onClick={() => onPageChange(pagination.page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

