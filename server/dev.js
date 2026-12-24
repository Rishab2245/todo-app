import { createApp } from './app.js'
import { connectDb } from './db.js'

if (!process.env.MONGODB_URI) {
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  const mongo = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongo.getUri()
  console.log('MONGODB_URI is empty, using an in-memory database (data is lost on restart)')
}

await connectDb()
const port = process.env.PORT || 4000
createApp().listen(port, () => console.log(`API ready on http://localhost:${port}/api`))
