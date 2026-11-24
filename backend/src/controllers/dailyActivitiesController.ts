import { Request, Response } from 'express'
import { pool } from '../config/db'

export async function getDailyActivities(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        id,
        TO_CHAR(activity_date, 'YYYY-MM-DD') AS activity_date,
        title,
        category,
        status,
        hours_worked,
        description,
        challenges,
        solutions,
        evidence,
        created_at,
        updated_at
      FROM daily_activities
      ORDER BY activity_date DESC, id DESC
    `)

    res.status(200).json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    })
  } catch (error) {
    console.error('Failed to fetch daily activities:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve daily activities',
    })
  }
}

export async function createDailyActivity(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      activity_date,
      title,
      category,
      status,
      hours_worked,
      description,
      challenges,
      solutions,
    } = req.body ?? {}

    // Validate required text fields
    if (
      typeof activity_date !== 'string' ||
      typeof title !== 'string' ||
      typeof category !== 'string' ||
      typeof description !== 'string' ||
      !title.trim() ||
      !category.trim() ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: 'Date, title, category and description are required',
      })
      return
    }

    // Validate the date
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(activity_date) ||
      Number.isNaN(Date.parse(activity_date)) ||
      new Date(activity_date).toISOString().slice(0, 10) !== activity_date
    ) {
      res.status(400).json({
        success: false,
        message: 'Date must be a valid YYYY-MM-DD date',
      })
      return
    }

    const validStatuses = ['Planned', 'In Progress', 'Completed']
    const activityStatus = status ?? 'Completed'

    if (!validStatuses.includes(activityStatus)) {
      res.status(400).json({
        success: false,
        message: 'Invalid activity status',
      })
      return
    }

    const hours = Number(hours_worked)

    if (
      hours_worked === null ||
      hours_worked === undefined ||
      hours_worked === '' ||
      !Number.isFinite(hours) ||
      hours < 0 ||
      hours > 24 ||
      Math.round(hours * 100) !== hours * 100
    ) {
      res.status(400).json({
        success: false,
        message: 'Hours worked must be between 0 and 24, with at most two decimal places',
      })
      return
    }

    if (title.trim().length > 200 || category.trim().length > 100) {
      res.status(400).json({
        success: false,
        message: 'Title or category exceeds the allowed length',
      })
      return
    }

    if (
      (challenges != null && typeof challenges !== 'string') ||
      (solutions != null && typeof solutions !== 'string')
    ) {
      res.status(400).json({
        success: false,
        message: 'Challenges and solutions must be text',
      })
      return
    }

    const result = await pool.query(
      `INSERT INTO daily_activities (
        activity_date,
        title,
        category,
        status,
        hours_worked,
        description,
        challenges,
        solutions
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING
        id,
        TO_CHAR(activity_date, 'YYYY-MM-DD') AS activity_date,
        title,
        category,
        status,
        hours_worked,
        description,
        challenges,
        solutions,
        evidence,
        created_at,
        updated_at`,
      [
        activity_date,
        title.trim(),
        category.trim(),
        activityStatus,
        hours,
        description.trim(),
        challenges?.trim() || null,
        solutions?.trim() || null,
      ]
    )

    res.status(201).json({
      success: true,
      message: 'Daily activity created successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Failed to create daily activity:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to create daily activity',
    })
  }
}


export async function updateDailyActivity(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id

    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid activity ID',
      })
      return
    }

    const {
      activity_date,
      title,
      category,
      status,
      hours_worked,
      description,
      challenges,
      solutions,
    } = req.body ?? {}

    // Require all main fields for a complete update
    if (
      typeof activity_date !== 'string' ||
      typeof title !== 'string' ||
      typeof category !== 'string' ||
      typeof description !== 'string' ||
      !title.trim() ||
      !category.trim() ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: 'Date, title, category and description are required',
      })
      return
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(activity_date) ||
      Number.isNaN(Date.parse(activity_date)) ||
      new Date(activity_date).toISOString().slice(0, 10) !== activity_date
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid activity date',
      })
      return
    }

    if (
      title.trim().length > 200 ||
      category.trim().length > 100
    ) {
      res.status(400).json({
        success: false,
        message: 'Title or category exceeds the allowed length',
      })
      return
    }

    const validStatuses = ['Planned', 'In Progress', 'Completed']

    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid activity status',
      })
      return
    }

    const hours = Number(hours_worked)

    if (
      hours_worked === null ||
      hours_worked === undefined ||
      hours_worked === '' ||
      !Number.isFinite(hours) ||
      hours < 0 ||
      hours > 24 ||
      Math.abs(hours * 100 - Math.round(hours * 100)) > 1e-8
    ) {
      res.status(400).json({
        success: false,
        message: 'Hours worked must be between 0 and 24 with up to two decimal places',
      })
      return
    }

    if (
      (challenges != null && typeof challenges !== 'string') ||
      (solutions != null && typeof solutions !== 'string')
    ) {
      res.status(400).json({
        success: false,
        message: 'Challenges and solutions must be text',
      })
      return
    }

    const result = await pool.query(
      `UPDATE daily_activities
       SET
         activity_date = $1,
         title = $2,
         category = $3,
         status = $4,
         hours_worked = $5,
         description = $6,
         challenges = $7,
         solutions = $8,
         updated_at = NOW()
       WHERE id = $9
       RETURNING
         id,
         TO_CHAR(activity_date, 'YYYY-MM-DD') AS activity_date,
         title,
         category,
         status,
         hours_worked,
         description,
         challenges,
         solutions,
         evidence,
         created_at,
         updated_at`,
      [
        activity_date,
        title.trim(),
        category.trim(),
        status,
        hours,
        description.trim(),
        challenges?.trim() || null,
        solutions?.trim() || null,
        id,
      ]
    )

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: 'Daily activity not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Daily activity updated successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Failed to update daily activity:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to update daily activity',
    })
  }
}


export async function deleteDailyActivity(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id

    // Validate activity ID
    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid activity ID',
      })
      return
    }

    // Delete the specified activity
    const result = await pool.query(
      `DELETE FROM daily_activities
       WHERE id = $1
       RETURNING id, title`,
      [id]
    )

    // Handle an activity that does not exist
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: 'Daily activity not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Daily activity deleted successfully',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Failed to delete daily activity:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to delete daily activity',
    })
  }
}