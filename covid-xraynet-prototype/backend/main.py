"""
FastAPI application — main entry point.
Registers all routers, configures CORS, static files, and startup events.
"""
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import Base, engine

app = FastAPI(
    title="COVID-XRayNet Prototype",
    description="AI-powered COVID-19 chest X-ray screening system (local prototype)",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and register routers
from routers.auth_router import router as auth_router
from routers.patient_router import router as patient_router
from routers.scan_router import router as scan_router
from routers.appointment_router import router as appointment_router
from routers.doctor_router import router as doctor_router
from routers.admin_router import router as admin_router

app.include_router(auth_router, prefix="/api/v1")
app.include_router(patient_router, prefix="/api/v1")
app.include_router(scan_router, prefix="/api/v1")
app.include_router(appointment_router, prefix="/api/v1")
app.include_router(doctor_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")


@app.on_event("startup")
def startup():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    # Create upload directories
    for folder in ["uploads/xrays", "uploads/heatmaps", "uploads/records"]:
        Path(folder).mkdir(parents=True, exist_ok=True)
    print("COVID-XRayNet Prototype started!")
    print("API docs: http://localhost:8000/docs")


# Mount static file serving for uploads
Path("uploads").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/")
def root():
    return {
        "app": "COVID-XRayNet Prototype",
        "version": "1.0.0",
        "docs": "/docs",
        "api": "/api/v1",
    }
