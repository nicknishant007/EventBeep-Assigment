import { useMemo } from "react";
import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import type { Job, JobPage } from "../types/job";
import { useIntersectionObserver } from "./useIntersectionObserver";

interface UseInfiniteJobsOptions {
  queryKey: QueryKey;
  fetchPage: (cursor: string | undefined, signal: AbortSignal) => Promise<JobPage>;
}

/**
 * Cursor-based infinite feed. The cursor is passed back exactly as the backend sent it.
 * Pagination is blocked while a request is running or after a page error (retry is manual),
 * and the observer is disabled once next_cursor is null.
 */
export function useInfiniteJobs({ queryKey, fetchPage }: UseInfiniteJobsOptions) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchPage(pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  });

  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;
  const canLoadMore = Boolean(hasNextPage) && !isFetchingNextPage && !isFetchNextPageError;

  const sentinelRef = useIntersectionObserver<HTMLDivElement>(() => {
    void fetchNextPage();
  }, canLoadMore);

  const jobs: Job[] = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);

  return { ...query, jobs, sentinelRef };
}
