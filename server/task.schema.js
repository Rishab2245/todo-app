import { z } from 'zod'
import { isValidDate } from '../shared/dates.js'
import { PRIORITIES, STATUSES } from './task.model.js'

const time = (message) => z.string({ error: message }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, message)

export const taskInput = z
  .object({
    title: z.string({ error: 'Title is required' }).trim().min(1, 'Title is required').max(120, 'Title is too long'),
    description: z.string().trim().max(1000, 'Description is too long').default(''),
    date: z.string({ error: 'Date is required' }).refine(isValidDate, 'Pick a valid date'),
    startTime: time('Start time is required'),
    endTime: time('Pick a valid end time').nullable().default(null),
    priority: z.enum(PRIORITIES).nullable().default(null),
    status: z.enum(STATUSES).default('in_progress'),
  })
  .refine((task) => !task.endTime || task.endTime > task.startTime, {
    path: ['endTime'],
    message: 'End time must be after the start time',
  })

export const listQuery = z.object({
  week: z.string().refine(isValidDate, 'week must be a YYYY-MM-DD date').optional(),
  q: z.string().trim().max(100).optional(),
})
