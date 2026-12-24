import mongoose from 'mongoose'
import { weekStartOf } from '../shared/dates.js'

export const PRIORITIES = ['low', 'medium', 'high']
export const STATUSES = ['in_progress', 'completed']

const taskSchema = new mongoose.Schema(
  {
    ownerId: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, default: null },
    priority: { type: String, enum: [...PRIORITIES, null], default: null },
    status: { type: String, enum: STATUSES, default: 'in_progress' },
    // Monday of the task's week. Derived from `date` so weekly counts are one indexed query.
    weekStart: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        delete ret.ownerId
        return ret
      },
    },
  },
)

taskSchema.index({ ownerId: 1, weekStart: 1, date: 1, startTime: 1 })

taskSchema.pre('validate', function setWeekStart() {
  if (this.date) this.weekStart = weekStartOf(this.date)
})

export const Task = mongoose.model('Task', taskSchema)
