-- Cyber Career Guide Database Setup
-- Run this script in MySQL to create the database and admin user

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS cyber_career_guide;
USE cyber_career_guide;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  status ENUM('active', 'pending', 'suspended') DEFAULT 'active',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  content LONGTEXT,
  category VARCHAR(100),
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  students INT DEFAULT 0,
  completion DECIMAL(5,2) DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT,
  courseId INT,
  progress DECIMAL(5,2) DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  enrolledAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completedAt TIMESTAMP NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
);

-- Create admin user (password: admin123)
-- The password is hashed using bcrypt with salt rounds 10
INSERT INTO users (username, email, password, role, status) VALUES 
('admin', 'admin@cybercareerguide.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'active');

-- Create some sample users
INSERT INTO users (username, email, password, role, status) VALUES 
('john_doe', 'john@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'active'),
('jane_smith', 'jane@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'active'),
('bob_wilson', 'bob@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'pending');

-- Create some sample courses
INSERT INTO courses (title, description, category, status, students, completion, rating) VALUES 
('Introduction to Cybersecurity', 'Learn the basics of cybersecurity and security fundamentals', 'Fundamentals', 'published', 156, 85.5, 4.8),
('Network Security Fundamentals', 'Master network security concepts and protocols', 'Networking', 'published', 89, 72.3, 4.6),
('Ethical Hacking Basics', 'Introduction to ethical hacking and penetration testing', 'Offensive Security', 'draft', 0, 0, 0),
('Web Application Security', 'Secure web applications and prevent common vulnerabilities', 'Application Security', 'published', 201, 91.2, 4.9),
('Incident Response', 'Handle security incidents and respond to threats', 'Defensive Security', 'published', 67, 78.4, 4.7);

-- Show the created admin user
SELECT id, username, email, role, status, createdAt FROM users WHERE role = 'admin';

-- Show all users
SELECT id, username, email, role, status, createdAt FROM users;

-- Show all courses
SELECT id, title, category, status, students, completion, rating FROM courses; 