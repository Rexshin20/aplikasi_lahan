import { isDbConfigured, query } from '../../../db.js'
import { error, json, requireAuth, routeError } from '../../../lib/http.js'
import demoStore from '../../../lib/demo-store.js'
import { useDatabase } from '../../../lib/runtime.js'

export async function GET(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  if (!isDbConfigured) return json(demoStore.komoditas)

  try {
    return json(await query('SELECT id, nama FROM komoditas ORDER BY nama ASC'))
  } catch (err) {
    return routeError(err, 'Gagal memuat master komoditas.')
  }
}

export async function POST(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const body = await request.json().catch(() => ({}))
  const nama = String(body?.nama || '').trim()
  if (!nama) return error('Nama komoditas wajib diisi.', 400)

  if (!isDbConfigured) {
    if (demoStore.komoditas.some((item) => item.nama.toLowerCase() === nama.toLowerCase())) {
      return error('Komoditas tersebut sudah ada.', 400)
    }
    const item = {
      id: Math.max(0, ...demoStore.komoditas.map((row) => row.id)) + 1,
      nama,
    }
    demoStore.komoditas.push(item)
    return json(item, 201)
  }

  try {
    const result = await query('INSERT INTO komoditas (nama) VALUES (?)', [nama])
    return json({ id: result.insertId, nama }, 201)
  } catch (err) {
    return error(
      err.code === 'ER_DUP_ENTRY' ? 'Komoditas tersebut sudah ada.' : 'Gagal menyimpan komoditas.',
      err.code === 'ER_DUP_ENTRY' ? 400 : 500,
      err.code === 'ER_DUP_ENTRY' ? undefined : err.message,
    )
  }
}
