import { drizzle } from "drizzle-orm/node-postgres";
import pkg from 'pg';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables from .env file
dotenv.config();

const { Pool } = pkg;

const main = async () => {
  // Get the database URL from environment variables
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not set');
  }

  // Create a connection pool
  const pool = new Pool({ connectionString });

  try {
    console.log('Reading SQL script...');
    const sqlScript = fs.readFileSync(path.join(process.cwd(), 'scripts', 'reset-schema.sql'), 'utf8');
    
    console.log('Executing SQL script...');
    await pool.query(sqlScript);
    
    console.log('Schema reset completed successfully');
  } catch (error) {
    console.error('Schema reset failed:', error);
  } finally {
    await pool.end();
  }
};

main().catch(console.error);