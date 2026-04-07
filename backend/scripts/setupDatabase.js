const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const setupDatabase = async () => {
  let connection;

  try {
    console.log('🔌 Connecting to MySQL...');

    // Connect to MySQL (without specifying database)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root'
    });

    console.log('✅ Connected to MySQL successfully');

    // Read and execute schema file
    console.log('📋 Creating database schema...');
    const schemaPath = path.join(__dirname, '../../database/01_schema.sql');

    if (fs.existsSync(schemaPath)) {
      const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
      // Split SQL file by delimiter and execute each statement
      const statements = schemaSQL.split(';').filter(stmt => stmt.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            await connection.query(statement);
          } catch (error) {
            // Ignore "already exists" errors but log others
            if (!error.message.includes('already exists') &&
              !error.message.includes('Duplicate entry') &&
              !error.message.includes('Table') &&
              !error.message.includes('exists')) {
              console.log(`⚠️  SQL Warning: ${error.message}`);
            }
          }
        }
      }
      console.log('✅ Database schema created successfully');
    } else {
      console.log('⚠️  Schema file not found, skipping schema creation');
    }

    // Read and execute seed data file
    console.log('🌱 Inserting seed data...');
    const seedPath = path.join(__dirname, '../../database/seed_data.sql');

    if (fs.existsSync(seedPath)) {
      const seedSQL = fs.readFileSync(seedPath, 'utf8');
      // Split SQL file by delimiter and execute each statement
      const statements = seedSQL.split(';').filter(stmt => stmt.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            await connection.query(statement);
          } catch (error) {
            // Ignore duplicate entry errors but log others
            if (!error.message.includes('Duplicate entry') &&
              !error.message.includes('already exists')) {
              console.log(`⚠️  Seed Warning: ${error.message}`);
            }
          }
        }
      }
      console.log('✅ Seed data inserted successfully');
    } else {
      console.log('⚠️  Seed data file not found, skipping seed data insertion');
    }

    // Verify setup
    console.log('🔍 Verifying database setup...');

    // Switch to the target database
    await connection.query(`USE ${process.env.DB_NAME || 'cash_carry_mart'}`);

    // Check tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✅ Found ${tables.length} tables in database`);

    // Check if we have data
    const [categoryCount] = await connection.query('SELECT COUNT(*) as count FROM categories');
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');

    console.log(`📊 Database Statistics:`);
    console.log(`   - Categories: ${categoryCount[0].count}`);
    console.log(`   - Products: ${productCount[0].count}`);
    console.log(`   - Users: ${userCount[0].count}`);

    // Test stored procedures
    console.log('🔧 Testing stored procedures...');
    try {
      const [lowStock] = await connection.query('CALL GetLowStockProducts()');
      console.log(`✅ Stored procedures working - Found ${lowStock.length} low stock items`);
    } catch (procError) {
      console.log('⚠️  Stored procedure test failed:', procError.message);
    }

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Run: cd backend && npm install');
    console.log('   2. Run: npm run dev');
    console.log('   3. Access the API at: http://localhost:5000');
    console.log('   4. View phpMyAdmin at: http://localhost:8080');
    console.log('\n🔐 Default admin credentials:');
    console.log('   Username: admin');
    console.log('   Email: admin@cashcarry.com');
    console.log('   Password: secret (hashed in database)');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.error('\n🔍 Troubleshooting:');
    console.error('   1. Make sure Docker is running');
    console.error('   2. Run: docker-compose up -d');
    console.error('   3. Wait for MySQL to be ready (may take 1-2 minutes)');
    console.error('   4. Check your .env file settings');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
};

// Run setup if called directly
if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase;