-- MySQL dump 10.13  Distrib 8.0.33, for Win64 (x86_64)
--
-- Host: localhost    Database: cinesync_db
-- ------------------------------------------------------
-- Server version	8.0.33

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_log`
--

DROP TABLE IF EXISTS `audit_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_log` (
  `audit_id` bigint NOT NULL AUTO_INCREMENT,
  `entity_type` enum('BOOKING','SHOW_SEAT') NOT NULL,
  `entity_id` varchar(100) NOT NULL,
  `action_type` enum('UPDATE','DELETE') NOT NULL,
  `old_status` varchar(30) DEFAULT NULL,
  `new_status` varchar(30) DEFAULT NULL,
  `booking_id` bigint DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`),
  KEY `idx_audit_entity` (`entity_type`,`entity_id`),
  KEY `idx_audit_booking` (`booking_id`),
  KEY `idx_audit_time` (`changed_at`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_log`
--

LOCK TABLES `audit_log` WRITE;
/*!40000 ALTER TABLE `audit_log` DISABLE KEYS */;
INSERT INTO `audit_log` VALUES (1,'SHOW_SEAT','1:1','UPDATE','AVAILABLE','LOCKED',1,1,'2026-11-17 16:53:57'),(2,'SHOW_SEAT','1:2','UPDATE','AVAILABLE','LOCKED',1,1,'2026-11-17 16:53:57'),(3,'SHOW_SEAT','1:2','UPDATE','LOCKED','BOOKED',1,1,'2026-11-17 16:56:35'),(4,'SHOW_SEAT','1:1','UPDATE','LOCKED','BOOKED',1,1,'2026-11-17 16:56:35'),(5,'BOOKING','1','UPDATE','PENDING','CONFIRMED',1,1,'2026-11-17 16:56:35'),(6,'SHOW_SEAT','2:3','UPDATE','AVAILABLE','LOCKED',2,2,'2026-11-17 17:11:49'),(7,'SHOW_SEAT','2:3','UPDATE','LOCKED','AVAILABLE',2,2,'2026-11-17 17:15:09'),(8,'BOOKING','2','UPDATE','PENDING','EXPIRED',2,2,'2026-11-17 17:15:09'),(9,'SHOW_SEAT','2:3','UPDATE','AVAILABLE','LOCKED',3,2,'2026-11-17 17:20:05'),(10,'SHOW_SEAT','2:3','UPDATE','LOCKED','AVAILABLE',3,2,'2026-11-17 17:30:52'),(11,'BOOKING','3','UPDATE','PENDING','EXPIRED',3,2,'2026-11-17 17:30:52');
/*!40000 ALTER TABLE `audit_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `booking_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `show_id` bigint NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `booking_status` enum('PENDING','CONFIRMED','CANCELLED','EXPIRED') NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`booking_id`),
  KEY `idx_booking_user` (`user_id`),
  KEY `idx_booking_status_created` (`booking_status`,`created_at`),
  KEY `idx_booking_show_status` (`show_id`,`booking_status`),
  CONSTRAINT `fk_bookings_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`),
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `chk_booking_amount` CHECK ((`total_amount` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,1,1,500.00,'CONFIRMED','2026-11-17 16:53:57'),(2,2,2,300.00,'EXPIRED','2026-11-17 17:03:56'),(3,2,2,300.00,'EXPIRED','2026-11-17 17:21:47');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `screens`
--

DROP TABLE IF EXISTS `screens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `screens` (
  `screen_id` bigint NOT NULL AUTO_INCREMENT,
  `screen_name` varchar(100) NOT NULL,
  `total_rows` int NOT NULL,
  `total_columns` int NOT NULL,
  PRIMARY KEY (`screen_id`),
  UNIQUE KEY `screen_name` (`screen_name`),
  CONSTRAINT `chk_screen_columns` CHECK ((`total_columns` > 0)),
  CONSTRAINT `chk_screen_rows` CHECK ((`total_rows` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `screens`
--

LOCK TABLES `screens` WRITE;
/*!40000 ALTER TABLE `screens` DISABLE KEYS */;
INSERT INTO `screens` VALUES (1,'Screen 1',5,8),(2,'Screen 2',4,6);
/*!40000 ALTER TABLE `screens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seats`
--

DROP TABLE IF EXISTS `seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seats` (
  `seat_id` bigint NOT NULL AUTO_INCREMENT,
  `screen_id` bigint NOT NULL,
  `seat_row` varchar(5) NOT NULL,
  `seat_number` int NOT NULL,
  `seat_type` enum('REGULAR','PREMIUM','RECLINER') NOT NULL DEFAULT 'REGULAR',
  PRIMARY KEY (`seat_id`),
  UNIQUE KEY `uq_screen_seat` (`screen_id`,`seat_row`,`seat_number`),
  KEY `idx_seats_screen` (`screen_id`),
  CONSTRAINT `fk_seats_screen` FOREIGN KEY (`screen_id`) REFERENCES `screens` (`screen_id`),
  CONSTRAINT `chk_seat_number` CHECK ((`seat_number` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=95 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
INSERT INTO `seats` VALUES (1,1,'E',1,'PREMIUM'),(2,1,'D',1,'REGULAR'),(3,1,'C',1,'REGULAR'),(4,1,'B',1,'REGULAR'),(5,1,'A',1,'REGULAR'),(6,1,'E',2,'PREMIUM'),(7,1,'D',2,'REGULAR'),(8,1,'C',2,'REGULAR'),(9,1,'B',2,'REGULAR'),(10,1,'A',2,'REGULAR'),(11,1,'E',3,'PREMIUM'),(12,1,'D',3,'REGULAR'),(13,1,'C',3,'REGULAR'),(14,1,'B',3,'REGULAR'),(15,1,'A',3,'REGULAR'),(16,1,'E',4,'PREMIUM'),(17,1,'D',4,'REGULAR'),(18,1,'C',4,'REGULAR'),(19,1,'B',4,'REGULAR'),(20,1,'A',4,'REGULAR'),(21,1,'E',5,'PREMIUM'),(22,1,'D',5,'REGULAR'),(23,1,'C',5,'REGULAR'),(24,1,'B',5,'REGULAR'),(25,1,'A',5,'REGULAR'),(26,1,'E',6,'PREMIUM'),(27,1,'D',6,'REGULAR'),(28,1,'C',6,'REGULAR'),(29,1,'B',6,'REGULAR'),(30,1,'A',6,'REGULAR'),(31,1,'E',7,'PREMIUM'),(32,1,'D',7,'REGULAR'),(33,1,'C',7,'REGULAR'),(34,1,'B',7,'REGULAR'),(35,1,'A',7,'REGULAR'),(36,1,'E',8,'PREMIUM'),(37,1,'D',8,'REGULAR'),(38,1,'C',8,'REGULAR'),(39,1,'B',8,'REGULAR'),(40,1,'A',8,'REGULAR'),(64,2,'D',1,'REGULAR'),(65,2,'C',1,'REGULAR'),(66,2,'B',1,'REGULAR'),(67,2,'A',1,'REGULAR'),(68,2,'D',2,'REGULAR'),(69,2,'C',2,'REGULAR'),(70,2,'B',2,'REGULAR'),(71,2,'A',2,'REGULAR'),(72,2,'D',3,'REGULAR'),(73,2,'C',3,'REGULAR'),(74,2,'B',3,'REGULAR'),(75,2,'A',3,'REGULAR'),(76,2,'D',4,'REGULAR'),(77,2,'C',4,'REGULAR'),(78,2,'B',4,'REGULAR'),(79,2,'A',4,'REGULAR'),(80,2,'D',5,'REGULAR'),(81,2,'C',5,'REGULAR'),(82,2,'B',5,'REGULAR'),(83,2,'A',5,'REGULAR'),(84,2,'D',6,'REGULAR'),(85,2,'C',6,'REGULAR'),(86,2,'B',6,'REGULAR'),(87,2,'A',6,'REGULAR');
/*!40000 ALTER TABLE `seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `show_seats`
--

DROP TABLE IF EXISTS `show_seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `show_seats` (
  `show_seat_id` bigint NOT NULL AUTO_INCREMENT,
  `show_id` bigint NOT NULL,
  `seat_id` bigint NOT NULL,
  `booking_id` bigint DEFAULT NULL,
  `status` enum('AVAILABLE','LOCKED','BOOKED') NOT NULL DEFAULT 'AVAILABLE',
  PRIMARY KEY (`show_seat_id`),
  UNIQUE KEY `uq_show_seat` (`show_id`,`seat_id`),
  KEY `fk_showseats_seat` (`seat_id`),
  KEY `idx_show_seat_lookup` (`show_id`,`seat_id`),
  KEY `idx_show_seat_status` (`show_id`,`status`),
  KEY `idx_show_seat_booking` (`booking_id`),
  CONSTRAINT `fk_showseats_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_showseats_seat` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`seat_id`),
  CONSTRAINT `fk_showseats_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`)
) ENGINE=InnoDB AUTO_INCREMENT=128 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `show_seats`
--

LOCK TABLES `show_seats` WRITE;
/*!40000 ALTER TABLE `show_seats` DISABLE KEYS */;
INSERT INTO `show_seats` VALUES (1,1,5,NULL,'AVAILABLE'),(2,1,10,NULL,'AVAILABLE'),(3,1,15,NULL,'AVAILABLE'),(4,1,20,NULL,'AVAILABLE'),(5,1,25,NULL,'AVAILABLE'),(6,1,30,NULL,'AVAILABLE'),(7,1,35,NULL,'AVAILABLE'),(8,1,40,NULL,'AVAILABLE'),(9,1,4,NULL,'AVAILABLE'),(10,1,9,NULL,'AVAILABLE'),(11,1,14,NULL,'AVAILABLE'),(12,1,19,NULL,'AVAILABLE'),(13,1,24,NULL,'AVAILABLE'),(14,1,29,NULL,'AVAILABLE'),(15,1,34,NULL,'AVAILABLE'),(16,1,39,NULL,'AVAILABLE'),(17,1,3,NULL,'AVAILABLE'),(18,1,8,NULL,'AVAILABLE'),(19,1,13,NULL,'AVAILABLE'),(20,1,18,NULL,'AVAILABLE'),(21,1,23,NULL,'AVAILABLE'),(22,1,28,NULL,'AVAILABLE'),(23,1,33,NULL,'AVAILABLE'),(24,1,38,NULL,'AVAILABLE'),(25,1,2,1,'BOOKED'),(26,1,7,NULL,'AVAILABLE'),(27,1,12,NULL,'AVAILABLE'),(28,1,17,NULL,'AVAILABLE'),(29,1,22,NULL,'AVAILABLE'),(30,1,27,NULL,'AVAILABLE'),(31,1,32,NULL,'AVAILABLE'),(32,1,37,NULL,'AVAILABLE'),(33,1,1,1,'BOOKED'),(34,1,6,NULL,'AVAILABLE'),(35,1,11,NULL,'AVAILABLE'),(36,1,16,NULL,'AVAILABLE'),(37,1,21,NULL,'AVAILABLE'),(38,1,26,NULL,'AVAILABLE'),(39,1,31,NULL,'AVAILABLE'),(40,1,36,NULL,'AVAILABLE'),(41,2,5,NULL,'AVAILABLE'),(42,2,10,NULL,'AVAILABLE'),(43,2,15,NULL,'AVAILABLE'),(44,2,20,NULL,'AVAILABLE'),(45,2,25,NULL,'AVAILABLE'),(46,2,30,NULL,'AVAILABLE'),(47,2,35,NULL,'AVAILABLE'),(48,2,40,NULL,'AVAILABLE'),(49,2,4,NULL,'AVAILABLE'),(50,2,9,NULL,'AVAILABLE'),(51,2,14,NULL,'AVAILABLE'),(52,2,19,NULL,'AVAILABLE'),(53,2,24,NULL,'AVAILABLE'),(54,2,29,NULL,'AVAILABLE'),(55,2,34,NULL,'AVAILABLE'),(56,2,39,NULL,'AVAILABLE'),(57,2,3,NULL,'AVAILABLE'),(58,2,8,NULL,'AVAILABLE'),(59,2,13,NULL,'AVAILABLE'),(60,2,18,NULL,'AVAILABLE'),(61,2,23,NULL,'AVAILABLE'),(62,2,28,NULL,'AVAILABLE'),(63,2,33,NULL,'AVAILABLE'),(64,2,38,NULL,'AVAILABLE'),(65,2,2,NULL,'AVAILABLE'),(66,2,7,NULL,'AVAILABLE'),(67,2,12,NULL,'AVAILABLE'),(68,2,17,NULL,'AVAILABLE'),(69,2,22,NULL,'AVAILABLE'),(70,2,27,NULL,'AVAILABLE'),(71,2,32,NULL,'AVAILABLE'),(72,2,37,NULL,'AVAILABLE'),(73,2,1,NULL,'AVAILABLE'),(74,2,6,NULL,'AVAILABLE'),(75,2,11,NULL,'AVAILABLE'),(76,2,16,NULL,'AVAILABLE'),(77,2,21,NULL,'AVAILABLE'),(78,2,26,NULL,'AVAILABLE'),(79,2,31,NULL,'AVAILABLE'),(80,2,36,NULL,'AVAILABLE'),(81,3,67,NULL,'AVAILABLE'),(82,3,71,NULL,'AVAILABLE'),(83,3,75,NULL,'AVAILABLE'),(84,3,79,NULL,'AVAILABLE'),(85,3,83,NULL,'AVAILABLE'),(86,3,87,NULL,'AVAILABLE'),(87,3,66,NULL,'AVAILABLE'),(88,3,70,NULL,'AVAILABLE'),(89,3,74,NULL,'AVAILABLE'),(90,3,78,NULL,'AVAILABLE'),(91,3,82,NULL,'AVAILABLE'),(92,3,86,NULL,'AVAILABLE'),(93,3,65,NULL,'AVAILABLE'),(94,3,69,NULL,'AVAILABLE'),(95,3,73,NULL,'AVAILABLE'),(96,3,77,NULL,'AVAILABLE'),(97,3,81,NULL,'AVAILABLE'),(98,3,85,NULL,'AVAILABLE'),(99,3,64,NULL,'AVAILABLE'),(100,3,68,NULL,'AVAILABLE'),(101,3,72,NULL,'AVAILABLE'),(102,3,76,NULL,'AVAILABLE'),(103,3,80,NULL,'AVAILABLE'),(104,3,84,NULL,'AVAILABLE');
/*!40000 ALTER TABLE `show_seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shows`
--

DROP TABLE IF EXISTS `shows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shows` (
  `show_id` bigint NOT NULL AUTO_INCREMENT,
  `movie_title` varchar(200) NOT NULL,
  `screen_id` bigint NOT NULL,
  `start_time` datetime NOT NULL,
  `ticket_price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`show_id`),
  KEY `idx_shows_screen_time` (`screen_id`,`start_time`),
  CONSTRAINT `fk_shows_screen` FOREIGN KEY (`screen_id`) REFERENCES `screens` (`screen_id`),
  CONSTRAINT `chk_ticket_price` CHECK ((`ticket_price` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shows`
--

LOCK TABLES `shows` WRITE;
/*!40000 ALTER TABLE `shows` DISABLE KEYS */;
INSERT INTO `shows` VALUES (1,'Inception',1,'2026-11-19 18:00:00',250.00),(2,'Interstellar',1,'2026-11-19 21:00:00',300.00),(3,'The Dark Knight',2,'2026-11-20 17:00:00',200.00);
/*!40000 ALTER TABLE `shows` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Aarav Sharma','aarav@example.com','TEST_HASH_001','2026-11-17 12:17:13'),(2,'Diya Patel','diya@example.com','TEST_HASH_002','2026-11-17 12:17:13'),(3,'Rohan Kumar','rohan@example.com','TEST_HASH_003','2026-11-17 12:17:13');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-18 11:33:09
