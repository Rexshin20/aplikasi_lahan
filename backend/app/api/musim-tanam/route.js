import { isDbConfigured } from '../../../db.js'
import { error, json, requireAuth, routeError } from '../../../lib/http.js'
import { createMusim, listMusim } from '../../../lib/musim-service.js'
import { useDatabase } from '../../../lib/runtime.js'

export async function GET(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  try {
    return json(await listMusim(isDbConfigured))
  } catch (err) {
    return routeError(err, 'Gagal memuat catatan musim tanam.')
  }
}

export async function POST(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const result = await createMusim(isDbConfigured, await request.json().catch(() => ({})))
  if (result.error) {
    return error(result.error, result.status, result.detail)
  }
  return json(result.data, result.status)
}
