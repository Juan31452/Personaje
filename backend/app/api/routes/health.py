
from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def inicio():
    return {
        "mensaje": "Backend de Juan Salazar funcionando",
        "estado": "activo",
        "version": "1.0.0",
    }


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "servicio": "Juan Salazar API",
    }
