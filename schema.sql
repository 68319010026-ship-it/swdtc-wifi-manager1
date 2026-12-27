CREATE DATABASE IF NOT EXISTS wifi_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wifi_manager;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wifi_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password VARCHAR(128) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  package_speed VARCHAR(64) NOT NULL DEFAULT '100 / 50 Mbps',
  expiry_date DATE NOT NULL,
  status ENUM('active', 'expired', 'disabled') NOT NULL DEFAULT 'active',
  mac_address VARCHAR(32) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  package_speed VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wifi_settings (
  id INT PRIMARY KEY DEFAULT 1,
  ssid VARCHAR(100) NOT NULL DEFAULT 'SWDTC_FreeWiFi',
  gateway_ip VARCHAR(45) NOT NULL DEFAULT '192.168.10.1',
  max_session_hours INT NOT NULL DEFAULT 8,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO wifi_settings (id, ssid, gateway_ip, max_session_hours)
VALUES (1, 'SWDTC_FreeWiFi', '192.168.10.1', 8);

INSERT IGNORE INTO wifi_users (username, password, full_name, package_speed, expiry_date, status, mac_address)
VALUES
  ('user01', 'pw101', 'Somchai Jaidee', '100 / 50 Mbps', '2027-01-31', 'active', 'A4:5E:60:11:22:33'),
  ('staff02', 'pw202', 'Suda Rakdee', '300 / 100 Mbps', '2027-03-15', 'active', 'BC:D0:74:44:55:66'),
  ('guest_88', 'gst88', 'Visitor Lobby', '50 / 20 Mbps', '2026-12-20', 'expired', '12:34:56:78:9A:BC'),
  ('dev_team', 'dev99', 'IT Department', '1000 / 500 Mbps', '2027-12-31', 'active', 'F0:18:98:AA:BB:CC'),
  ('temp05', 'tmp05', 'Temp Account', '50 / 20 Mbps', '2026-11-30', 'disabled', '');
