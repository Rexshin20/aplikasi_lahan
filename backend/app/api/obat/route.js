import { isDbConfigured, query } from '../../../db.js'
import { error, json, requireAuth, routeError } from '../../../lib/http.js'
import demoStore from '../../../lib/demo-store.js'
import { obatFromBody } from '../../../lib/validators.js'
import { useDatabase } from '../../../lib/runtime.js'

export async function GET(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  if (!isDbConfigured) return json(demoStore.obat)

  try {
    return json(
      await query('SELECT id, nama, berat_bersih AS beratBersih FROM obat ORDER BY id DESC'),
    )
  } catch (err) {
    return routeError(err, 'Gagal memuat data obat/saprotan.')
  }
}

export async function POST(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const data = obatFromBody(await request.json().catch(() => ({})))
  if (!data) return error('Nama obat/saprotan dan berat bersih wajib diisi.', 400)

  if (!isDbConfigured) {
    const item = { id: Math.max(0, ...demoStore.obat.map((row) => row.id)) + 1, ...data }
    demoStore.obat.push(item)
    return json(item, 201)
  }

  try {
    const result = await query('INSERT INTO obat (nama, berat_bersih) VALUES (?, ?)', [
      data.nama,
      data.beratBersih,
    ])
    return json({ id: result.insertId, ...data }, 201)
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return error('Nama obat/saprotan ini sudah terdaftar.', 400)
    }
    return routeError(err, 'Gagal menyimpan data obat/saprotan.')
  }
}
