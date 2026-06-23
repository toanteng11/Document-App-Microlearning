export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export function normalizePagination(input?: { page?: number; limit?: number }): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = Math.max(1, input?.page ?? 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, input?.limit ?? DEFAULT_PAGE_LIMIT));

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}
