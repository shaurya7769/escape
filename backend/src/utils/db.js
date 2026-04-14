const { Pool } = require('pg');
const dns = require('dns');
dns.setDefaultResultOrder('ipv6first');

// ============================================
// FAIL-FAST: Require DATABASE_URL in production
// ============================================
if (!process.env.DATABASE_URL) {
  console.error('\n❌ FATAL: DATABASE_URL environment variable is not set.');
  console.error('   Set it in your .env file or hosting provider.\n');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Log pool errors globally
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

/**
 * Execute a SQL query against the real database
 * @param {string} text - SQL query text
 * @param {Array} params - Query parameters
 * @returns {Promise<import('pg').QueryResult>}
 */
const query = async (text, params) => {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;

  if (process.env.NODE_ENV === 'development') {
    console.log(`[DB] ${text.trim().substring(0, 60)}... (${duration}ms, ${result.rowCount} rows)`);
  }

  return result;
};

/**
 * Get a client from the pool for transactions
 * @returns {Promise<import('pg').PoolClient>}
 */
const getClient = async () => {
  return pool.connect();
};

/**
 * Test the database connection
 * @returns {Promise<boolean>}
 */
const testConnection = async () => {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
};

module.exports = {
  query,
  getClient,
  testConnection,
  pool,
};
