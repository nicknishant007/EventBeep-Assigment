import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { Job } from "../types/job";
import JobCard from "./JobCard";
import JobSkeleton from "./JobSkeleton";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

interface JobFeedProps {
  jobs: Job[];
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  sentinelRef: RefObject<HTMLDivElement>;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
}

const scrollStorageKey = (locationKey: string) => `jobfeed:scroll:${locationKey}`;

export default function JobFeed({
  jobs,
  isPending,
  isError,
  error,
  hasNextPage,
  isFetchingNextPage,
  sentinelRef,
  onRetry,
  emptyTitle,
  emptyDescription,
}: JobFeedProps) {
  const location = useLocation();
  const restoredKeyRef = useRef<string | null>(null);
  const locationKey = location.key;

  // Restore the saved scroll position once jobs are on screen for this history entry.
  useLayoutEffect(() => {
    if (jobs.length === 0 || restoredKeyRef.current === locationKey) return;
    restoredKeyRef.current = locationKey;
    const saved = Number(sessionStorage.getItem(scrollStorageKey(locationKey)));
    if (saved > 0) window.scrollTo({ top: saved, behavior: "auto" });
  }, [jobs.length, locationKey]);

  // Save the scroll position when leaving this history entry.
  useEffect(() => {
    return () => {
      sessionStorage.setItem(scrollStorageKey(locationKey), String(window.scrollY));
    };
  }, [locationKey]);

  const errorMessage = error instanceof Error ? error.message : "Something went wrong. Please try again.";

  return (
    <section aria-label="Job listings">
      {isError && jobs.length === 0 && <ErrorState message={errorMessage} onRetry={onRetry} />}
      {isError && jobs.length > 0 && <ErrorState message={errorMessage} onRetry={onRetry} compact />}

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <JobSkeleton key={i} />
          ))}
        </div>
      )}

      {!isPending && !isError && jobs.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}

      {jobs.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      {/* Always rendered so the observer target exists before and after each page. */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      <div className="mt-8 flex min-h-6 justify-center text-sm text-slate-500" aria-live="polite">
        {isFetchingNextPage && (
          <span className="inline-flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            Loading more jobs…
          </span>
        )}
        {!isFetchingNextPage && !hasNextPage && !isError && jobs.length > 0 && <span>You've reached the end.</span>}
      </div>
    </section>
  );
}
