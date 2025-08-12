const mysql = require('mysql2/promise');
require('dotenv').config();

const checkAdmin = async () => {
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

    // Check for admin user
    const [adminUsers] = await connection.execute(
      'SELECT id, username, email, role, status, createdAt FROM users WHERE role = ?',
      ['admin']
    );

    if (adminUsers.length > 0) {
      console.log('\n🎯 ADMIN USER FOUND:');
      adminUsers.forEach(user => {
        console.log(`ID: ${user.id}`);
        console.log(`Username: ${user.username}`);
        console.log(`Email: ${user.email}`);
        console.log(`Role: ${user.role}`);
        console.log(`Status: ${user.status}`);
        console.log(`Created: ${user.createdAt}`);
      });
      
      console.log('\n✅ Admin user is ready to use!');
      console.log('Login with:');
      console.log('Username: admin');
      console.log('Password: admin123');
    } else {
      console.log('❌ No admin user found');
    }

    // Show all users
    const [allUsers] = await connection.execute(
      'SELECT id, username, email, role, status FROM users'
    );

    console.log('\n📊 ALL USERS IN DATABASE:');
    allUsers.forEach(user => {
      console.log(`${user.id}. ${user.username} (${user.email}) - ${user.role} - ${user.status}`);
    });

  } catch (error) {
    console.error('❌ Error checking admin user:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run the check
checkAdmin(); 