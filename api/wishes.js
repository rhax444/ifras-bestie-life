// Vercel serverless function: POST /api/wishes
import { handleWishes } from '../server/wishes.js'

export default async function handler(req, res) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress
  const { status, body } = await handleWishes({ method: req.method, body: req.body, env: process.env, ip })
  res.setHeader('Cache-Control', 'no-store')
  res.status(status).json(body)
}
