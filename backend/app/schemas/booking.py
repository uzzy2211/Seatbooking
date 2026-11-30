from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ShowResponse(BaseModel):
    show_id: int
    movie_title: str
    screen_id: int
    start_time: datetime
    ticket_price: float


class ShowSeatResponse(BaseModel):
    seat_id: int
    row_label: Optional[str] = None
    seat_number: Optional[int] = None
    seat_type: Optional[str] = None
    status: str
    booking_id: Optional[int] = None


class LockSeatsRequest(BaseModel):
    user_id: int = Field(..., gt=0)
    show_id: int = Field(..., gt=0)
    seat_ids: List[int] = Field(..., min_length=1)


class ConfirmBookingRequest(BaseModel):
    booking_id: int = Field(..., gt=0)
    user_id: int = Field(..., gt=0)
