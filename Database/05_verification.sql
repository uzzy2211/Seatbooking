
USE cinesync_db;

-- ==========================================
-- CINeSYNC PROJECT - DATABASE VERIFICATION
-- ==========================================

-- 1. Display all tables
SHOW TABLES;

-- 2. Verify all booking records
SELECT
    booking_id,
    user_id,
    show_id,
    total_amount,
    booking_status,
    created_at
FROM Bookings
ORDER BY booking_id;

-- 3. Verify seat status for each show
SELECT
    show_id,
    status,
    COUNT(*) AS total_seats
FROM Show_Seats
GROUP BY show_id, status
ORDER BY show_id, status;

-- 4. Verify seat details for Show 1
SELECT
    sh.show_id,
    sh.movie_title,
    se.seat_row,
    se.seat_number,
    se.seat_type,
    ss.status
FROM Show_Seats ss
JOIN Shows sh
    ON ss.show_id = sh.show_id
JOIN Seats se
    ON ss.seat_id = se.seat_id
WHERE sh.show_id = 1
ORDER BY se.seat_row, se.seat_number;

-- 5. Verify confirmed bookings
SELECT
    booking_id,
    user_id,
    show_id,
    booking_status
FROM Bookings
WHERE booking_status = 'CONFIRMED';

-- 6. Verify pending bookings
SELECT
    booking_id,
    user_id,
    show_id,
    booking_status
FROM Bookings
WHERE booking_status = 'PENDING';

-- 7. Verify expired bookings
SELECT
    booking_id,
    user_id,
    show_id,
    booking_status
FROM Bookings
WHERE booking_status = 'EXPIRED';

-- 8. Verify expired bookings have released their seats
SELECT
    b.booking_id,
    b.booking_status,
    ss.seat_id,
    ss.status AS seat_status,
    ss.booking_id AS seat_booking_id
FROM Bookings b
LEFT JOIN Show_Seats ss
    ON ss.booking_id = b.booking_id
WHERE b.booking_status = 'EXPIRED';

-- 9. Verify audit log records
SELECT *
FROM Audit_Log
ORDER BY audit_id DESC;

-- 10. Verify seat availability for Show 2
SELECT
    seat_id,
    status,
    booking_id
FROM Show_Seats
WHERE show_id = 2
ORDER BY seat_id;