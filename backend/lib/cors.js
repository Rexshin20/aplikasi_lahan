const allowedOrigin = process.env.FRONTEND_ORIGIN

export function corsHeaders(request) {
  const origin = request?.headers?.get('origin') || ''
  const allowOrigin = allowedOrigin || origin || '*'

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

export function preflight(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

export function withCors(response, request) {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(corsHeaders(request))) {
    headers.set(key, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
