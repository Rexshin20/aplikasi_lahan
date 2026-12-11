import { isDbConfigured, query } from '../../../../db.js'
import { error, json, requireAuth, routeError } from '../../../../lib/http.js'
import demoStore from '../../../../lib/demo-store.js'
import { obatFromBody } from '../../../../lib/validators.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function PUT(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const data = obatFromBody(await request.json().catch(() => ({})))
  if (!data) return error('Nama obat/saprotan dan berat bersih wajib diisi.', 400)

  const id = Number((await params).id)

  if (!isDbConfigured) {
    const index = demoStore.obat.findIndex((row) => row.id === id)
    if (index === -1) return error('Data obat/saprotan tidak ditemukan.', 404)
    demoStore.obat[index] = { id, ...data }
    return json(demoStore.obat[index])
  }

  try {
    const result = await query('UPDATE obat SET nama = ?, berat_bersih = ? WHERE id = ?', [
      data.nama,
      data.beratBersih,
      id,
    ])
    if (!result.affectedRows) return error('Data obat/saprotan tidak ditemukan.', 404)
    return json({ id, ...data })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return error('Nama obat/saprotan ini sudah terdaftar.', 400)
    }
    return routeError(err, 'Gagal memperbarui data obat/saprotan.')
  }
}

export async function DELETE(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)

  if (!isDbConfigured) {
    const index = demoStore.obat.findIndex((row) => row.id === id)
    if (index === -1) return error('Data obat/saprotan tidak ditemukan.', 404)
    demoStore.obat.splice(index, 1)
    return json({ ok: true })
  }

  try {
    const result = await query('DELETE FROM obat WHERE id = ?', [id])
    if (!result.affectedRows) return error('Data obat/saprotan tidak ditemukan.', 404)
    return json({ ok: true })
  } catch (err) {
    return routeError(err, 'Gagal menghapus data obat/saprotan.')
  }
}
