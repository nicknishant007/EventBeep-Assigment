import { PAGE_SIZE } from "../lib/constants";
import type { JobPage, SearchParams } from "../types/job";

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path: string, params: URLSearchParams, signal?: AbortSignal): Promise<JobPage> {
  const url = `${API_BASE_URL}${path}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (signal?.aborted) throw err; // obsolete request cancelled by TanStack Query
    throw new ApiError("Could not reach the server. Check the backend URL and that it is running.", 0);
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { detail?: unknown } | null;
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new ApiError(detail ?? `The server returned an error (${response.status}).`, response.status);
  }

  const data = (await response.json()) as JobPage;
  if (!Array.isArray(data.items)) {
    throw new ApiError("The server returned an unexpected response.", response.status);
  }
  return data;
}

/** GET /jobs: all unique jobs, newest first. Used by the home page. */
export function fetchAllJobs(cursor: string | undefined, signal?: AbortSignal): Promise<JobPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) params.set("cursor", cursor);
  return request("/jobs", params, signal);
}

/** GET /jobs/search: filtered jobs. fresher_only is always sent explicitly. */
export function searchJobs(
  { q, city, fresherOnly }: SearchParams,
  cursor: string | undefined,
  signal?: AbortSignal,
): Promise<JobPage> {
  const params = new URLSearchParams({
    fresher_only: String(fresherOnly),
    limit: String(PAGE_SIZE),
  });
  if (q) params.set("q", q);
  if (city) params.set("city", city);
  if (cursor) params.set("cursor", cursor);
  return request("/jobs/search", params, signal);
}
