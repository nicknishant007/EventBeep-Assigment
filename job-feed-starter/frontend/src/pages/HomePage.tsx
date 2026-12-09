import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Search } from "lucide-react";
import SearchBar from "../components/SearchBar";
import { CitySelect } from "../components/JobFilters";
import JobFeed from "../components/JobFeed";
import { useInfiniteJobs } from "../hooks/useInfiniteJobs";
import { fetchAllJobs } from "../services/jobsApi";
import { buildSearchUrl } from "../lib/searchUrl";

export default function HomePage() {
  const navigate = useNavigate();
  const [titleInput, setTitleInput] = useState("");
  const [city, setCity] = useState("");

  const feed = useInfiniteJobs({
    queryKey: ["jobs", "home"],
    fetchPage: (cursor, signal) => fetchAllJobs(cursor, signal),
  });

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The home feed shows all experience levels, so the search keeps fresher_only off.
    navigate(buildSearchUrl({ q: titleInput.trim(), city, fresherOnly: false }));
  };

  const handleRetry = () => {
    if (feed.data) void feed.fetchNextPage();
    else void feed.refetch();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12">
      <section className="pb-8 pt-10 sm:pt-14">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find your next opportunity.
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Entry-level and early-career roles, sorted newest first. Search by title or city, or browse roles that are open to freshers.
        </p>

        <form
          onSubmit={handleSearch}
          role="search"
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 md:flex-row md:items-center"
        >
          <SearchBar id="home-search" value={titleInput} onChange={setTitleInput} large />
          <div className="flex gap-3">
            <CitySelect id="home-city" value={city} onChange={setCity} large />
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 md:flex-none"
            >
              <Search size={16} aria-hidden="true" />
              Search
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => navigate(buildSearchUrl({ q: "", city: "", fresherOnly: true }))}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-indigo-600 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto"
        >
          <Briefcase size={16} aria-hidden="true" />
          Browse Fresher Jobs
        </button>
      </section>

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-900">Latest Opportunities</h2>
        {!feed.isPending && (
          <p className="text-sm text-slate-500" aria-live="polite">
            {feed.jobs.length} jobs loaded
          </p>
        )}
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
        emptyTitle="No jobs available right now"
        emptyDescription="Check back later for new opportunities."
      />
    </div>
  );
}
