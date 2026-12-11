import { isDbConfigured, query } from '../../../../db.js'
import { error, json, requireAuth, routeError } from '../../../../lib/http.js'
import demoStore from '../../../../lib/demo-store.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function PUT(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)
  const body = await request.json().catch(() => ({}))
  const nama = String(body?.nama || '').trim()
  if (!nama) return error('Nama komoditas wajib diisi.', 400)

  if (!isDbConfigured) {
    const index = demoStore.komoditas.findIndex((item) => item.id === id)
    if (index < 0) return error('Komoditas tidak ditemukan.', 404)
    demoStore.komoditas[index] = { id, nama }
    return json(demoStore.komoditas[index])
  }

  try {
    const result = await query('UPDATE komoditas SET nama = ? WHERE id = ?', [nama, id])
    if (!result.affectedRows) return error('Komoditas tidak ditemukan.', 404)
    return json({ id, nama })
  } catch (err) {
    return error(
      err.code === 'ER_DUP_ENTRY' ? 'Komoditas tersebut sudah ada.' : 'Gagal memperbarui komoditas.',
      err.code === 'ER_DUP_ENTRY' ? 400 : 500,
      err.code === 'ER_DUP_ENTRY' ? undefined : err.message,
    )
  }
}

export async function DELETE(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)

  if (!isDbConfigured) {
    if (!demoStore.komoditas.some((item) => item.id === id)) {
      return error('Komoditas tidak ditemukan.', 404)
    }
    demoStore.komoditas = demoStore.komoditas.filter((item) => item.id !== id)
    demoStore.lahan = demoStore.lahan.map((lahan) =>
      lahan.komoditasId === id ? { ...lahan, komoditasId: null, komoditas: '' } : lahan,
    )
    return json({ ok: true })
  }

  try {
    await query('UPDATE lahan SET komoditas_id = NULL WHERE komoditas_id = ?', [id])
    const result = await query('DELETE FROM komoditas WHERE id = ?', [id])
    if (!result.affectedRows) return error('Komoditas tidak ditemukan.', 404)
    return json({ ok: true })
  } catch (err) {
    return routeError(err, 'Gagal menghapus komoditas.')
  }
}
