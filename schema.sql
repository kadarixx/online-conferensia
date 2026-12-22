CREATE DATABASE IF NOT EXISTS digital_environment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE digital_environment;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  organization VARCHAR(180) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('participant','admin') NOT NULL DEFAULT 'participant',
  participation_type ENUM('listener','speaker') NOT NULL DEFAULT 'listener',
  application_status ENUM('pending','confirmed','rejected') NOT NULL DEFAULT 'pending',
  consent_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE theses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(120) NOT NULL,
  authors VARCHAR(500) NOT NULL,
  abstract TEXT NOT NULL,
  keywords VARCHAR(500) NOT NULL,
  stored_file VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  status ENUM('submitted','accepted','rejected') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_theses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_theses_status (status)
) ENGINE=InnoDB;

CREATE TABLE messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT UNSIGNED NOT NULL,
  subject VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  message_type ENUM('notice','invitation','mailing') NOT NULL DEFAULT 'notice',
  read_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_user FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_messages_recipient (recipient_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE mailings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  author_id BIGINT UNSIGNED NOT NULL,
  subject VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  audience VARCHAR(80) NOT NULL,
  recipient_count INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('queued','sent','failed') NOT NULL DEFAULT 'queued',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mailings_author FOREIGN KEY (author_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE conference_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO conference_settings(setting_key,setting_value) VALUES
('conference_title','Цифровая среда: образование и наука'),
('conference_dates','29–30 декабря 2026'),
('thesis_deadline','2026-11-30'),
('meeting_url','https://meet.jit.si/');
