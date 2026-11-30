
USE cinesync_db;

-- =====================================================
-- SAMPLE USERS
-- Password hashes are placeholders for database testing.
-- Replace with actual application-generated hashes later.
-- =====================================================

INSERT INTO Users (user_id, name, email, password_hash)
VALUES
(1, 'Aarav Sharma', 'aarav@example.com', 'TEST_HASH_001'),
(2, 'Diya Patel', 'diya@example.com', 'TEST_HASH_002'),
(3, 'Rohan Kumar', 'rohan@example.com', 'TEST_HASH_003')
ON DUPLICATE KEY UPDATE
    name = VALUES(name);

-- =====================================================
-- SAMPLE SCREENS
-- =====================================================

INSERT INTO Screens
(screen_id, screen_name, total_rows, total_columns)
VALUES
(1, 'Screen 1', 5, 8),
(2, 'Screen 2', 4, 6)
ON DUPLICATE KEY UPDATE
    screen_name = VALUES(screen_name);

-- =====================================================
-- SAMPLE SHOWS
-- =====================================================

INSERT INTO Shows
(show_id, movie_title, screen_id, start_time, ticket_price)
VALUES
(1, 'Inception', 1, '2026-11-19 18:00:00', 250.00),
(2, 'Interstellar', 1, '2026-11-19 21:00:00', 300.00),
(3, 'The Dark Knight', 2, '2026-11-20 17:00:00', 200.00)
ON DUPLICATE KEY UPDATE
    movie_title = VALUES(movie_title);

-- =====================================================
-- GENERATE SEATS FOR SCREEN 1
-- Rows A-E, columns 1-8
-- =====================================================

INSERT INTO Seats
(screen_id, seat_row, seat_number, seat_type)
SELECT
    1,
    CHAR(64 + r.row_num),
    c.col_num,
    CASE
        WHEN r.row_num = 5 THEN 'PREMIUM'
        ELSE 'REGULAR'
    END
FROM
    (
        SELECT 1 AS row_num UNION ALL
        SELECT 2 UNION ALL
        SELECT 3 UNION ALL
        SELECT 4 UNION ALL
        SELECT 5
    ) r
CROSS JOIN
    (
        SELECT 1 AS col_num UNION ALL
        SELECT 2 UNION ALL
        SELECT 3 UNION ALL
        SELECT 4 UNION ALL
        SELECT 5 UNION ALL
        SELECT 6 UNION ALL
        SELECT 7 UNION ALL
        SELECT 8
    ) c
WHERE NOT EXISTS (
    SELECT 1
    FROM Seats s
    WHERE s.screen_id = 1
      AND s.seat_row = CHAR(64 + r.row_num)
      AND s.seat_number = c.col_num
);

-- =====================================================
-- GENERATE SEATS FOR SCREEN 2
-- Rows A-D, columns 1-6
-- =====================================================

INSERT INTO Seats
(screen_id, seat_row, seat_number, seat_type)
SELECT
    2,
    CHAR(64 + r.row_num),
    c.col_num,
    'REGULAR'
FROM
    (
        SELECT 1 AS row_num UNION ALL
        SELECT 2 UNION ALL
        SELECT 3 UNION ALL
        SELECT 4
    ) r
CROSS JOIN
    (
        SELECT 1 AS col_num UNION ALL
        SELECT 2 UNION ALL
        SELECT 3 UNION ALL
        SELECT 4 UNION ALL
        SELECT 5 UNION ALL
        SELECT 6
    ) c
WHERE NOT EXISTS (
    SELECT 1
    FROM Seats s
    WHERE s.screen_id = 2
      AND s.seat_row = CHAR(64 + r.row_num)
      AND s.seat_number = c.col_num
);

-- =====================================================
-- POPULATE SHOW_SEATS FOR ALL SHOWS
-- Each show gets its screen's physical seats.
-- =====================================================

INSERT INTO Show_Seats (show_id, seat_id, status)
SELECT
    sh.show_id,
    se.seat_id,
    'AVAILABLE'
FROM Shows sh
JOIN Seats se
    ON se.screen_id = sh.screen_id
ON DUPLICATE KEY UPDATE
    show_seat_id = show_seat_id;

-- =====================================================
-- VERIFY SEED DATA
-- =====================================================

SELECT * FROM Users;
SELECT * FROM Screens;
SELECT * FROM Shows;
SELECT COUNT(*) AS TotalPhysicalSeats FROM Seats;

SELECT
    show_id,
    COUNT(*) AS TotalShowSeats
FROM Show_Seats
GROUP BY show_id;
