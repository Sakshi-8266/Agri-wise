import os
import sys
from pathlib import Path

# Ensure app directories are in sys.path
backend_dir = Path(__file__).resolve().parent.parent
root_dir = backend_dir.parent
for p in (str(backend_dir), str(root_dir)):
    if p not in sys.path:
        sys.path.insert(0, p)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from .config import settings
from .database import engine, Base, SessionLocal
from .seed import seed_database, ensure_logistics_columns, seed_delivery_data

# Routers
from .routers.auth_router import router as auth_router
from .routers.farms_router import router as farms_router
from .routers.crops_router import router as crops_router
from .routers.recommendation_router import router as recommendation_router
from .routers.weather_router import router as weather_router
from .routers.disease_router import router as disease_router
from .routers.assistant_router import router as assistant_router
from .routers.market_router import router as market_router
from .routers.marketplace_router import router as marketplace_router
from .routers.orders_router import router as orders_router
from .routers.notifications_router import router as notifications_router
from .routers.fpo_router import router as fpo_router
from .routers.admin_router import router as admin_router
from .routers.decision_support_router import router as decision_support_router
from .routers.delivery_router import router as delivery_router

# Initialize Database Schema safely
try:
    Base.metadata.create_all(bind=engine)
    ensure_logistics_columns(engine)
    with SessionLocal() as db:
        seed_database(db)
        seed_delivery_data(db)
except Exception as db_init_err:
    print(f"Notice: Database initialization notice: {db_init_err}")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Agri-Wise (Agrovia): AI-Powered Smart Agriculture, Farm Management, and Market Intelligence Platform API",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
origins = list(settings.ALLOWED_ORIGINS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if "*" not in origins else ["*"],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?|https://.*\.(vercel\.app|onrender\.com|netlify\.app|pages\.dev)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Always return JSON on unhandled exceptions so frontend/proxy never misclassifies them as unreachable."""
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )

# Register All Routers under API_V1_STR
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(farms_router, prefix=settings.API_V1_STR)
app.include_router(crops_router, prefix=settings.API_V1_STR)
app.include_router(recommendation_router, prefix=settings.API_V1_STR)
app.include_router(weather_router, prefix=settings.API_V1_STR)
app.include_router(disease_router, prefix=settings.API_V1_STR)
app.include_router(assistant_router, prefix=settings.API_V1_STR)
app.include_router(market_router, prefix=settings.API_V1_STR)
app.include_router(marketplace_router, prefix=settings.API_V1_STR)
app.include_router(orders_router, prefix=settings.API_V1_STR)
app.include_router(notifications_router, prefix=settings.API_V1_STR)
app.include_router(fpo_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)
app.include_router(decision_support_router, prefix=settings.API_V1_STR)
app.include_router(delivery_router, prefix=settings.API_V1_STR)

_frontend_dist = root_dir / "frontend" / "dist"
_frontend_index = _frontend_dist / "index.html"


@app.get("/")
def root():
    if _frontend_index.exists():
        return FileResponse(str(_frontend_index))
    return {
        "platform": "Agri-Wise (Agrovia)",
        "tagline": "AI-Powered Smart Agriculture, Farm Management, and Market Intelligence Platform",
        "status": "OPERATIONAL",
        "docs": "/docs",
        "api_v1": settings.API_V1_STR
    }

@app.get("/health")
def health_check():
    db_type = "postgresql" if "postgres" in settings.DATABASE_URL else "sqlite"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db_status = f"{db_type}_connected"
        status = "healthy"
    except Exception as exc:
        db_status = f"{db_type}_error: {exc}"
        status = "degraded"
    return {
        "status": status,
        "version": settings.VERSION,
        "database": db_status
    }


@app.api_route("/api/{rest_of_path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"])
def api_not_found(rest_of_path: str):
    return JSONResponse(status_code=404, content={"detail": f"API route not found: /api/{rest_of_path}"})


# Optionally serve built React frontend when deployed as a single full-stack Render service
if _frontend_index.exists():
    _assets_dir = _frontend_dist / "assets"
    if _assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(_assets_dir)), name="frontend-assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa_frontend(full_path: str):
        candidate = _frontend_dist / full_path
        if full_path and candidate.exists() and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(_frontend_index))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
