import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { handler } from '../netlify/functions/api.js'
import { createApp } from '../server/app.js'

const ME = '11111111-1111-4111-8111-111111111111'
const OTHER = '22222222-2222-4222-8222-222222222222'
const app = createApp()
let mongo

const call = (method, path, body, owner = ME) => request(app)[method](`/api${path}`).set('X-Client-Id', owner).send(body)
const base = { title: 'Buy cat food', date: '2026-12-24', startTime: '10:00' }
const create = async (extra) => (await call('post', '/tasks', { ...base, ...extra })).body

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongo.getUri()
})
beforeEach(async () => {
  await call('get', '/health')
  await mongoose.connection.db.dropDatabase()
})
afterAll(async () => {
  await mongoose.disconnect()
  await mongo?.stop()
})

describe('tasks', () => {
  it('creates a task with defaults', async () => {
    const res = await call('post', '/tasks', base)
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ ...base, status: 'in_progress', priority: null, weekStart: '2026-12-21' })
    expect(res.body.ownerId).toBeUndefined()
  })

  it('requires a title, date and time', async () => {
    const res = await call('post', '/tasks', { title: '  ' })
    expect(res.status).toBe(400)
    expect(Object.keys(res.body.fields).sort()).toEqual(['date', 'startTime', 'title'])
  })

  it('checks a partial update against the stored values', async () => {
    const task = await create({ endTime: '11:00' })
    const bad = await call('patch', `/tasks/${task.id}`, { startTime: '12:00' })
    expect(bad.status).toBe(400)
    expect(bad.body.fields.endTime).toBeTruthy()
    const moved = await call('patch', `/tasks/${task.id}`, { date: '2026-12-28', priority: 'high' })
    expect(moved.body).toMatchObject({ weekStart: '2026-12-28', priority: 'high', title: base.title })
  })

  it('deletes a task', async () => {
    const task = await create()
    expect((await call('delete', `/tasks/${task.id}`)).status).toBe(204)
    expect((await call('get', `/tasks/${task.id}`)).status).toBe(404)
    expect((await call('delete', '/tasks/not-an-id')).status).toBe(404)
  })

  it('searches title and description, treating symbols literally', async () => {
    await create({ title: 'Pay rent (100%)' })
    await create({ title: 'Call', description: 'ask about RENT' })
    await create()
    expect((await call('get', '/tasks?q=rent')).body).toHaveLength(2)
    expect((await call('get', '/tasks?q=(100%25)')).body).toHaveLength(1)
    expect((await call('get', '/tasks?q=.*')).body).toHaveLength(0)
  })

  it('counts open and completed tasks per week', async () => {
    const task = await create({ date: '2026-12-27' })
    await create({ date: '2026-12-21' })
    await create({ date: '2026-12-28' })
    await call('patch', `/tasks/${task.id}`, { status: 'completed' })
    expect((await call('get', '/weeks')).body).toEqual([
      { weekStart: '2026-12-21', open: 1, completed: 1 },
      { weekStart: '2026-12-28', open: 1, completed: 0 },
    ])
    expect((await call('get', '/tasks?week=2026-12-23')).body).toHaveLength(2)
  })

  it('keeps each visitor to their own tasks', async () => {
    const task = await create()
    expect((await call('get', '/tasks', undefined, OTHER)).body).toEqual([])
    expect((await call('patch', `/tasks/${task.id}`, { title: 'x' }, OTHER)).status).toBe(404)
    expect((await call('delete', `/tasks/${task.id}`, undefined, OTHER)).status).toBe(404)
    expect((await request(app).get('/api/tasks')).status).toBe(400)
  })
})

describe('netlify function', () => {
  const invoke = (path, method = 'GET', body) =>
    handler(
      {
        httpMethod: method,
        path,
        headers: { 'x-client-id': ME, 'content-type': 'application/json' },
        queryStringParameters: {},
        body: body && JSON.stringify(body),
        isBase64Encoded: false,
      },
      {},
    )

  it('serves both the public and the function path', async () => {
    const created = await invoke('/api/tasks', 'POST', base)
    expect(created.statusCode).toBe(201)
    const listed = await invoke('/.netlify/functions/api/tasks')
    expect(JSON.parse(listed.body)).toHaveLength(1)
  })
})
