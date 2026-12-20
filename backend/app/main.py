
from fastapi import FastAPI
from app.api.routes.health import router as health_router

app = FastAPI(
    title="Juan Salazar API",
    description="Backend del personaje virtual Juan Salazar",
    version="1.0.0",
)

app.include_router(health_router)
