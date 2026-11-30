from fastapi import APIRouter, HTTPException, Path
from mysql.connector import Error
from app.database import get_db_connection
from app.schemas.booking import (
    ConfirmBookingRequest,
    LockSeatsRequest,
    ShowResponse,
    ShowSeatResponse,
)
from app.services.booking_service import (
    confirm_booking,
    list_show_seats,
    list_shows,
    lock_seats,
    release_expired_holds,
)

router = APIRouter()


@router.get("/")
def root():
    return {"message": "CineSync API is running"}


@router.get("/health")
def health_check():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        return {"status": "ok", "database": "reachable"}
    except Error as exc:
        raise HTTPException(status_code=503, detail=f"Database health check failed: {exc}") from exc
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@router.get("/shows", response_model=list[ShowResponse])
def get_shows():
    try:
        return list_shows()
    except Error as exc:
        raise HTTPException(status_code=500, detail=f"Database error: {exc}") from exc


@router.get("/shows/{show_id}/seats", response_model=list[ShowSeatResponse])
def get_show_seats(show_id: int = Path(..., gt=0)):
    try:
        seats = list_show_seats(show_id)
        if not seats:
            raise HTTPException(status_code=404, detail=f"No seats found for show_id={show_id}")
        return seats
    except HTTPException:
        raise
    except Error as exc:
        raise HTTPException(status_code=500, detail=f"Database error: {exc}") from exc


@router.post("/lock-seat")
def post_lock_seat(payload: LockSeatsRequest):
    try:
        return lock_seats(
            user_id=payload.user_id,
            show_id=payload.show_id,
            seat_ids=payload.seat_ids,
        )
    except Error as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/confirm-booking")
def post_confirm_booking(payload: ConfirmBookingRequest):
    try:
        return confirm_booking(
            booking_id=payload.booking_id,
            user_id=payload.user_id,
        )
    except Error as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/admin/release-expired-holds")
def post_release_expired_holds():
    try:
        return release_expired_holds()
    except Error as exc:
        raise HTTPException(status_code=500, detail=f"Database error: {exc}") from exc
