import { NextResponse } from 'next/server'
import { preflight, withCors } from './lib/cors.js'

export function middleware(request) {
  if (request.method === 'OPTIONS') return preflight(request)

  const response = NextResponse.next()
  return withCors(response, request)
}

export const config = {
  matcher: '/api/:path*',
}
