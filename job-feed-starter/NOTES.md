# Changes and Improvements
- **`normalize_city()`**: Fixed case-sensitive city matching using `strip()` and `casefold()` before alias lookup.
- **`min_years()`**: Fixed incorrect experience extraction by selecting the minimum numeric value instead of the last value in the experience range.
- **`dedupe()`**: Fixed case-sensitive duplicate detection by normalizing company, title and city aliases while preserving original job data.
- **`get_jobs()`**: Added to retrieve all unique jobs with normalized cities, sorted newest first, for the home page.
- **`paginate_jobs()`**: Added cursor-based pagination with Base64 encoding and cursor validation to support infinite scrolling on both pages.
- **`search()`**: Added case-insensitive city and title filtering, with fresher-only results enabled by default.
- **Removed:** Case-sensitive comparisons, incorrect experience extraction and duplicate listings. All existing tests pass without modifying the test cases.
- **Backend:** `cd Backend` → `uv venv` → `uv pip install -r requirements.txt` → `uv run uvicorn main:app --reload --port 8000`
- **Frontend:** `cd frontend` → `npm install` → `npm run dev` (http://localhost:5173).