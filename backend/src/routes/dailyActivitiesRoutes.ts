import { Router } from 'express'
import {
  getDailyActivities,
  createDailyActivity,
  updateDailyActivity,
  deleteDailyActivity,
} from '../controllers/dailyActivitiesController'

import { requireAdmin } from '../middleware/requireAdmin'

const router = Router()

// Public: anyone can view internship activities
router.get('/', getDailyActivities)

// Protected: administrator access required
router.post('/', requireAdmin, createDailyActivity)
router.put('/:id', requireAdmin, updateDailyActivity)
router.delete('/:id', requireAdmin, deleteDailyActivity)

export default router