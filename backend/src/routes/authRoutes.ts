import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { adminLogin } from '../controllers/authController'
import { requireAdmin } from '../middleware/requireAdmin'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
})

// Public administrator login
router.post('/login', loginLimiter, adminLogin)

// Protected administrator endpoint
router.get('/me', requireAdmin, (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authenticated administrator access confirmed',
  })
})

export default router