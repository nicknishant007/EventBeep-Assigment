import { CalendarDays, ExternalLink, GraduationCap, MapPin } from "lucide-react";
import type { Job } from "../types/job";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function formatPostedDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function JobCard({ job }: { job: Job }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-600 text-sm font-semibold text-white"
        >
          {getInitials(job.company)}
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">{job.title}</h3>
          <p className="truncate text-sm text-slate-600">{job.company}</p>
        </div>
      </div>

      <ul className="grid gap-2 text-sm text-slate-600">
        <li className="flex items-center gap-2">
          <MapPin size={15} aria-hidden="true" className="shrink-0" />
          <span>{job.city}</span>
        </li>
        <li className="flex items-center gap-2">
          <GraduationCap size={15} aria-hidden="true" className="shrink-0" />
          <span>{job.experience}</span>
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays size={15} aria-hidden="true" className="shrink-0" />
          <span>Posted {formatPostedDate(job.posted_on)}</span>
        </li>
      </ul>

      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Apply for ${job.title} at ${job.company} (opens in a new tab)`}
        className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Apply Now
        <ExternalLink size={16} aria-hidden="true" />
      </a>
    </article>
  );
}
