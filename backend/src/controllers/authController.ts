import type { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { pool } from '../config/db'

export async function adminLogin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { username, password } = req.body ?? {}

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: 'Username and password are required',
      })
      return
    }

    const result = await pool.query(
      `SELECT id, username, password_hash
       FROM admin_users
       WHERE username = $1`,
      [username.trim()]
    )

    const admin = result.rows[0]

    if (!admin) {
      res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      })
      return
    }

    const validPassword = await bcrypt.compare(
      password,
      admin.password_hash
    )

    if (!validPassword) {
      res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      })
      return
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error('JWT_SECRET is not configured')
    }

    const token = jwt.sign(
      {
        sub: String(admin.id),
        role: 'admin',
      },
      secret,
      {
        expiresIn: 60 * 60 * 8,
        algorithm: 'HS256',
      }
    )

    res.status(200).json({
      success: true,
      message: 'Administrator login successful',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    })
  } catch (error) {
    console.error('Administrator login failed:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to process administrator login',
    })
  }
}