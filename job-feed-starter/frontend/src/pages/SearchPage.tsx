import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import JobFilters from "../components/JobFilters";
import JobFeed from "../components/JobFeed";
import { useDebounce } from "../hooks/useDebounce";
import { useInfiniteJobs } from "../hooks/useInfiniteJobs";
import { searchJobs } from "../services/jobsApi";

/**
 * All filter state lives in the URL (?q=&city=&fresher_only=), which makes results
 * shareable and lets the browser back button restore earlier searches.
 */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const urlQuery = searchParams.get("q") ?? "";
  const city = searchParams.get("city") ?? "";
  const fresherOnly = searchParams.get("fresher_only") !== "false";

  const [titleInput, setTitleInput] = useState(urlQuery);
  const debouncedTitle = useDebounce(titleInput.trim(), 400);

  // Sync the input when the user navigates (back/forward), not while they are typing.
  useEffect(() => {
    setTitleInput(urlQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const updateParams = useCallback(
    (changes: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          if (!next.has("fresher_only")) next.set("fresher_only", "true");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Live search: once the debounced title changes, push it to the URL, which triggers a new query.
  useEffect(() => {
    if (debouncedTitle === urlQuery) return;
    updateParams({ q: debouncedTitle || null });
    window.scrollTo({ top: 0 });
    // urlQuery is intentionally left out so URL changes don't feed back into this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedTitle, updateParams]);

  const feed = useInfiniteJobs({
    queryKey: ["jobs", "search", { q: urlQuery, city, fresherOnly }],
    fetchPage: (cursor, signal) => searchJobs({ q: urlQuery, city, fresherOnly }, cursor, signal),
  });

  const hasActiveFilters = urlQuery !== "" || city !== "" || !fresherOnly;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams({ q: titleInput.trim() || null });
    window.scrollTo({ top: 0 });
  };

  const handleCityChange = (value: string) => {
    updateParams({ city: value || null, q: titleInput.trim() || null });
    window.scrollTo({ top: 0 });
  };

  const handleFresherChange = (value: boolean) => {
    updateParams({ fresher_only: String(value), q: titleInput.trim() || null });
    window.scrollTo({ top: 0 });
  };

  const handleClear = () => {
    setTitleInput("");
    setSearchParams({ fresher_only: "true" }, { replace: true });
    window.scrollTo({ top: 0 });
  };

  const handleRetry = () => {
    if (feed.data) void feed.fetchNextPage();
    else void feed.refetch();
  };

  const activeChips: string[] = [];
  if (urlQuery) activeChips.push(`Title: "${urlQuery}"`);
  if (city) activeChips.push(`City: ${city}`);
  activeChips.push(fresherOnly ? "Fresher roles only" : "All experience levels");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12">
      <section className="pb-6 pt-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-slate-500">
          <Link to="/" className="rounded hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600">
            ← Back to home
          </Link>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {fresherOnly && !urlQuery && !city ? "Fresher Jobs" : "Search Results"}
        </h1>

        <form
          onSubmit={handleSubmit}
          role="search"
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <SearchBar id="search-page-title" value={titleInput} onChange={setTitleInput} />
          <JobFilters
            city={city}
            fresherOnly={fresherOnly}
            hasActiveFilters={hasActiveFilters}
            onCityChange={handleCityChange}
            onFresherChange={handleFresherChange}
            onClear={handleClear}
          />
        </form>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
          {activeChips.map((chip) => (
            <li
              key={chip}
              className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800"
            >
              {chip}
            </li>
          ))}
        </ul>
      </section>

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-slate-500" aria-live="polite">
          {feed.isPending ? "Loading jobs…" : `${feed.jobs.length} jobs loaded`}
        </p>
      </div>

      <JobFeed
        jobs={feed.jobs}
        isPending={feed.isPending}
        isError={feed.isError}
        error={feed.error}
        hasNextPage={feed.hasNextPage}
        isFetchingNextPage={feed.isFetchingNextPage}
        sentinelRef={feed.sentinelRef}
        onRetry={handleRetry}
        emptyTitle="No matching jobs"
        emptyDescription="Try a different title or city, or switch off Fresher Only to see all experience levels."
      />
    </div>
  );
}
