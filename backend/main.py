import json
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import cors_list, settings, upload_dir
from models.memory import seed
from routers import lots, upload, users, ws

app = FastAPI(title=settings.APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

folder = upload_dir()
os.makedirs(folder, exist_ok=True)
seed()
app.mount("/uploads", StaticFiles(directory=str(folder)), name="uploads")

app.include_router(lots.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(ws.router)


@app.get("/")
def root():
    return {"app": settings.APP_NAME, "status": "ok"}
