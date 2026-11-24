import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { checkDatabaseConnection } from './config/db'
import dailyActivitiesRoutes from './routes/dailyActivitiesRoutes'
import authRoutes from './routes/authRoutes'

const app = express()

// Security middleware
app.use(helmet())

// Allow requests from the React frontend
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
  ],
}))

// Parse incoming JSON
app.use(express.json({ limit: '1mb' }))

// API rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
}))

// Check whether the Express API is running
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'TechBoho Portfolio API is running',
  })
})

// Check whether PostgreSQL is connected
app.get('/api/db-health', async (_req, res) => {
  try {
    const result = await checkDatabaseConnection()

    res.status(200).json({
      success: true,
      message: 'PostgreSQL database connected successfully',
      database: 'techboho_portfolio',
      timestamp: result.current_time,
    })
  } catch (error) {
    console.error('Database health check failed:', error)

    res.status(503).json({
      success: false,
      message: 'Database connection unavailable',
    })
  }
})

app.use('/api/daily-activities', dailyActivitiesRoutes)
app.use('/api/admin', authRoutes)

// Centralized error handler
app.use((
  err: Error,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error(err)

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  })
})

export default app