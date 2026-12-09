import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.api import router as searchrouter

app = FastAPI(title="Job Feed API")

# Allowed frontend origins
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173"
    ).split(",")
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