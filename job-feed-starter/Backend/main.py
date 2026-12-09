from fastapi import FastAPI

from routes.api import router as searchrouter

app = FastAPI(title="Job Feed API")
app.include_router(searchrouter)


@app.get("/health")
def health_check():
    return {"status": "ok"}
