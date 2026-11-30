
-- =====================================================
-- CineSync: Database Schema
-- Member 1: Database Architect
-- MySQL 8.0+
-- =====================================================

CREATE DATABASE IF NOT EXISTS cinesync_db;

USE cinesync_db;

-- 1. USERS
CREATE TABLE IF NOT EXISTS Users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. SCREENS
CREATE TABLE IF NOT EXISTS Screens (
    screen_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    screen_name VARCHAR(100) NOT NULL UNIQUE,
    total_rows INT NOT NULL,
    total_columns INT NOT NULL,

    CONSTRAINT chk_screen_rows CHECK (total_rows > 0),
    CONSTRAINT chk_screen_columns CHECK (total_columns > 0)
) ENGINE=InnoDB;

-- 3. SHOWS
CREATE TABLE IF NOT EXISTS Shows (
    show_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_title VARCHAR(200) NOT NULL,
    screen_id BIGINT NOT NULL,
    start_time DATETIME NOT NULL,
    ticket_price DECIMAL(10,2) NOT NULL,

    CONSTRAINT fk_shows_screen
        FOREIGN KEY (screen_id)
        REFERENCES Screens(screen_id),

    CONSTRAINT chk_ticket_price CHECK (ticket_price > 0),

    INDEX idx_shows_screen_time (screen_id, start_time)
) ENGINE=InnoDB;

-- 4. SEATS
CREATE TABLE IF NOT EXISTS Seats (
    seat_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    screen_id BIGINT NOT NULL,
    seat_row VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    seat_type ENUM('REGULAR','PREMIUM','RECLINER')
        NOT NULL DEFAULT 'REGULAR',

    CONSTRAINT fk_seats_screen
        FOREIGN KEY (screen_id)
        REFERENCES Screens(screen_id),

    CONSTRAINT uq_screen_seat
        UNIQUE (screen_id, seat_row, seat_number),

    CONSTRAINT chk_seat_number CHECK (seat_number > 0),

    INDEX idx_seats_screen (screen_id)
) ENGINE=InnoDB;

-- 5. BOOKINGS
CREATE TABLE IF NOT EXISTS Bookings (
    booking_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    show_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,

    booking_status ENUM(
        'PENDING',
        'CONFIRMED',
        'CANCELLED',
        'EXPIRED'
    ) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_bookings_user
        FOREIGN KEY (user_id)
        REFERENCES Users(user_id),

    CONSTRAINT fk_bookings_show
        FOREIGN KEY (show_id)
        REFERENCES Shows(show_id),

    CONSTRAINT chk_booking_amount CHECK (total_amount >= 0),

    INDEX idx_booking_user (user_id),
    INDEX idx_booking_status_created (booking_status, created_at),
    INDEX idx_booking_show_status (show_id, booking_status)
) ENGINE=InnoDB;

-- 6. SHOW_SEATS
CREATE TABLE IF NOT EXISTS Show_Seats (
    show_seat_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    show_id BIGINT NOT NULL,
    seat_id BIGINT NOT NULL,
    booking_id BIGINT NULL,

    status ENUM(
        'AVAILABLE',
        'LOCKED',
        'BOOKED'
    ) NOT NULL DEFAULT 'AVAILABLE',

    CONSTRAINT fk_showseats_show
        FOREIGN KEY (show_id)
        REFERENCES Shows(show_id),

    CONSTRAINT fk_showseats_seat
        FOREIGN KEY (seat_id)
        REFERENCES Seats(seat_id),

    CONSTRAINT fk_showseats_booking
        FOREIGN KEY (booking_id)
        REFERENCES Bookings(booking_id)
        ON DELETE SET NULL,

    CONSTRAINT uq_show_seat
        UNIQUE (show_id, seat_id),

    INDEX idx_show_seat_lookup (show_id, seat_id),
    INDEX idx_show_seat_status (show_id, status),
    INDEX idx_show_seat_booking (booking_id)
) ENGINE=InnoDB;

-- Database creation complete.
SELECT 'CineSync database schema created successfully!'
AS Result;
