from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import init_db, close_db

# Import routers
from app.api import (
    auth,
    tenants,
    onboarding,
    strategy,
    content,
    campaigns,
    leads,
    email_campaigns,
    email_sequences,
    analytics,
    billing,
    admin,
    notifications,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown."""
    # Startup
    await init_db()
    yield
    # Shutdown
    await close_db()


app = FastAPI(
    title="MarketMind AI",
    description="Automated Marketing Intelligence for Growth-Driven Businesses",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure specific origins in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "code": "INTERNAL_ERROR",
        },
    )


# Include routers
app.include_router(auth.router)
app.include_router(tenants.router)
app.include_router(onboarding.router)
app.include_router(strategy.router)
app.include_router(content.router)
app.include_router(campaigns.router)
app.include_router(leads.router)
app.include_router(email_campaigns.router)
app.include_router(email_sequences.router)
app.include_router(analytics.router)
app.include_router(billing.router)
app.include_router(admin.router)
app.include_router(notifications.router)


# Health check endpoint
@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "environment": settings.ENVIRONMENT,
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/", tags=["root"])
async def root():
    """Root endpoint."""
    return {
        "name": "MarketMind AI API",
        "version": "1.0.0",
        "docs": "/docs" if settings.DEBUG else "disabled",
    }
