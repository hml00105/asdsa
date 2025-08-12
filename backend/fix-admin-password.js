const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const fixAdminPassword = async () => {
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

    // Get the main admin user
    const [users] = await connection.execute(
      'SELECT id, username, email, password, role FROM users WHERE email = ?',
      ['admin@cybercareerguide.com']
    );

    if (users.length === 0) {
      console.log('❌ Admin user not found, creating one...');
      
      // Create admin user
      const adminPassword = 'admin123';
      const adminHash = await bcrypt.hash(adminPassword, 10);
      
      await connection.execute(
        'INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
        ['admin', 'admin@cybercareerguide.com', adminHash, 'admin', 'active']
      );
      
      console.log('✅ Admin user created successfully!');
      console.log(`Email: admin@cybercareerguide.com`);
      console.log(`Password: ${adminPassword}`);
      return;
    }

    const user = users[0];
    console.log('\n📊 ADMIN USER DETAILS:');
    console.log(`ID: ${user.id}`);
    console.log(`Username: ${user.username}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);

    // Test password verification
    const testPassword = 'admin123';
    const isValid = await bcrypt.compare(testPassword, user.password);
    
    console.log(`\n🔐 PASSWORD TEST:`);
    console.log(`Testing password: ${testPassword}`);
    console.log(`Password valid: ${isValid}`);

    if (!isValid) {
      console.log('\n🔄 UPDATING PASSWORD...');
      
      // Generate new password hash
      const newHash = await bcrypt.hash(testPassword, 10);
      
      // Update the password
      await connection.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [newHash, user.id]
      );
      
      console.log('✅ Password updated successfully!');
      console.log(`New password: ${testPassword}`);
    }

    // Final test
    const [updatedUser] = await connection.execute(
      'SELECT password FROM users WHERE id = ?',
      [user.id]
    );
    
    const finalTest = await bcrypt.compare('admin123', updatedUser[0].password);
    console.log(`\n✅ FINAL TEST: Password 'admin123' is valid: ${finalTest}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run the fix
fixAdminPassword(); 