const mysql = require('mysql2/promise');
require('dotenv').config();

const checkDatabase = async () => {
  let connection;

  try {
    console.log('🔍 Checking database connection...');

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'cash_carry_mart'
    });

    console.log('✅ Database connection successful');

    // Check if tables exist
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`📊 Found ${tables.length} tables in database`);

    if (tables.length > 0) {
      // Check for data
      const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
      const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
      const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');

      console.log(`📈 Data summary:`);
      console.log(`   - Categories: ${categoryCount[0].count}`);
      console.log(`   - Products: ${productCount[0].count}`);
      console.log(`   - Users: ${userCount[0].count}`);

      if (categoryCount[0].count > 0) {
        console.log('✅ Database is ready for use!');
        console.log('\n🚀 You can now start the server with: npm run dev');
        return true;
      } else {
        console.log('⚠️  Tables exist but no data found. Run seed data...');
        return false;
      }
    } else {
      console.log('❌ No tables found. Database needs setup.');
      return false;
    }

  } catch (error) {
    console.error('❌ Database check failed:', error.message);
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run check if called directly
if (require.main === module) {
  checkDatabase().then(ready => {
    if (!ready) {
      console.log('\n💡 Try running: npm run db:setup');
    }
    process.exit(ready ? 0 : 1);
  });
}

module.exports = checkDatabase;