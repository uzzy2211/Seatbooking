
# CineSync - Database Documentation

## 1. Project Overview

CineSync is a cinema seat reservation system
designed to manage movie shows, seats, users
and bookings while preventing double booking.

## 2. Database Information

Database Name: cinesync_db
Database Engine: MySQL 8.0.16+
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

## 10. Setup and Reruns

For a fresh database, run the scripts in this order:
1. `Database/01_create_database.sql`
2. `Database/02_indexes_seed.sql`
3. `Database/03_procedures.sql`
4. `Database/04_triggers.sql`
5. `Database/05_verification.sql`

The schema, seed, procedure, and trigger scripts are designed to be rerunnable:
the schema and seed scripts avoid duplicate database objects and sample rows,
while the procedure and trigger scripts replace their existing definitions.
`CREATE TABLE IF NOT EXISTS` does not migrate an existing table to a changed
definition; apply schema changes separately when upgrading an existing database.

`Documentation/cinesync_database_backup.sql` is a point-in-time table-and-data
dump. The `Database/` scripts remain the source of truth for stored procedures
and triggers.

## 11. Conclusion

The database provides a structured foundation
for CineSync's cinema reservation system,
with transaction management and concurrency
control to help prevent double booking.
