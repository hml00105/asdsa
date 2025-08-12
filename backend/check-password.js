const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const checkPassword = async () => {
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

    // Get the admin user
    const [users] = await connection.execute(
      'SELECT id, username, email, password, role FROM users WHERE email = ?',
      ['himaljones5@gmail.com']
    );

    if (users.length === 0) {
      console.log('❌ User not found');
      return;
    }

    const user = users[0];
    console.log('\n📊 USER DETAILS:');
    console.log(`ID: ${user.id}`);
    console.log(`Username: ${user.username}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log(`Password Hash: ${user.password}`);

    // Test password verification
    const testPassword = 'admin123'; // Try this password
    const isValid = await bcrypt.compare(testPassword, user.password);
    
    console.log(`\n🔐 PASSWORD TEST:`);
    console.log(`Testing password: ${testPassword}`);
    console.log(`Password valid: ${isValid}`);

    if (!isValid) {
      console.log('\n🔄 UPDATING PASSWORD...');
      
      // Generate new password hash
      const newPassword = 'admin123';
      const newHash = await bcrypt.hash(newPassword, 10);
      
      // Update the password
      await connection.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [newHash, user.id]
      );
      
      console.log('✅ Password updated successfully!');
      console.log(`New password: ${newPassword}`);
      console.log(`New hash: ${newHash}`);
    }

    // Test the new password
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

// Run the check
checkPassword(); 