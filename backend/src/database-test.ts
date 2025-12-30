import dataSource from './config/typeorm.config';

async function testDatabaseConnection() {
  try {
    console.log('🔌 Testing database connection...');
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    const options = dataSource.options as any;
    console.log(`📊 Database: ${options.database}`);
    console.log(`🏠 Host: ${options.host}:${options.port}`);
    
    // Test a simple query
    const result = await dataSource.query('SELECT NOW()');
    console.log('⏰ Current database time:', result[0].now);
    
    await dataSource.destroy();
    console.log('👋 Connection closed');
  } catch (error) {
    console.error('❌ Database connection failed:', (error as Error).message);
    process.exit(1);
  }
}

testDatabaseConnection();
