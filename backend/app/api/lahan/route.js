import { isDbConfigured, query } from '../../../db.js'
import { error, json, requireAuth, routeError } from '../../../lib/http.js'
import demoStore from '../../../lib/demo-store.js'
import { lahanFromBody } from '../../../lib/validators.js'
import { useDatabase } from '../../../lib/runtime.js'

export async function GET(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  if (!isDbConfigured) {
    return json(
      demoStore.lahan.map((lahan) => ({
        ...lahan,
        komoditas: demoStore.komoditas.find((item) => item.id === lahan.komoditasId)?.nama || '',
      })),
    )
  }

  try {
    return json(
      await query(
        `SELECT l.id, l.nama, l.pengelola, l.lokasi, l.pemilik, l.luas,
                l.komoditas_id AS komoditasId, COALESCE(k.nama, '') AS komoditas
         FROM lahan l LEFT JOIN komoditas k ON k.id = l.komoditas_id
         ORDER BY l.id DESC`,
      ),
    )
  } catch (err) {
    return routeError(err, 'Gagal memuat data lahan.')
  }
}

export async function POST(request) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const data = lahanFromBody(await request.json().catch(() => ({})))
  if (!data) {
    return error('Nama, pengelola, lokasi, pemilik, dan luas lahan wajib diisi dengan benar.', 400)
  }

  if (!isDbConfigured) {
    if (data.komoditasId && !demoStore.komoditas.some((item) => item.id === data.komoditasId)) {
      return error('Pilih komoditas yang tersedia.', 400)
    }
    const item = { id: Math.max(0, ...demoStore.lahan.map((row) => row.id)) + 1, ...data }
    demoStore.lahan.push(item)
    return json(item, 201)
  }

  try {
    if (data.komoditasId) {
      const komoditas = await query('SELECT id FROM komoditas WHERE id = ?', [data.komoditasId])
      if (!komoditas.length) return error('Pilih komoditas yang tersedia.', 400)
    }

    const result = await query(
      'INSERT INTO lahan (nama, pengelola, lokasi, pemilik, luas, komoditas_id) VALUES (?, ?, ?, ?, ?, ?)',
      [data.nama, data.pengelola, data.lokasi, data.pemilik, data.luas, data.komoditasId],
    )
    return json({ id: result.insertId, ...data }, 201)
  } catch (err) {
    return routeError(err, 'Gagal menyimpan data lahan.')
  }
}
