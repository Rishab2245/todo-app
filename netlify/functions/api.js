import serverless from 'serverless-http'
import { createApp } from '../../server/app.js'

const handle = serverless(createApp())

export const handler = (event, context) => {
  // don't wait for the open MongoDB connection before returning the response
  context.callbackWaitsForEmptyEventLoop = false
  return handle(event, context)
}
