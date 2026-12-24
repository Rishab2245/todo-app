import { ZodError } from 'zod'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    const fields = {}
    for (const issue of error.issues) fields[issue.path.join('.')] ??= issue.message
    return res.status(400).json({ message: 'Please check the highlighted fields', fields })
  }
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  res.status(status).json({ message: status >= 500 ? 'Something went wrong' : error.message })
}
