import { isDbConfigured } from '../../../db.js'
import { json } from '../../../lib/http.js'
import { useDatabase } from '../../../lib/runtime.js'

export const dynamic = 'force-dynamic'

export async function GET() {
  await useDatabase()
  return json({
    ok: true,
    backend: 'next.js',
    database: isDbConfigured ? 'terkonfigurasi' : 'mode demo',
  })
}
