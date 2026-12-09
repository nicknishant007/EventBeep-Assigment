from pathlib import Path

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import JSONResponse

from jobfeed.feed import get_jobs as get_all_jobs, load, paginate_jobs, search

router = APIRouter()
JOBS_FILE = Path(__file__).resolve().parent.parent / "data" / "jobs.json"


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


@router.get("/jobs/search", response_class=JSONResponse)
def search_jobs(
    city: str | None = None,
    q: str | None = Query(default=None, description="Search job titles"),
    fresher_only: bool = True,
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = None,
):
    """Search fresher jobs by city and title, newest first."""
    jobs = load(JOBS_FILE)
    results = search(
        jobs,
        city=city,
        role_contains=q,
        fresher_only=fresher_only,
    )
    try:
        return paginate_jobs(results, limit=limit, cursor=cursor)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
