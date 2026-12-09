"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import base64
import json
import re
import binascii



CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
    "pune": "Pune",
}

## use of .stripe().casefold() make it case insensetive
def load(path="data/jobs.json"):
    with open(path) as f:
        return json.load(f)


def normalize_city(city):
    c = city.strip().casefold()
    return CITY_ALIASES.get(c, c.title())


## pyhton compare string lexicographically && map() does the conversation
def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(map(int,nums)) if nums else None


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1


def dedupe(jobs):
    """Remove duplicate jobs while preserving original data."""
    seen, out = set(), []

    for j in jobs:
        # Normalize fields and city aliases for comparison.
        k = (
            j["company"].strip().casefold(),
            j["title"].strip().casefold(),
            normalize_city(j["city"]).casefold(),
        )

        if k not in seen:
            seen.add(k)
            out.append(j)

    return out

def fresher_feed(jobs):
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(jobs) if is_fresher(j)]


## new fun get_jobs: for home page.
## paginate_job: for home page to have infinte scroll
## search : search job according to the req (freher_only as default)


## get_job
def get_jobs(jobs):
    """Return all unique jobs with normalized cities, newest first."""
    results = [
        dict(job, city=normalize_city(job["city"]))
        for job in dedupe(jobs)
    ]
    return sorted(
        results,
        key=lambda job: (job.get("posted_on", ""), job.get("id", "")),
        reverse=True,
    )

## Pagenation
def paginate_jobs(jobs, limit=20, cursor=None):
    """Return paginated jobs with a next_cursor."""

    if limit < 1:
        raise ValueError("limit must be at least 1")

    # Sort jobs newest first, using ID as a tie-breaker.
    ordered = sorted(
        jobs,
        key=lambda job: (job.get("posted_on", ""), job.get("id", "")),
        reverse=True,
    )

    # Decode and validate the incoming cursor.
    if cursor is not None:
        try:
            padded_cursor = cursor + "=" * (-len(cursor) % 4)

            decoded = json.loads(
                base64.b64decode(
                    padded_cursor,
                    altchars=b"-_",
                    validate=True,
                )
            )

            if not isinstance(decoded, dict):
                raise ValueError("Invalid cursor format")

            if not isinstance(decoded.get("posted_on"), str):
                raise ValueError("Invalid cursor date")

            if not isinstance(decoded.get("id"), str):
                raise ValueError("Invalid cursor ID")

            cursor_key = (decoded["posted_on"], decoded["id"])

        except (ValueError, TypeError, binascii.Error) as exc:
            raise ValueError("Invalid pagination cursor") from exc

        # Keep only jobs after the cursor position.
        ordered = [
            job for job in ordered
            if (job.get("posted_on", ""), job.get("id", "")) < cursor_key
        ]

    # Retrieve the requested number of jobs.
    page = ordered[:limit]
    next_cursor = None

    # Generate a cursor only when more jobs remain.
    if len(ordered) > limit and page:
        last_job = page[-1]

        cursor_data = {
            "posted_on": last_job.get("posted_on", ""),
            "id": last_job.get("id", ""),
        }

        next_cursor = base64.urlsafe_b64encode(
            json.dumps(
                cursor_data,
                separators=(",", ":")
            ).encode("utf-8")
        ).decode("ascii").rstrip("=")

    return {
        "items": page,
        "next_cursor": next_cursor,
    }


## search
def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter jobs by city and title, optionally keeping fresher roles only."""
    if fresher_only:
        results = fresher_feed(jobs)
    else:
        results = [
            dict(job, city=normalize_city(job["city"]))
            for job in dedupe(jobs)
        ]

    if city:
        requested_city = normalize_city(city).casefold()
        results = [
            job for job in results
            if normalize_city(job["city"]).casefold() == requested_city
        ]

    if role_contains:
        role_query = role_contains.strip().casefold()
        results = [
            job for job in results
            if role_query in job["title"].casefold()
        ]

    return results
