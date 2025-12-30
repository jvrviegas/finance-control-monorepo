import dataSource from './config/typeorm.config';

async function testDatabaseConnection() {
  try {
    console.log('🔌 Testing database connection...');
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    console.log(`📊 Database: ${dataSource.options.database}`);
    console.log(`🏠 Host: ${dataSource.options.host}:${(dataSource.options as any).port}`);
    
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
