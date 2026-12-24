import express from 'express'
import { connectDb } from './db.js'
import { errorHandler, HttpError } from './errors.js'
import { taskRoutes } from './task.routes.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// There is no login in the brief. Each browser generates an id and sends it with
// every request, so visitors to the live site get their own list.
function requireOwner(req, _res, next) {
  const id = req.get('X-Client-Id') ?? ''
  if (!UUID.test(id)) throw new HttpError(400, 'Missing or invalid X-Client-Id header')
  req.ownerId = id
  next()
}

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '20kb' }))

  const api = express.Router()
  api.use(async (_req, _res, next) => {
    await connectDb()
    next()
  })
  api.get('/health', (_req, res) => res.json({ ok: true }))
  api.use(requireOwner, taskRoutes)
  api.use(() => {
    throw new HttpError(404, 'Not found')
  })

  // Netlify may pass either the public path or the function path
  app.use(['/api', '/.netlify/functions/api'], api)
  app.use(errorHandler)
  return app
}
