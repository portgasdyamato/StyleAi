import pkg from 'pg';
const { Pool } = pkg;
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    // Check if tables exist
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('Existing tables:', result.rows.map(r => r.table_name));

    // For users table, show column information
    if (result.rows.some(r => r.table_name === 'users')) {
      const userColumns = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'users'
      `);
      console.log('\nUsers table structure:', userColumns.rows);
    }

  } catch (error) {
    console.error('Database check failed:', error);
  } finally {
    await pool.end();
  }
}

main();