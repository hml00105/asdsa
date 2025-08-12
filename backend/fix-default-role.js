const mysql = require('mysql2/promise');
require('dotenv').config();

const fixDefaultRole = async () => {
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

    // Update the role column to have 'user' as default instead of 'admin'
    await connection.execute(`
      ALTER TABLE users MODIFY COLUMN role ENUM('user', 'admin') DEFAULT 'user'
    `);
    console.log('✅ Updated role column default to "user"');

    // Show current users and their roles
    const [users] = await connection.execute('SELECT id, username, email, role, status FROM users');
    
    console.log('\n📊 CURRENT USERS:');
    console.log('ID | Username | Email | Role | Status');
    console.log('---|----------|-------|------|--------');
    users.forEach(user => {
      console.log(`${user.id} | ${user.username} | ${user.email} | ${user.role} | ${user.status}`);
    });

    console.log('\n✅ Database schema updated successfully!');
    console.log('📝 New users will now have "user" role by default');

  } catch (error) {
    console.error('❌ Error updating database schema:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run the fix
fixDefaultRole(); 