# Backend integration guide

This file explains what to change in the FastAPI backend so the JobFeed frontend can call it.

**Verified** means the code was in the files you supplied. **Suggested** means new code I am proposing. Nothing here is applied automatically. Your backend files are not in this ZIP.

---

## A. CORS (required)

**Verified:** The frontend and backend run on different origins (for example `localhost:5173` and `localhost:8000`, or `*.vercel.app` and `*.onrender.com`). Browsers block cross-origin responses unless the server sends CORS headers. So CORS is **required**.

**Suggested:** Edit `Backend/main.py`. Replace the file with this:

```python
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.api import router as searchrouter

app = FastAPI(title="Job Feed API")

# Explicit list of frontend origins. Comma-separated, no trailing slashes.
# Local default: the Vite dev server. In production set, for example:
#   ALLOWED_ORIGINS=https://jobfeed.vercel.app,http://localhost:5173
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET"],
    allow_headers=["*"],
)

app.include_router(searchrouter)


@app.get("/health")
def health_check():
    return {"status": "ok"}
```

Set `ALLOWED_ORIGINS` in your backend host's environment settings (Render, Railway, Fly.io). Use your real frontend URL. Do not use `"*"`.

---

## B. Router registration

**Verified:** `Backend/main.py` creates `app = FastAPI(...)` and calls `app.include_router(searchrouter)`, where `searchrouter` is the `router` from `routes/api.py`. Registration is already in place. The CORS block above keeps that line.

Nothing else is needed. `routes/__init__.py` is only a package marker.

---

## C. Backend startup

Run from the `Backend/` folder, where `main.py` lives:

```bash
uv run uvicorn main:app --reload --port 8000
```

Check it works:

- `http://localhost:8000/health` should return `{"status": "ok"}`.
- `http://localhost:8000/docs` shows the Swagger UI.

For production, drop `--reload` and use your host's start command, for example:

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## D. Assignment endpoint compatibility

**Verified:** ISSUE.md asks for `GET /jobs?city=Pune&q=analyst`. The current `routes/api.py` has:

- `GET /jobs` with only `limit` and `cursor`. It ignores `city` and `q`.
- `GET /jobs/search` with `city`, `q`, `fresher_only`, `limit`, `cursor`.

The frontend uses both endpoints as they are. The change below makes `/jobs` also accept the filters from ISSUE.md. The home page still gets every job when no filters are passed.

**Suggested:** In `Backend/routes/api.py`, replace the `list_jobs` function. The imports at the top of the file already include `search`, `load`, `get_all_jobs` and `paginate_jobs`.

Existing code:

```python
@router.get("/jobs", response_class=JSONResponse)
def list_jobs(
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = None,
):
    """Return all unique jobs for the home page, newest first."""
    jobs = get_all_jobs(load(JOBS_FILE))
    try:
        return paginate_jobs(jobs, limit=limit, cursor=cursor)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
```

Replacement:

```python
@router.get("/jobs", response_class=JSONResponse)
def list_jobs(
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = None,
    city: str | None = None,
    q: str | None = Query(default=None, description="Search job titles"),
    fresher_only: bool | None = None,
):
    """
    No filters: all unique jobs, newest first (home page).
    With city, q or fresher_only: same behaviour as /jobs/search.
    """
    if city is None and q is None and fresher_only is None:
        jobs = get_all_jobs(load(JOBS_FILE))
    else:
        jobs = search(
            load(JOBS_FILE),
            city=city,
            role_contains=q,
            # Filtered requests default to fresher-only, matching /jobs/search.
            fresher_only=True if fresher_only is None else fresher_only,
        )
    try:
        return paginate_jobs(jobs, limit=limit, cursor=cursor)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
```

Why this is backward compatible:

- `GET /jobs?limit=20` and `GET /jobs?limit=20&cursor=...` behave exactly as before.
- `GET /jobs/search` is unchanged.
- The response shape (`items`, `next_cursor`) does not change.

**Uncertainty:** ISSUE.md does not say whether `/jobs?city=Pune&q=analyst` should default to fresher-only. This version defaults to fresher-only to match `/jobs/search`. If your hidden tests expect all experience levels, change `True if fresher_only is None else fresher_only` to `False if fresher_only is None else fresher_only`. I can't tell which one they expect.

---

## E. Backend issues found

### Mandatory for the integration

None. The frontend works with the supplied backend, provided CORS (section A) is added.

### Recommended (correctness)

**1. City aliases can leave duplicates.** `dedupe` runs before `normalize_city`, so `"Bangalore"` and `"Bengaluru"` with the same company and title are treated as different jobs.

- File: `Backend/jobfeed/feed.py`, function `dedupe`.
- Existing code:
  ```python
  k = tuple(
      j[field].strip().casefold()
      for field in ("company", "title", "city")
  )
  ```
- Replacement:
  ```python
  k = (
      j["company"].strip().casefold(),
      j["title"].strip().casefold(),
      normalize_city(j["city"]).casefold(),
  )
  ```
- Reason: duplicates are detected after city normalization. The existing tests still pass: `"Pune"` and `"pune"` normalize to the same key.

**2. Invalid cursors.** Already handled. `paginate_jobs` turns bad Base64 or JSON into HTTP 400 with `"Invalid pagination cursor"`. The frontend shows that message. No change needed.

### Optional (production improvements, not needed for the assignment)

**3. The JSON file is read on every request.** Cache the loader in `feed.py`. Note that `search` and `get_jobs` return new dicts, so the cached list is not modified.

```python
from functools import lru_cache

@lru_cache(maxsize=1)
def load_cached(path: str = "data/jobs.json"):
    with open(path) as f:
        return json.load(f)
```

Then call `load_cached(str(JOBS_FILE))` in `routes/api.py`. Keep `load()` in place because the tests may use it.

**4. Sorting happens on every request.** For 325 jobs this is fine. Leave it unless the dataset grows a lot.

**5. Error responses.** Errors return FastAPI's standard JSON with a `detail` field. The frontend already reads that field.

---

## F. Connecting the frontend to the backend

Set `VITE_API_BASE_URL` in the frontend (`frontend/.env.local` for local development, or the Vercel environment variables for production). Use no trailing slash.

| Environment | Frontend `VITE_API_BASE_URL` | Backend `ALLOWED_ORIGINS` |
|---|---|---|
| Local | `http://localhost:8000` | `http://localhost:5173` (default) |
| Production | `https://my-backend-domain.com` (placeholder) | `https://your-app.vercel.app` |

After changing `VITE_API_BASE_URL`, rebuild or redeploy the frontend. Vite inserts it at build time.

---

## G. Suggested NOTES.md update (10 lines max)

```
- Broke: freshers were judged on the wrong experience number; city and duplicate cleaning were case-sensitive.
- Fixed: parse the minimum years from ranges like "0-2 yrs"; casefold and normalise city and dedupe keys before comparing.
- Added: search(jobs, city, role_contains, fresher_only) and GET /jobs/search; /jobs also accepts city, q and fresher_only.
- Added: CORS in main.py with explicit ALLOWED_ORIGINS, so the separately hosted frontend can call the API.
- Frontend: React + Vite + TanStack Query. Cursor-based infinite scroll on Home and Search, filters held in the URL.
- Kept: the backend stays the single source of truth for filtering, fresher rules, city normalisation and pagination.
- Threw away: client-side filtering over loaded jobs, since it would duplicate backend rules.
- Not done: database, auth, and live deployment (not verified in this environment).
```
