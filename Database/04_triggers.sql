-- A. Create audit table
USE cinesync_db;

CREATE TABLE IF NOT EXISTS Audit_Log (
    audit_id BIGINT AUTO_INCREMENT PRIMARY KEY,

    entity_type ENUM('BOOKING','SHOW_SEAT') NOT NULL,

    entity_id VARCHAR(100) NOT NULL,

    action_type ENUM('UPDATE','DELETE') NOT NULL,

    old_status VARCHAR(30),
    new_status VARCHAR(30),

    booking_id BIGINT NULL,
    user_id BIGINT NULL,

    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_booking (booking_id),
    INDEX idx_audit_time (changed_at)
) ENGINE=InnoDB;


--B. AFTER UPDATE trigger – Bookings

DROP TRIGGER IF EXISTS trg_booking_update;

DELIMITER $$

CREATE TRIGGER trg_booking_update
AFTER UPDATE ON Bookings
FOR EACH ROW
BEGIN

    IF OLD.booking_status <> NEW.booking_status THEN

        INSERT INTO Audit_Log (
            entity_type,
            entity_id,
            action_type,
            old_status,
            new_status,
            booking_id,
            user_id
        )
        VALUES (
            'BOOKING',
            CAST(NEW.booking_id AS CHAR),
            'UPDATE',
            OLD.booking_status,
            NEW.booking_status,
            NEW.booking_id,
            NEW.user_id
        );

    END IF;

END$$

DELIMITER ;

--C. AFTER DELETE trigger – Bookings

DROP TRIGGER IF EXISTS trg_booking_delete;

DELIMITER $$

CREATE TRIGGER trg_booking_delete
AFTER DELETE ON Bookings
FOR EACH ROW
BEGIN

    INSERT INTO Audit_Log (
        entity_type,
        entity_id,
        action_type,
        old_status,
        new_status,
        booking_id,
        user_id
    )
    VALUES (
        'BOOKING',
        CAST(OLD.booking_id AS CHAR),
        'DELETE',
        OLD.booking_status,
        NULL,
        OLD.booking_id,
        OLD.user_id
    );

END$$

DELIMITER ;

--D. AFTER UPDATE trigger – Show_Seats

DROP TRIGGER IF EXISTS trg_show_seat_update;

DELIMITER $$

CREATE TRIGGER trg_show_seat_update
AFTER UPDATE ON Show_Seats
FOR EACH ROW
BEGIN

    IF OLD.status <> NEW.status THEN

        INSERT INTO Audit_Log (
            entity_type,
            entity_id,
            action_type,
            old_status,
            new_status,
            booking_id,
            user_id
        )
        VALUES (
            'SHOW_SEAT',
            CONCAT(NEW.show_id, ':', NEW.seat_id),
            'UPDATE',
            OLD.status,
            NEW.status,
            COALESCE(NEW.booking_id, OLD.booking_id),
            (
                SELECT b.user_id
                FROM Bookings b
                WHERE b.booking_id =
                    COALESCE(NEW.booking_id, OLD.booking_id)
                LIMIT 1
            )
        );

    END IF;

END$$

DELIMITER ;


