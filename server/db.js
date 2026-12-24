import mongoose from 'mongoose'

// Serverless functions are reused between requests, so keep one connection
// promise around instead of opening a new connection every time.
let connection = null

export function connectDb(uri = process.env.MONGODB_URI) {
  if (!uri) return Promise.reject(new Error('MONGODB_URI is not set'))
  if (!connection) {
    connection = mongoose
      .connect(uri, { dbName: 'todo_app', serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
      .catch((error) => {
        connection = null // let the next request try again
        throw error
      })
  }
  return connection
}
