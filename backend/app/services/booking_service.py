import json
from typing import Any, Dict, List, Optional
from mysql.connector import Error
from app.database import get_db_connection


def _drain_remaining_results(cursor) -> None:
    """Consume any extra result sets produced by stored procedures."""
    while cursor.nextset():
        try:
            cursor.fetchall()
        except Error:
            pass


def list_shows() -> List[Dict[str, Any]]:
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT show_id, movie_title, screen_id, start_time, ticket_price
            FROM shows
            ORDER BY show_id
            """
        )
        return cursor.fetchall()
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


def list_show_seats(show_id: int) -> List[Dict[str, Any]]:
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT
                ss.seat_id,
                s.seat_row,
                s.seat_number,
                s.seat_type,
                ss.status,
                ss.booking_id
            FROM show_seats ss
            JOIN seats s ON s.seat_id = ss.seat_id
            WHERE ss.show_id = %s
            ORDER BY ss.seat_id
            """,
            (show_id,),
        )
        return cursor.fetchall()
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


def lock_seats(user_id: int, show_id: int, seat_ids: List[int]) -> Dict[str, Any]:
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        seat_ids_json = json.dumps(seat_ids)
        cursor.callproc("LockSeats", (user_id, show_id, seat_ids_json))

        result: Optional[Dict[str, Any]] = None
        for proc_result in cursor.stored_results():
            rows = proc_result.fetchall()
            if rows:
                result = rows[0]

        _drain_remaining_results(cursor)
        return result or {"status": "LOCKED", "user_id": user_id, "show_id": show_id, "seat_ids": seat_ids}
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


def confirm_booking(booking_id: int, user_id: int) -> Dict[str, Any]:
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.callproc("ConfirmBooking", (booking_id, user_id))

        result: Optional[Dict[str, Any]] = None
        for proc_result in cursor.stored_results():
            rows = proc_result.fetchall()
            if rows:
                result = rows[0]

        _drain_remaining_results(cursor)
        return result or {"booking_id": booking_id, "user_id": user_id, "status": "CONFIRMED"}
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


def release_expired_holds() -> Dict[str, Any]:
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.callproc("ReleaseExpiredHolds")

        rows_out: List[Dict[str, Any]] = []
        for proc_result in cursor.stored_results():
            rows_out.extend(proc_result.fetchall())

        _drain_remaining_results(cursor)
        return {"released": rows_out}
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()
