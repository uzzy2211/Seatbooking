
# CineSync - Database Documentation

## 1. Project Overview

CineSync is a cinema seat reservation system
designed to manage movie shows, seats, users
and bookings while preventing double booking.

## 2. Database Information

Database Name: cinesync_db
Database Engine: MySQL 8.0+
Storage Engine: InnoDB

## 3. Database Tables

1. Users
   Stores customer information.

2. Screens
   Stores cinema screen information.

3. Shows
   Stores movie show details.

4. Seats
   Stores physical cinema seat information.

5. Bookings
   Stores customer booking records and statuses.

6. Show_Seats
   Maintains seat availability for individual shows.

7. Audit_Log
   Records important database changes.

## 4. Concurrency Management

CineSync uses pessimistic locking through
SELECT ... FOR UPDATE.

This helps prevent two users from booking
the same seat simultaneously.

## 5. Stored Procedures

LockSeats:
Locks selected seats and creates a pending booking.

ConfirmBooking:
Confirms a valid pending booking.

ReleaseExpiredHolds:
Releases expired seat reservations.

## 6. Triggers

Audit triggers record important booking
and seat status changes.

## 7. Booking Statuses

PENDING - Seats temporarily held.
CONFIRMED - Booking successfully confirmed.
CANCELLED - Booking cancelled.
EXPIRED - Temporary hold expired.

## 8. Seat Statuses

AVAILABLE - Seat is free.
LOCKED - Seat is temporarily held.
BOOKED - Seat has been confirmed.

## 9. Verification

Database verification includes:
- Seat locking
- Duplicate booking prevention
- Booking confirmation
- Expired hold release
- Audit log verification

## 10. Conclusion

The database provides a structured foundation
for CineSync's cinema reservation system,
with transaction management and concurrency
control to help prevent double booking.
