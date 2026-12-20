
from fastapi import FastAPI

app = FastAPI(
    title="Juan Salazar API",
    description="Backend del personaje virtual Juan Salazar",
    version="1.0.0",
)


@app.get("/")
async def inicio():
    return {
        "mensaje": "Backend de Juan Salazar funcionando",
        "estado": "activo",
        "version": "1.0.0",
    }


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "servicio": "Juan Salazar API",
    }
