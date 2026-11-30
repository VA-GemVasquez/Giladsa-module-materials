const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('FATAL: DATABASE_URL environment variable is missing. Check server/.env or Vercel environment settings.');
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === 'production';
const requiresSsl =
  isProduction ||
  connectionString.includes('supabase.co') ||
  connectionString.includes('pooler.supabase.com') ||
  connectionString.includes('sslmode=require');

const pool = new Pool({
  connectionString,
  max: 3, // Keep pool small for Vercel serverless + Supavisor transaction pooler
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: requiresSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

/**
 * Execute a parameterized SQL query using the connection pool.
 * @param {string} text - Parameterized SQL string ($1, $2, ...)
 * @param {Array} params - Query parameter values
 */
const query = (text, params) => pool.query(text, params);

/**
 * Acquire a client from the pool for multi-statement transactions.
 */
const getClient = () => pool.connect();

/**
 * Verify database connectivity on startup or diagnostic check.
 */
const testConnection = async () => {
  const result = await pool.query('SELECT NOW() AS connected_at');
  return result.rows[0];
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection,
};
