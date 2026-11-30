from fastapi import FastAPI
from app.routes.booking_routes import router as booking_router

app = FastAPI(
    title="CineSync Seatbooking API",
    version="0.1.0",
)

app.include_router(booking_router)
