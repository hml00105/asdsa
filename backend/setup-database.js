const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const setupDatabase = async () => {
  let connection;
  
  try {
    // Create connection without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'mysql',
    });

    console.log('✅ Connected to MySQL server');

    // Create database
    await connection.execute('CREATE DATABASE IF NOT EXISTS cyber_career_guide');
    console.log('✅ Database created/verified');

    // Use the database
    await connection.query('USE cyber_career_guide');

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        status ENUM('active', 'pending', 'suspended') DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');

    // Create courses table
    await connection.execute(`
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
      )
    `);
    console.log('✅ Courses table created');

    // Create enrollments table
    await connection.execute(`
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
      )
    `);
    console.log('✅ Enrollments table created');

    // Hash password for admin user
    const adminPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Check if admin user already exists
    const [existingAdmin] = await connection.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      ['admin', 'admin@cybercareerguide.com']
    );

    if (existingAdmin.length === 0) {
      // Create admin user
      await connection.execute(
        'INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
        ['admin', 'admin@cybercareerguide.com', hashedPassword, 'admin', 'active']
      );
      console.log('✅ Admin user created');
    } else {
      console.log('ℹ️ Admin user already exists');
    }

    // Create sample users
    const sampleUsers = [
      ['john_doe', 'john@example.com', 'user123'],
      ['jane_smith', 'jane@example.com', 'user123'],
      ['bob_wilson', 'bob@example.com', 'user123']
    ];

    for (const [username, email, password] of sampleUsers) {
      const [existingUser] = await connection.execute(
        'SELECT id FROM users WHERE username = ? OR email = ?',
        [username, email]
      );

      if (existingUser.length === 0) {
        const hashedUserPassword = await bcrypt.hash(password, 10);
        await connection.execute(
          'INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
          [username, email, hashedUserPassword, 'user', 'active']
        );
      }
    }
    console.log('✅ Sample users created');

    // Create sample courses
    const sampleCourses = [
      ['Introduction to Cybersecurity', 'Learn the basics of cybersecurity and security fundamentals', 'Fundamentals', 'published', 156, 85.5, 4.8],
      ['Network Security Fundamentals', 'Master network security concepts and protocols', 'Networking', 'published', 89, 72.3, 4.6],
      ['Ethical Hacking Basics', 'Introduction to ethical hacking and penetration testing', 'Offensive Security', 'draft', 0, 0, 0],
      ['Web Application Security', 'Secure web applications and prevent common vulnerabilities', 'Application Security', 'published', 201, 91.2, 4.9],
      ['Incident Response', 'Handle security incidents and respond to threats', 'Defensive Security', 'published', 67, 78.4, 4.7]
    ];

    for (const [title, description, category, status, students, completion, rating] of sampleCourses) {
      const [existingCourse] = await connection.execute(
        'SELECT id FROM courses WHERE title = ?',
        [title]
      );

      if (existingCourse.length === 0) {
        await connection.execute(
          'INSERT INTO courses (title, description, category, status, students, completion, rating) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [title, description, category, status, students, completion, rating]
        );
      }
    }
    console.log('✅ Sample courses created');

    // Display admin user info
    const [adminUser] = await connection.execute(
      'SELECT id, username, email, role, status, createdAt FROM users WHERE role = ?',
      ['admin']
    );

    console.log('\n🎯 ADMIN USER CREDENTIALS:');
    console.log('Username: admin');
    console.log('Email: admin@cybercareerguide.com');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('Status: active');

    console.log('\n📊 DATABASE SUMMARY:');
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    const [courseCount] = await connection.execute('SELECT COUNT(*) as count FROM courses');
    console.log(`Total Users: ${userCount[0].count}`);
    console.log(`Total Courses: ${courseCount[0].count}`);

    console.log('\n✅ Database setup completed successfully!');

  } catch (error) {
    console.error('❌ Error setting up database:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run the setup
setupDatabase(); 