const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const testLogin = async () => {
  let connection;

  try {
    console.log('🔌 Connecting to database...');

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'cash_carry_mart'
    });

    console.log('✅ Connected successfully');

    // Check if admin user exists
    const [users] = await connection.query(
      'SELECT user_id, username, email, password_hash FROM users WHERE email = ?',
      ['admin@cashcarry.com']
    );

    if (users.length === 0) {
      console.log('❌ Admin user not found. Creating admin user...');

      // Create admin user with proper password hash
      const password = 'secret';
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      await connection.query(`
        INSERT INTO users (username, email, password_hash, first_name, last_name, phone, user_type) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, ['admin', 'admin@cashcarry.com', hashedPassword, 'System', 'Administrator', '9999999999', 'admin']);

      console.log('✅ Admin user created successfully');
      console.log('📧 Email: admin@cashcarry.com');
      console.log('🔑 Password: secret');
    } else {
      console.log('✅ Admin user found');
      console.log('📧 Email:', users[0].email);
      console.log('👤 Username:', users[0].username);

      // Test password
      const isMatch = await bcrypt.compare('secret', users[0].password_hash);
      console.log('🔑 Password "secret" matches:', isMatch);

      if (!isMatch) {
        console.log('🔧 Updating password...');
        const password = 'secret';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await connection.query(
          'UPDATE users SET password_hash = ? WHERE user_id = ?',
          [hashedPassword, users[0].user_id]
        );

        console.log('✅ Password updated successfully');
      }
    }

    // Test login with correct credentials
    console.log('\n🧪 Testing login credentials...');
    const [testUsers] = await connection.query(
      'SELECT * FROM users WHERE email = ? AND is_active = TRUE',
      ['admin@cashcarry.com']
    );

    if (testUsers.length > 0) {
      const user = testUsers[0];
      const isMatch = await bcrypt.compare('secret', user.password_hash);

      console.log('✅ User found:', user.email);
      console.log('✅ Password valid:', isMatch);
      console.log('✅ User active:', user.is_active);
      console.log('👥 User type:', user.user_type);

      if (isMatch) {
        console.log('\n🎉 Login should work with:');
        console.log('   Email: admin@cashcarry.com');
        console.log('   Password: secret');
      }
    } else {
      console.log('❌ User not found or inactive');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

testLogin();