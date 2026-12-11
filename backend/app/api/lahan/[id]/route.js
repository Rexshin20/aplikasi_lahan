import { isDbConfigured, query } from '../../../../db.js'
import { error, json, requireAuth, routeError } from '../../../../lib/http.js'
import demoStore from '../../../../lib/demo-store.js'
import { lahanFromBody } from '../../../../lib/validators.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function PUT(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const data = lahanFromBody(await request.json().catch(() => ({})))
  if (!data) {
    return error('Nama, pengelola, lokasi, pemilik, dan luas lahan wajib diisi dengan benar.', 400)
  }

  const id = Number((await params).id)

  if (!isDbConfigured) {
    const index = demoStore.lahan.findIndex((row) => row.id === id)
    if (index === -1) return error('Data lahan tidak ditemukan.', 404)
    if (data.komoditasId && !demoStore.komoditas.some((item) => item.id === data.komoditasId)) {
      return error('Pilih komoditas yang tersedia.', 400)
    }
    demoStore.lahan[index] = { id, ...data }
    return json(demoStore.lahan[index])
  }

  try {
    if (data.komoditasId) {
      const komoditas = await query('SELECT id FROM komoditas WHERE id = ?', [data.komoditasId])
      if (!komoditas.length) return error('Pilih komoditas yang tersedia.', 400)
    }

    const result = await query(
      'UPDATE lahan SET nama = ?, pengelola = ?, lokasi = ?, pemilik = ?, luas = ?, komoditas_id = ? WHERE id = ?',
      [data.nama, data.pengelola, data.lokasi, data.pemilik, data.luas, data.komoditasId, id],
    )
    if (!result.affectedRows) return error('Data lahan tidak ditemukan.', 404)
    return json({ id, ...data })
  } catch (err) {
    return routeError(err, 'Gagal memperbarui data lahan.')
  }
}

export async function DELETE(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)

  if (!isDbConfigured) {
    const index = demoStore.lahan.findIndex((row) => row.id === id)
    if (index === -1) return error('Data lahan tidak ditemukan.', 404)

    const terkait = demoStore.musimTanam.filter((row) => row.lahanId === id).length
    if (terkait > 0) {
      return error(
        `Lahan masih memiliki ${terkait} catatan musim tanam. Hapus catatan musim tanam terlebih dahulu.`,
        409,
      )
    }

    demoStore.lahan.splice(index, 1)
    return json({ ok: true })
  }

  try {
    const [terkait] = await query('SELECT COUNT(*) AS jumlah FROM musim_tanam WHERE lahan_id = ?', [id])
    if (Number(terkait.jumlah) > 0) {
      return error(
        `Lahan masih memiliki ${terkait.jumlah} catatan musim tanam. Hapus catatan musim tanam terlebih dahulu.`,
        409,
      )
    }

    const result = await query('DELETE FROM lahan WHERE id = ?', [id])
    if (!result.affectedRows) return error('Data lahan tidak ditemukan.', 404)
    return json({ ok: true })
  } catch (err) {
    return routeError(err, 'Gagal menghapus data lahan.')
  }
}
