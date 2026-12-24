import { getClientId } from './storage.js'

export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message)
    this.fields = fields
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: { 'X-Client-Id': getClientId(), ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Could not reach the server. Check your connection.')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) throw new ApiError(data?.message ?? 'Something went wrong', data?.fields)
  return data
}

export const api = {
  weeks: (signal) => request('/weeks', { signal }),
  tasksInWeek: (weekStart, signal) => request(`/tasks?week=${weekStart}`, { signal }),
  search: (q, signal) => request(`/tasks?q=${encodeURIComponent(q)}`, { signal }),
  create: (task) => request('/tasks', { method: 'POST', body: task }),
  update: ({ id, ...changes }) => request(`/tasks/${id}`, { method: 'PATCH', body: changes }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
}
