export function lahanFromBody(body = {}) {
  const nama = String(body.nama || '').trim()
  const pengelola = String(body.pengelola || '').trim()
  const lokasi = String(body.lokasi || '').trim()
  const pemilik = String(body.pemilik || '').trim()
  const luas = String(body.luas || '').trim()
  const komoditasId =
    body.komoditasId == null || body.komoditasId === '' ? null : Number(body.komoditasId)

  if (!nama || !pengelola || !lokasi || !pemilik || !luas) return null
  if (komoditasId !== null && (!Number.isInteger(komoditasId) || komoditasId < 1)) return null

  return { nama, pengelola, lokasi, pemilik, luas, komoditasId }
}

export function obatFromBody(body = {}) {
  const nama = String(body.nama || '').trim()
  const beratBersih = String(body.beratBersih ?? body.berat_bersih ?? '').trim()
  if (!nama || !beratBersih) return null
  return { nama, beratBersih }
}

function rincianListFromBody(rows) {
  if (!Array.isArray(rows)) return []
  const list = []

  for (const row of rows) {
    const tanggal = String(row?.tanggal ?? '').trim()
    const rincian = String(row?.rincian ?? '').trim()
    const nominal = Number(String(row?.nominal ?? '').replace(/[^\d.-]/g, ''))
    if (!tanggal || !rincian || !Number.isFinite(nominal) || nominal <= 0) return null

    const id = Number(row?.id)
    list.push({
      ...(Number.isInteger(id) && id > 0 ? { id } : {}),
      tanggal,
      rincian,
      nominal,
    })
  }

  return list
}

function pekerjaListFromBody(rows) {
  if (!Array.isArray(rows)) return []
  const list = []

  for (const row of rows) {
    const tanggal = String(row?.tanggal ?? '').trim()
    const kegiatan = String(row?.kegiatan ?? '').trim()
    const jumlahTenagaKerja = Number(String(row?.jumlahTenagaKerja ?? '').replace(/[^\d.-]/g, ''))
    const upahPekerja = Number(String(row?.upahPekerja ?? '').replace(/[^\d.-]/g, ''))

    if (
      !tanggal ||
      !kegiatan ||
      !Number.isInteger(jumlahTenagaKerja) ||
      jumlahTenagaKerja <= 0 ||
      !Number.isFinite(upahPekerja) ||
      upahPekerja <= 0
    ) {
      return null
    }

    const id = Number(row?.id)
    list.push({
      ...(Number.isInteger(id) && id > 0 ? { id } : {}),
      tanggal,
      kegiatan,
      jumlahTenagaKerja,
      upahPekerja,
      jumlahUpah: Math.round(jumlahTenagaKerja * upahPekerja * 100) / 100,
    })
  }

  return list
}

function saprotanListFromBody(rows) {
  if (!Array.isArray(rows)) return []
  const list = []

  for (const row of rows) {
    const tanggal = String(row?.tanggal ?? '').trim()
    const namaObatAlat = String(row?.namaObatAlat ?? '').trim()
    const jumlah = Number(String(row?.jumlah ?? '').replace(/[^\d.-]/g, ''))
    const harga = Number(String(row?.harga ?? '').replace(/[^\d.-]/g, ''))

    if (
      !tanggal ||
      !namaObatAlat ||
      !Number.isFinite(jumlah) ||
      jumlah <= 0 ||
      !Number.isFinite(harga) ||
      harga <= 0
    ) {
      return null
    }

    const id = Number(row?.id)
    list.push({
      ...(Number.isInteger(id) && id > 0 ? { id } : {}),
      tanggal,
      namaObatAlat,
      jumlah,
      harga,
      total: Math.round(jumlah * harga * 100) / 100,
      keterangan: String(row?.keterangan ?? '').trim(),
      toko: String(row?.toko ?? '').trim(),
    })
  }

  return list
}

export function musimTanamFromBody(body = {}) {
  const lahanId = Number(body.lahanId)
  const tanggalMulai = String(body.tanggalMulai ?? body.tanggal_mulai ?? '').trim()
  const tanggalPanen = String(body.tanggalPanen ?? body.tanggal_panen ?? '').trim()
  const periode = String(body.periode || '').trim()
  const modals = rincianListFromBody(body.modals)
  const biayaAdmin = rincianListFromBody(body.biayaAdmin ?? body.biaya_admin)
  const biayaSewaLahan = rincianListFromBody(body.biayaSewaLahan ?? body.biaya_sewa_lahan)
  const sisaUangDitabungan = rincianListFromBody(
    body.sisaUangDitabungan ?? body.sisa_uang_ditabungan,
  )
  const pekerja = pekerjaListFromBody(body.pekerja)
  const biayaSaprotan = saprotanListFromBody(body.biayaSaprotan)
  const biayaOperasional = rincianListFromBody(body.biayaOperasional ?? body.biaya_operasional)
  const hasilPanen = rincianListFromBody(body.hasilPanen ?? body.hasil_panen)
  const ujroh = rincianListFromBody(body.ujroh ?? body.ujrohPelunasan)
  const pelunasan = rincianListFromBody(body.pelunasan)
  const bisarohZakat = rincianListFromBody(body.bisarohZakat ?? body.bisaroh_zakat)
  const groups = [
    modals,
    biayaAdmin,
    biayaSewaLahan,
    sisaUangDitabungan,
    pekerja,
    biayaSaprotan,
    biayaOperasional,
    hasilPanen,
    ujroh,
    pelunasan,
    bisarohZakat,
  ]

  if (groups.some((group) => group === null)) return null
  if (!Number.isInteger(lahanId) || !tanggalMulai || !tanggalPanen || !periode) return null

  return {
    lahanId,
    tanggalMulai,
    tanggalPanen,
    periode,
    modals,
    biayaAdmin,
    biayaSewaLahan,
    sisaUangDitabungan,
    pekerja,
    biayaSaprotan,
    biayaOperasional,
    hasilPanen,
    ujroh,
    pelunasan,
    bisarohZakat,
  }
}
