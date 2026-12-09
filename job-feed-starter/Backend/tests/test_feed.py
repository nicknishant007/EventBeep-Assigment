from jobfeed.feed import normalize_city, min_years, is_fresher, dedupe, search

def test_city_aliases_ignore_case():
    assert normalize_city("bangalore") == "Bengaluru"
    assert normalize_city("Bangalore") == "Bengaluru"
    assert normalize_city("PUNE") == "Pune"

def test_min_years_takes_the_lowest_number():
    assert min_years("0-2 yrs") == 0
    assert min_years("1-3 years") == 1
    assert min_years("5+ years") == 5

def test_dedupe_ignores_case_and_tracking_params():
    a = {"company": "Acme Labs", "title": "Data Analyst", "city": "Pune", "url": "https://x/1"}
    b = {"company": "Acme Labs", "title": "DATA ANALYST", "city": "pune", "url": "https://x/1?utm_source=feed"}
    assert len(dedupe([a, b])) == 1

def test_search_filters_by_city_and_role_and_defaults_to_freshers():
    jobs = [
        {
            "company": "Acme Labs",
            "title": "Data Analyst",
            "city": "PUNE",
            "experience": "0-2 yrs",
        },
        {
            "company": "Orbit Retail",
            "title": "Senior Data Analyst",
            "city": "Pune",
            "experience": "3-5 years",
        },
        {
            "company": "Quanta AI",
            "title": "Frontend Developer",
            "city": "Bangalore",
            "experience": "Fresher",
        },
    ]

    results = search(jobs, city="pUnE", role_contains="ANALYST")

    assert len(results) == 1
    assert results[0]["title"] == "Data Analyst"
    assert results[0]["city"] == "Pune"

def test_search_can_include_non_fresher_jobs():
    jobs = [
        {
            "company": "Acme Labs",
            "title": "Data Analyst",
            "city": "Pune",
            "experience": "0-2 yrs",
        },
        {
            "company": "Orbit Retail",
            "title": "Senior Data Analyst",
            "city": "Pune",
            "experience": "3-5 years",
        },
    ]

    results = search(jobs, city="Pune", role_contains="analyst", fresher_only=False)

    assert len(results) == 2
