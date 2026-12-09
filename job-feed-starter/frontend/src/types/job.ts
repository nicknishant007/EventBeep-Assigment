/** One job as returned by the FastAPI backend. Fields are shown as-is, never invented. */
export interface Job {
  id: string;
  title: string;
  company: string;
  city: string;
  experience: string;
  posted_on: string;
  url: string;
}

/** Shape shared by GET /jobs and GET /jobs/search. next_cursor is opaque. */
export interface JobPage {
  items: Job[];
  next_cursor: string | null;
}

export interface SearchParams {
  q: string;
  city: string;
  fresherOnly: boolean;
}
