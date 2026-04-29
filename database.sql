CREATE DATABASE IF NOT EXISTS emergency_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE emergency_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
  MODIFY name VARCHAR(120) NOT NULL,
  MODIFY email VARCHAR(190) NOT NULL,
  MODIFY password VARCHAR(255) NOT NULL;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role ENUM('user', 'admin') NOT NULL DEFAULT 'user';

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  description TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_service_phone (name, phone)
);

ALTER TABLE services
  ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS favorites (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  service_id INT NULL,
  service_key VARCHAR(120) NOT NULL,
  service_name VARCHAR(160) NOT NULL,
  service_phone VARCHAR(50) NOT NULL,
  service_category VARCHAR(80) NOT NULL DEFAULT 'General',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_service (user_id, service_id),
  UNIQUE KEY unique_user_service_key (user_id, service_key),
  CONSTRAINT fk_favorites_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_favorites_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE CASCADE
);

ALTER TABLE favorites
  MODIFY service_id INT UNSIGNED NULL;

ALTER TABLE favorites
  ADD COLUMN IF NOT EXISTS service_key VARCHAR(120) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS service_name VARCHAR(160) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS service_phone VARCHAR(50) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS service_category VARCHAR(80) NOT NULL DEFAULT 'General';

CREATE TABLE IF NOT EXISTS user_stats (
  user_id INT PRIMARY KEY,
  heart_count INT UNSIGNED NOT NULL DEFAULT 0,
  coin_count INT UNSIGNED NOT NULL DEFAULT 100,
  copy_count INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_stats_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS call_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  service_id INT NULL,
  service_name VARCHAR(160) NOT NULL,
  service_phone VARCHAR(50) NOT NULL,
  call_duration_seconds INT UNSIGNED NOT NULL DEFAULT 0,
  call_status VARCHAR(40) NOT NULL DEFAULT 'initiated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_call_history_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_call_history_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  service_key VARCHAR(120) NOT NULL,
  service_name VARCHAR(160) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_reviews_service (service_key),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS app_feedback (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(120) NULL,
  email VARCHAR(190) NULL,
  feedback_type VARCHAR(60) NOT NULL DEFAULT 'general',
  message TEXT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_feedback_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  contact_name VARCHAR(120) NOT NULL,
  relation VARCHAR(80) NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(190) NULL,
  is_primary TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_emergency_contacts_user (user_id),
  CONSTRAINT fk_emergency_contacts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sos_alerts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  contact_id INT UNSIGNED NULL,
  contact_phone VARCHAR(40) NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  message TEXT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'created',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sos_alerts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_sos_alerts_contact
    FOREIGN KEY (contact_id) REFERENCES emergency_contacts(id)
    ON DELETE SET NULL
);

INSERT INTO services (name, phone, category, description) VALUES
  ('National Emergency', '999', 'All', 'Police, fire, and ambulance emergency support.'),
  ('Police Helpline', '999', 'Police', 'Police emergency response.'),
  ('Fire Service', '999', 'Fire', 'Fire service and civil defense emergency response.'),
  ('Ambulance Service', '1994-999999', 'Health', 'Emergency ambulance support.'),
  ('Women and Child Helpline', '109', 'Help', 'Support for women and child protection.'),
  ('Anti-Corruption Helpline', '106', 'Govt', 'Anti-Corruption Commission helpline.'),
  ('Electricity Helpline', '16216', 'Electricity', 'Report electricity outages.'),
  ('BRAC Helpline', '16445', 'NGO', 'BRAC support helpline.'),
  ('Bangladesh Railway', '163', 'Travel', 'Railway support helpline.')
ON DUPLICATE KEY UPDATE name = VALUES(name);
