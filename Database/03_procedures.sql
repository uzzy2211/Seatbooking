
USE cinesync_db;

DROP PROCEDURE IF EXISTS LockSeats;
DROP PROCEDURE IF EXISTS ConfirmBooking;
DROP PROCEDURE IF EXISTS ReleaseExpiredHolds;

DELIMITER $$

-- =====================================================
-- PROCEDURE 1: LockSeats
--
-- Parameters:
-- p_user_id  = User requesting the seats
-- p_show_id  = Selected show
-- p_seat_ids = JSON array of physical seat IDs
--
-- Example: [1,2,3]
--
-- Returns: booking_id and total_amount
-- =====================================================

CREATE PROCEDURE LockSeats(
    IN p_user_id BIGINT,
    IN p_show_id BIGINT,
    IN p_seat_ids JSON
)
BEGIN
    DECLARE v_requested INT DEFAULT 0;
    DECLARE v_found INT DEFAULT 0;
    DECLARE v_price DECIMAL(10,2);
    DECLARE v_total DECIMAL(10,2);
    DECLARE v_booking_id BIGINT;
    DECLARE v_status VARCHAR(20);
    DECLARE v_seat_id BIGINT;
    DECLARE v_done BOOLEAN DEFAULT FALSE;

    DECLARE cur_seats CURSOR FOR
        SELECT seat_id
        FROM JSON_TABLE(
            p_seat_ids,
            '$[*]' COLUMNS (
                seat_id BIGINT PATH '$'
            )
        ) AS jt
        ORDER BY seat_id;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Validate input.
    IF p_seat_ids IS NULL
       OR JSON_VALID(p_seat_ids) = 0
       OR JSON_TYPE(p_seat_ids) <> 'ARRAY'
       OR JSON_LENGTH(p_seat_ids) = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid or empty seat ID array';
    END IF;

    SET v_requested = JSON_LENGTH(p_seat_ids);

    -- Reject duplicate seat IDs.
    IF (
        SELECT COUNT(DISTINCT seat_id)
        FROM JSON_TABLE(
            p_seat_ids,
            '$[*]' COLUMNS (
                seat_id BIGINT PATH '$'
            )
        ) AS jt
    ) <> v_requested THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Duplicate seat IDs are not allowed';
    END IF;

    -- Validate user and show.
    IF NOT EXISTS (
        SELECT 1 FROM Users WHERE user_id = p_user_id
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'User does not exist';
    END IF;

    SELECT ticket_price
    INTO v_price
    FROM Shows
    WHERE show_id = p_show_id;

    -- Validate all requested seats belong to this show.
    SELECT COUNT(*)
    INTO v_found
    FROM Show_Seats ss
    JOIN JSON_TABLE(
        p_seat_ids,
        '$[*]' COLUMNS (
            seat_id BIGINT PATH '$'
        )
    ) AS jt
      ON jt.seat_id = ss.seat_id
    WHERE ss.show_id = p_show_id;

    IF v_found <> v_requested THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'One or more seats do not belong to this show';
    END IF;

    -- Automatically expire old pending bookings.
    UPDATE Show_Seats ss
    JOIN Bookings b
      ON b.booking_id = ss.booking_id
    SET
        ss.status = 'AVAILABLE',
        ss.booking_id = NULL
    WHERE ss.status = 'LOCKED'
      AND b.booking_status = 'PENDING'
      AND b.created_at <= NOW() - INTERVAL 10 MINUTE;

    UPDATE Bookings
    SET booking_status = 'EXPIRED'
    WHERE booking_status = 'PENDING'
      AND created_at <= NOW() - INTERVAL 10 MINUTE;

    -- Lock requested seats in ascending seat ID order.
    -- This helps reduce deadlock risk.
    OPEN cur_seats;

    seat_loop: LOOP

        FETCH cur_seats INTO v_seat_id;

        IF v_done THEN
            LEAVE seat_loop;
        END IF;

        SELECT status
        INTO v_status
        FROM Show_Seats
        WHERE show_id = p_show_id
          AND seat_id = v_seat_id
        FOR UPDATE;

        IF v_status <> 'AVAILABLE' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Seat is already locked or booked';
        END IF;

    END LOOP;

    CLOSE cur_seats;

    -- Calculate booking amount.
    SET v_total = v_price * v_requested;

    -- Create pending booking.
    INSERT INTO Bookings (
        user_id,
        show_id,
        total_amount,
        booking_status
    )
    VALUES (
        p_user_id,
        p_show_id,
        v_total,
        'PENDING'
    );

    SET v_booking_id = LAST_INSERT_ID();

    -- Assign all requested seats to this booking.
    UPDATE Show_Seats ss
    JOIN JSON_TABLE(
        p_seat_ids,
        '$[*]' COLUMNS (
            seat_id BIGINT PATH '$'
        )
    ) AS jt
      ON jt.seat_id = ss.seat_id
    SET
        ss.status = 'LOCKED',
        ss.booking_id = v_booking_id
    WHERE ss.show_id = p_show_id
      AND ss.status = 'AVAILABLE';

    IF ROW_COUNT() <> v_requested THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Seat locking failed';
    END IF;

    COMMIT;

    SELECT
        v_booking_id AS booking_id,
        p_show_id AS show_id,
        v_total AS total_amount,
        'PENDING' AS booking_status,
        NOW() + INTERVAL 10 MINUTE AS expires_at;

END$$

-- =====================================================
-- PROCEDURE 2: ConfirmBooking
--
-- Parameters:
-- p_booking_id = Booking to confirm
-- p_user_id    = Owner of the booking
-- =====================================================

CREATE PROCEDURE ConfirmBooking(
    IN p_booking_id BIGINT,
    IN p_user_id BIGINT
)
BEGIN
    DECLARE v_owner BIGINT;
    DECLARE v_status VARCHAR(20);
    DECLARE v_created_at TIMESTAMP;
    DECLARE v_updated INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Lock the booking record.
    SELECT
        user_id,
        booking_status,
        created_at
    INTO
        v_owner,
        v_status,
        v_created_at
    FROM Bookings
    WHERE booking_id = p_booking_id
    FOR UPDATE;

    -- Validate ownership.
    IF v_owner <> p_user_id THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Booking does not belong to this user';
    END IF;

    -- Validate booking status.
    IF v_status <> 'PENDING' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Booking is not pending';
    END IF;

    -- Validate ten-minute expiry.
    IF v_created_at <= NOW() - INTERVAL 10 MINUTE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Booking hold has expired';
    END IF;

    -- Confirm associated locked seats.
    UPDATE Show_Seats
    SET status = 'BOOKED'
    WHERE booking_id = p_booking_id
      AND status = 'LOCKED';

    SET v_updated = ROW_COUNT();

    IF v_updated = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'No locked seats found for booking';
    END IF;

    -- Confirm booking.
    UPDATE Bookings
    SET booking_status = 'CONFIRMED'
    WHERE booking_id = p_booking_id;

    COMMIT;

    SELECT
        booking_id,
        user_id,
        show_id,
        total_amount,
        booking_status
    FROM Bookings
    WHERE booking_id = p_booking_id;

END$$

-- =====================================================
-- PROCEDURE 3: ReleaseExpiredHolds
--
-- Releases pending holds older than 10 minutes.
-- Can be called manually or by MySQL Event Scheduler.
-- =====================================================

CREATE PROCEDURE ReleaseExpiredHolds()
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Release expired locked seats.
    UPDATE Show_Seats ss
    JOIN Bookings b
      ON b.booking_id = ss.booking_id
    SET
        ss.status = 'AVAILABLE',
        ss.booking_id = NULL
    WHERE ss.status = 'LOCKED'
      AND b.booking_status = 'PENDING'
      AND b.created_at <= NOW() - INTERVAL 10 MINUTE;

    -- Mark expired bookings.
    UPDATE Bookings
    SET booking_status = 'EXPIRED'
    WHERE booking_status = 'PENDING'
      AND created_at <= NOW() - INTERVAL 10 MINUTE;

    COMMIT;

    SELECT 'Expired holds released successfully'
        AS Result;

END$$

DELIMITER ;
