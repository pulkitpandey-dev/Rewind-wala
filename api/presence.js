export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed' })
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return response.status(503).json({ error: 'Live count is not configured' })
  const id = request.body?.id
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return response.status(400).json({ error: 'Invalid session' })
  const now = Date.now()
  const key = 'rewind-wala:presence'
  const commands = [
    ['ZREMRANGEBYSCORE', key, '-inf', now - 45000],
    ['ZADD', key, now, id],
    ['EXPIRE', key, 120],
    ['ZCARD', key],
  ]
  try {
    const result = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
    })
    if (!result.ok) throw new Error('Redis unavailable')
    const data = await result.json()
    const count = data[3]?.result
    if (!Number.isInteger(count)) throw new Error('Invalid count')
    response.setHeader('Cache-Control', 'no-store')
    return response.status(200).json({ count })
  } catch {
    return response.status(503).json({ error: 'Live count unavailable' })
  }
}
