import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

export function json(data, status = 200) {
  return NextResponse.json(data, { status })
}

export function error(message, status = 500, detail = undefined) {
  return json({ message, ...(detail ? { detail } : {}) }, status)
}

export function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '7d',
  })
}

export function verifyToken(request) {
  const header = request.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return null

  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

export function requireAuth(request) {
  const user = verifyToken(request)
  if (!user) return { response: error('Belum masuk. Silakan masuk terlebih dahulu.', 401) }
  return { user }
}

export function routeError(err, message) {
  return error(message, 500, err?.message || 'Unknown error')
}
