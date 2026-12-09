# JobFeed frontend

Mobile-first job discovery app for the FastAPI job feed backend.

Stack: React, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, Lucide React.

## Pages

- `/` Home: all jobs from `GET /jobs`, newest first, with title search, city select, Search and Browse Fresher Jobs.
- `/search` Results: `GET /jobs/search` with filters stored in the URL (`?q=&city=&fresher_only=`). Fresher Only is on by default.

## Local development

Requires Node.js 18+ and the backend running on port 8000.

    npm install
    cp .env.example .env.local      # keeps VITE_API_BASE_URL=http://localhost:8000
    npm run dev                     # http://localhost:5173

## Build

    npm run build                   # type-check, then build into dist/
    npm run preview                 # optional: serve dist/ locally

## Configuration

`VITE_API_BASE_URL` is read at build time. Use no trailing slash.

- Development: `http://localhost:8000`
- Production: your deployed FastAPI URL, e.g. `https://my-backend-domain.com`

Changing it requires a rebuild or redeploy.

## Deploy to Vercel

1. Import the `frontend` folder as a project. Framework preset: Vite.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add the environment variable `VITE_API_BASE_URL` with your backend URL, then deploy.
4. On the backend, add your Vercel URL to `ALLOWED_ORIGINS` (see BACKEND_INTEGRATION.md).

`vercel.json` rewrites all paths to `index.html`, so direct visits to `/search` work.

## Project layout

    src/
      components/   UI pieces (cards, filters, feed, states, header/footer)
      pages/        HomePage and SearchPage
      hooks/        useInfiniteJobs, useIntersectionObserver, useDebounce
      services/     jobsApi.ts, the only place that calls the backend
      lib/          query client, constants, URL helpers
      types/        Job and page types
