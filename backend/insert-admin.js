const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const insertAdmin = async () => {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'mysql',
      database: process.env.DB_NAME || 'cyber_career_guide',
    });

    console.log('✅ Connected to MySQL database');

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
      console.log('✅ Admin user created successfully!');
    } else {
      console.log('ℹ️ Admin user already exists');
    }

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

    if (adminUser.length > 0) {
      console.log('\n📊 ADMIN USER DETAILS:');
      console.log(`ID: ${adminUser[0].id}`);
      console.log(`Created: ${adminUser[0].createdAt}`);
    }

  } catch (error) {
    console.error('❌ Error inserting admin user:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run the insert
insertAdmin(); 