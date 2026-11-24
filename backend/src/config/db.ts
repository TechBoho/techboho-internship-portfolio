import 'dotenv/config'
import { Pool } from 'pg'

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true'
    ? { rejectUnauthorized: true }
    : false,
})

export async function checkDatabaseConnection() {
  const result = await pool.query('SELECT NOW() AS current_time')
  return result.rows[0]
}