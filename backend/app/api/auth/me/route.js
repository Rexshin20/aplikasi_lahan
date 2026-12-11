import { error, json, requireAuth } from '../../../../lib/http.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function GET(request) {
  await useDatabase()
  const { user, response } = requireAuth(request)
  if (response) return error('Sesi berakhir. Silakan masuk kembali.', 401)
  return json({ user })
}
