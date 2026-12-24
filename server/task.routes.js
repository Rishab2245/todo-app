import { Router } from 'express'
import mongoose from 'mongoose'
import { weekStartOf } from '../shared/dates.js'
import { HttpError } from './errors.js'
import { Task } from './task.model.js'
import { listQuery, taskInput } from './task.schema.js'

export const taskRoutes = Router()

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function findTask(req) {
  const { id } = req.params
  const task = mongoose.isValidObjectId(id) ? await Task.findOne({ _id: id, ownerId: req.ownerId }) : null
  if (!task) throw new HttpError(404, 'Task not found')
  return task
}

// Open and completed counts for every week that has tasks.
taskRoutes.get('/weeks', async (req, res) => {
  const weeks = await Task.aggregate([
    { $match: { ownerId: req.ownerId } },
    {
      $group: {
        _id: '$weekStart',
        open: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 0, 1] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, weekStart: '$_id', open: 1, completed: 1 } },
  ])
  res.json(weeks)
})

// ?week= any date inside the week, ?q= keyword in title or description
taskRoutes.get('/tasks', async (req, res) => {
  const { week, q } = listQuery.parse(req.query)
  const filter = { ownerId: req.ownerId }
  if (week) filter.weekStart = weekStartOf(week)
  if (q) {
    const match = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ title: match }, { description: match }]
  }
  res.json(await Task.find(filter).sort({ date: 1, startTime: 1, _id: 1 }).limit(500))
})

taskRoutes.get('/tasks/:id', async (req, res) => {
  res.json(await findTask(req))
})

taskRoutes.post('/tasks', async (req, res) => {
  const task = await Task.create({ ...taskInput.parse(req.body ?? {}), ownerId: req.ownerId })
  res.status(201).json(task)
})

// Partial update. The merged result is validated, so changing only the start
// time still gets checked against the stored end time.
taskRoutes.patch('/tasks/:id', async (req, res) => {
  const task = await findTask(req)
  task.set(taskInput.parse({ ...task.toJSON(), ...req.body }))
  res.json(await task.save())
})

taskRoutes.delete('/tasks/:id', async (req, res) => {
  const task = await findTask(req)
  await task.deleteOne()
  res.status(204).end()
})
