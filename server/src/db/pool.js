import pg from 'pg';
import 'dotenv/config';

const hostedDatabase = process.env.DATABASE_URL?.includes('sslmode=require');
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ...(hostedDatabase ? { ssl: { rejectUnauthorized: false } } : {})
});

export async function activeConfig() {
  const { rows } = await pool.query('SELECT * FROM configs WHERE is_active = true LIMIT 1');
  if (!rows[0]) throw new Error('No active configuration exists. Run the seed command.');
  return rows[0];
}
