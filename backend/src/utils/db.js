const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const query = (text, params) => pool.query(text, params);

const testConnection = async () => {
  const client = await pool.connect();
  client.release();
  return true;
};

module.exports = {
  pool,
  query,
  testConnection,
};
