import type { RequestHandler } from 'express'
import jwt, { type JwtPayload } from 'jsonwebtoken'

export const requireAdmin: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required',
    })
    return
  }

  const token = authorization.slice(7).trim()

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required',
    })
    return
  }

  const secret = process.env.JWT_SECRET

  if (!secret) {
    console.error('JWT_SECRET is not configured')

    res.status(500).json({
      success: false,
      message: 'Authentication configuration unavailable',
    })
    return
  }

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    }) as JwtPayload

    if (
      decoded.role !== 'admin' ||
      typeof decoded.sub !== 'string' ||
      !/^\d+$/.test(decoded.sub)
    ) {
      res.status(403).json({
        success: false,
        message: 'Administrator access required',
      })
      return
    }

    next()
  } catch {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    })
  }
}