import 'dotenv/config'
import bcrypt from 'bcrypt'
import { pool } from '../src/config/db'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

async function main() {
  const rl = createInterface({
    input: stdin,
    output: stdout,
  })

  try {
    const username = (await rl.question('Admin username: ')).trim()
    const password = await rl.question('Admin password: ')

    if (!/^[a-zA-Z0-9_.-]{3,100}$/.test(username)) {
      throw new Error(
        'Username must be 3-100 characters using letters, numbers, _, . or -.'
      )
    }

    if (password.length < 12) {
      throw new Error('Password must contain at least 12 characters.')
    }

    const existing = await pool.query(
      'SELECT id FROM admin_users WHERE username = $1',
      [username]
    )

    if (existing.rowCount !== 0) {
      throw new Error('Administrator username already exists.')
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await pool.query(
      `INSERT INTO admin_users (username, password_hash)
       VALUES ($1, $2)`,
      [username, passwordHash]
    )

    console.log('Administrator account created successfully.')
  } finally {
    rl.close()
    await pool.end()
  }
}

main().catch((error) => {
  console.error('Administrator setup failed:', error.message)
  process.exitCode = 1
})