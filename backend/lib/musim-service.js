import { query, transaction } from '../db.js'
import demoStore from './demo-store.js'
import { musimTanamFromBody } from './validators.js'

export const emptyDetails = () => ({
  modals: [],
  biayaAdmin: [],
  biayaSewaLahan: [],
  sisaUangDitabungan: [],
  pekerja: [],
  biayaSaprotan: [],
  biayaOperasional: [],
  hasilPanen: [],
  ujroh: [],
  pelunasan: [],
  bisarohZakat: [],
})

const jenisRincian = [
  ['modal', 'modals'],
  ['biaya_admin', 'biayaAdmin'],
  ['biaya_sewa_lahan', 'biayaSewaLahan'],
  ['sisa_uang_ditabungan', 'sisaUangDitabungan'],
  ['biaya_operasional', 'biayaOperasional'],
  ['hasil_panen', 'hasilPanen'],
  ['ujroh', 'ujroh'],
  ['pelunasan', 'pelunasan'],
  ['bisaroh_zakat', 'bisarohZakat'],
]

export async function musimTanamWithDetails(rows) {
  if (!rows.length) return rows.map((row) => ({ ...row, ...emptyDetails() }))

  const ids = rows.map((row) => row.id)
  const placeholders = ids.map(() => '?').join(',')
  const [rincianRows, pekerjaRows, saprotanRows] = await Promise.all([
    query(
      `SELECT id, musim_tanam_id AS musimTanamId, jenis,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, rincian, nominal
       FROM musim_tanam_rincian WHERE musim_tanam_id IN (${placeholders}) ORDER BY id`,
      ids,
    ),
    query(
      `SELECT id, musim_tanam_id AS musimTanamId,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal, kegiatan,
              jumlah_tenaga_kerja AS jumlahTenagaKerja, upah_pekerja AS upahPekerja,
              jumlah_upah AS jumlahUpah
       FROM musim_tanam_pekerja WHERE musim_tanam_id IN (${placeholders}) ORDER BY id`,
      ids,
    ),
    query(
      `SELECT id, musim_tanam_id AS musimTanamId,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              nama_obat_alat AS namaObatAlat, jumlah, harga, total, keterangan, toko
       FROM musim_tanam_saprotan WHERE musim_tanam_id IN (${placeholders}) ORDER BY id`,
      ids,
    ),
  ])

  const grouped = new Map()

  for (const row of rincianRows) {
    const groups = grouped.get(row.musimTanamId) || emptyDetails()
    const key =
      jenisRincian.find(([jenis]) => jenis === row.jenis)?.[1] ??
      (row.jenis === 'ujroh_pelunasan' ? 'ujroh' : null)
    if (key) {
      groups[key].push({
        id: row.id,
        tanggal: row.tanggal,
        rincian: row.rincian,
        nominal: Number(row.nominal),
      })
    }
    grouped.set(row.musimTanamId, groups)
  }

  for (const row of pekerjaRows) {
    const groups = grouped.get(row.musimTanamId) || emptyDetails()
    groups.pekerja.push({
      id: row.id,
      tanggal: row.tanggal,
      kegiatan: row.kegiatan,
      jumlahTenagaKerja: Number(row.jumlahTenagaKerja),
      upahPekerja: Number(row.upahPekerja),
      jumlahUpah: Number(row.jumlahUpah),
    })
    grouped.set(row.musimTanamId, groups)
  }

  for (const row of saprotanRows) {
    const groups = grouped.get(row.musimTanamId) || emptyDetails()
    groups.biayaSaprotan.push({
      id: row.id,
      tanggal: row.tanggal,
      namaObatAlat: row.namaObatAlat,
      jumlah: Number(row.jumlah),
      harga: Number(row.harga),
      total: Number(row.total),
      keterangan: row.keterangan || '',
      toko: row.toko || '',
    })
    grouped.set(row.musimTanamId, groups)
  }

  return rows.map((row) => ({ ...row, ...(grouped.get(row.id) || emptyDetails()) }))
}

async function saveDetails(connection, musimTanamId, data) {
  const saved = emptyDetails()

  for (const [jenis, key] of jenisRincian) {
    for (const row of data[key]) {
      const [result] = await connection.query(
        `INSERT INTO musim_tanam_rincian (musim_tanam_id, jenis, tanggal, rincian, nominal)
         VALUES (?, ?, ?, ?, ?)`,
        [musimTanamId, jenis, row.tanggal, row.rincian, row.nominal],
      )
      saved[key].push({ ...row, id: result.insertId })
    }
  }

  for (const row of data.pekerja) {
    const [result] = await connection.query(
      `INSERT INTO musim_tanam_pekerja
       (musim_tanam_id, tanggal, kegiatan, jumlah_tenaga_kerja, upah_pekerja, jumlah_upah)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [musimTanamId, row.tanggal, row.kegiatan, row.jumlahTenagaKerja, row.upahPekerja, row.jumlahUpah],
    )
    saved.pekerja.push({ ...row, id: result.insertId })
  }

  for (const row of data.biayaSaprotan) {
    const [result] = await connection.query(
      `INSERT INTO musim_tanam_saprotan
       (musim_tanam_id, tanggal, nama_obat_alat, jumlah, harga, total, keterangan, toko)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [musimTanamId, row.tanggal, row.namaObatAlat, row.jumlah, row.harga, row.total, row.keterangan, row.toko],
    )
    saved.biayaSaprotan.push({ ...row, id: result.insertId })
  }

  return saved
}

function withDemoDetailIds(data) {
  const saved = emptyDetails()

  for (const [, key] of jenisRincian) {
    saved[key] = data[key].map((row) => ({ ...row, id: row.id || demoStore.nextRincianId++ }))
  }
  saved.pekerja = data.pekerja.map((row) => ({ ...row, id: row.id || demoStore.nextPekerjaId++ }))
  saved.biayaSaprotan = data.biayaSaprotan.map((row) => ({
    ...row,
    id: row.id || demoStore.nextSaprotanId++,
  }))

  return saved
}

export function demoMusimWithNama(row) {
  const lahan = demoStore.lahan.find((item) => item.id === row.lahanId)
  return { ...row, namaLahan: lahan?.nama || '-', komoditas: lahan?.komoditas || '' }
}

export async function listMusim(isDbConfigured) {
  if (!isDbConfigured) return demoStore.musimTanam.map(demoMusimWithNama)

  const rows = await query(
    `SELECT m.id, m.lahan_id AS lahanId, l.nama AS namaLahan, COALESCE(k.nama, '') AS komoditas,
            DATE_FORMAT(m.tanggal_mulai, '%Y-%m-%d') AS tanggalMulai,
            DATE_FORMAT(m.tanggal_panen, '%Y-%m-%d') AS tanggalPanen, m.periode
     FROM musim_tanam m JOIN lahan l ON l.id = m.lahan_id
     LEFT JOIN komoditas k ON k.id = l.komoditas_id
     ORDER BY m.id DESC`,
  )
  return musimTanamWithDetails(rows)
}

export async function createMusim(isDbConfigured, body) {
  const data = musimTanamFromBody(body)
  if (!data) return { error: 'Periksa isian catatan. Lahan, tanggal, periode, dan rincian harus valid.', status: 400 }

  if (!isDbConfigured) {
    if (!demoStore.lahan.some((lahan) => lahan.id === data.lahanId)) {
      return { error: 'Lahan tidak ditemukan.', status: 404 }
    }

    const item = {
      id: Math.max(0, ...demoStore.musimTanam.map((row) => row.id)) + 1,
      ...data,
      ...withDemoDetailIds(data),
    }
    demoStore.musimTanam.push(item)
    return { data: demoMusimWithNama(item), status: 201 }
  }

  try {
    const lahan = await query('SELECT nama FROM lahan WHERE id = ?', [data.lahanId])
    if (!lahan.length) return { error: 'Lahan tidak ditemukan.', status: 404 }

    const saved = await transaction(async (connection) => {
      const [result] = await connection.query(
        `INSERT INTO musim_tanam (lahan_id, tanggal_mulai, tanggal_panen, periode)
         VALUES (?, ?, ?, ?)`,
        [data.lahanId, data.tanggalMulai, data.tanggalPanen, data.periode],
      )
      return { id: result.insertId, groups: await saveDetails(connection, result.insertId, data) }
    })

    return { data: { id: saved.id, ...data, ...saved.groups, namaLahan: lahan[0].nama }, status: 201 }
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return { error: 'Catatan untuk lahan dan periode ini sudah ada.', status: 400 }
    }
    return { error: 'Gagal menyimpan catatan musim tanam.', detail: err.message, status: 500 }
  }
}

export async function updateMusim(isDbConfigured, id, body) {
  const data = musimTanamFromBody(body)
  if (!data) return { error: 'Periksa isian catatan. Lahan, tanggal, periode, dan rincian harus valid.', status: 400 }

  if (!isDbConfigured) {
    const index = demoStore.musimTanam.findIndex((row) => row.id === id)
    if (index === -1) return { error: 'Catatan tidak ditemukan.', status: 404 }
    if (!demoStore.lahan.some((lahan) => lahan.id === data.lahanId)) {
      return { error: 'Lahan tidak ditemukan.', status: 404 }
    }

    demoStore.musimTanam[index] = { id, ...data, ...withDemoDetailIds(data) }
    return { data: demoMusimWithNama(demoStore.musimTanam[index]), status: 200 }
  }

  try {
    const lahan = await query('SELECT nama FROM lahan WHERE id = ?', [data.lahanId])
    if (!lahan.length) return { error: 'Lahan tidak ditemukan.', status: 404 }

    const existing = await query('SELECT id FROM musim_tanam WHERE id = ?', [id])
    if (!existing.length) return { error: 'Catatan tidak ditemukan.', status: 404 }

    const saved = await transaction(async (connection) => {
      await connection.query(
        `UPDATE musim_tanam SET lahan_id = ?, tanggal_mulai = ?, tanggal_panen = ?, periode = ?
         WHERE id = ?`,
        [data.lahanId, data.tanggalMulai, data.tanggalPanen, data.periode, id],
      )
      await connection.query('DELETE FROM musim_tanam_rincian WHERE musim_tanam_id = ?', [id])
      await connection.query('DELETE FROM musim_tanam_pekerja WHERE musim_tanam_id = ?', [id])
      await connection.query('DELETE FROM musim_tanam_saprotan WHERE musim_tanam_id = ?', [id])
      return saveDetails(connection, id, data)
    })

    return { data: { id, ...data, ...saved, namaLahan: lahan[0].nama }, status: 200 }
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return { error: 'Catatan untuk lahan dan periode ini sudah ada.', status: 400 }
    }
    return { error: 'Gagal memperbarui catatan musim tanam.', detail: err.message, status: 500 }
  }
}

export async function deleteMusim(isDbConfigured, id) {
  if (!isDbConfigured) {
    const index = demoStore.musimTanam.findIndex((row) => row.id === id)
    if (index === -1) return { error: 'Catatan tidak ditemukan.', status: 404 }
    demoStore.musimTanam.splice(index, 1)
    return { data: { ok: true }, status: 200 }
  }

  try {
    const result = await query('DELETE FROM musim_tanam WHERE id = ?', [id])
    if (!result.affectedRows) return { error: 'Catatan tidak ditemukan.', status: 404 }
    return { data: { ok: true }, status: 200 }
  } catch (err) {
    return { error: 'Gagal menghapus catatan musim tanam.', detail: err.message, status: 500 }
  }
}
