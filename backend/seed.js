import 'dotenv/config'
import { pathToFileURL } from 'node:url'
import bcrypt from 'bcryptjs'
import { ensureDatabaseReady, isDbConfigured, query } from './db.js'

const stats = [
  ['clients', '236', '+18,33%'],
  ['earnings', '$18.306', null],
  ['newProjects', '1538', '-18,33%'],
  ['projects', '864', null],
]

const leaders = [
  ['Hanna Gover', 'hgover@gmail.com', '/images/leader-1.jpg', 'Elite Admin', 'DS,SS,RP', 'Sedang Diuji', 'bg-brand', 35, '$96K'],
  ['Daniel Kristeen', 'Kristeen@gmail.com', '/images/leader-2.jpg', 'Real Homes WP Theme', 'DS,SS', 'Selesai', 'bg-success', 32, '$85K'],
  ['Julian Josephs', 'Josephs@gmail.com', '/images/leader-3.jpg', 'MedicalPro WP Theme', 'DS,SS,RP', 'Selesai', 'bg-brand', 29, '$81K'],
  ['Jan Petrovic', 'hgover@gmail.com', '/images/leader-4.jpg', 'Hosting Press HTML', 'DS,SS', 'Sedang Berjalan', 'bg-danger', 23, '$80K'],
]

export async function seed({ log = true } = {}) {
  const siap = await ensureDatabaseReady()
  if (!siap || !isDbConfigured) {
    throw new Error('Database belum tersedia. Cek DB_HOST, DB_USER, DB_PASSWORD, dan DB_NAME di backend/.env.')
  }

  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10)

  await query(
    `INSERT INTO users (username, password, name) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['admin', password, 'Admin Koperasi'],
  )

  for (const [stat_key, value, change_value] of stats) {
    await query(
      `INSERT INTO dashboard_stats (stat_key, value, change_value) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE value = VALUES(value), change_value = VALUES(change_value)`,
      [stat_key, value, change_value],
    )
  }

  for (const [name, email, photo, project, members, status, status_color, weeks, budget] of leaders) {
    await query(
      `INSERT INTO leaders (name, email, photo, project, members, status, status_color, weeks, budget)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE project = VALUES(project), weeks = VALUES(weeks), budget = VALUES(budget)`,
      [name, email, photo, project, members, status, status_color, weeks, budget],
    )
  }

  const lahan = [
    ['Sawah Utara', 'Ahmad Suryana', 'Desa Margasari, Kec. Sukamaju', 'Pak Amin', '2,5 hektar'],
    ['Kebun Selatan', 'Siti Aminah', 'Desa Cempaka, Kec. Rajeg', 'Bu Rina', '1,75 hektar'],
    ['Lahan Timur', 'Budi Santoso', 'Kel. Sukahati, Kec. Cibinong', 'Pak Joko', '0,9 hektar'],
  ]

  for (const row of lahan) {
    await query(
      `INSERT INTO lahan (nama, pengelola, lokasi, pemilik, luas) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE pengelola = VALUES(pengelola), lokasi = VALUES(lokasi),
         pemilik = VALUES(pemilik), luas = VALUES(luas)`,
      row,
    )
  }

  const lahanRows = await query('SELECT id, nama FROM lahan')
  const lahanIds = Object.fromEntries(lahanRows.map((row) => [row.nama, row.id]))

  const komoditasList = ['Padi', 'Jagung', 'Cabai (Lombok)']

  for (const namaKomoditas of komoditasList) {
    await query(
      `INSERT INTO komoditas (nama) VALUES (?)
       ON DUPLICATE KEY UPDATE nama = VALUES(nama)`,
      [namaKomoditas],
    )
  }

  const komoditasRows = await query('SELECT id, nama FROM komoditas')
  const komoditasIds = Object.fromEntries(komoditasRows.map((row) => [row.nama, row.id]))
  const lahanKomoditas = [
    ['Sawah Utara', 'Padi'],
    ['Kebun Selatan', 'Jagung'],
    ['Lahan Timur', 'Cabai (Lombok)'],
  ]

  for (const [namaLahan, namaKomoditas] of lahanKomoditas) {
    if (!lahanIds[namaLahan] || !komoditasIds[namaKomoditas]) continue
    await query('UPDATE lahan SET komoditas_id = ? WHERE id = ?', [
      komoditasIds[namaKomoditas],
      lahanIds[namaLahan],
    ])
  }

  const musimTanam = [
    ['Sawah Utara', '2026-01-05', '2026-04-20', '1/2026'],
    ['Sawah Utara', '2026-05-02', '2026-08-25', '2/2026'],
    ['Kebun Selatan', '2026-05-12', '2026-08-05', '2/2026'],
    ['Lahan Timur', '2026-01-20', '2026-05-15', '1/2026'],
  ]

  for (const [nama, tanggalMulai, tanggalPanen, periode] of musimTanam) {
    const lahanId = lahanIds[nama]
    if (!lahanId) continue
    await query(
      `INSERT INTO musim_tanam (lahan_id, tanggal_mulai, tanggal_panen, periode)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE tanggal_mulai = VALUES(tanggal_mulai),
         tanggal_panen = VALUES(tanggal_panen)`,
      [lahanId, tanggalMulai, tanggalPanen, periode],
    )
  }

  const rincianContoh = [
    ['Sawah Utara', '1/2026', 'modal', '2026-01-10', 'Pencairan kantor pusat', 450000],
    ['Sawah Utara', '1/2026', 'modal', '2026-01-18', 'Pencairan kantor pusat', 275000],
    ['Sawah Utara', '1/2026', 'biaya_admin', '2026-01-04', 'Administrasi lahan', 25000],
    ['Sawah Utara', '1/2026', 'biaya_sewa_lahan', '2026-01-03', 'Sewa lahan', 50000],
    ['Sawah Utara', '1/2026', 'ujroh', '2026-01-06', 'Jasa penggarap', 150000],
    ['Sawah Utara', '1/2026', 'pelunasan', '2026-01-10', 'Pelunasan pembiayaan', 100000],
    ['Sawah Utara', '2/2026', 'modal', '2026-05-06', 'Pencairan kantor pusat', 600000],
    ['Sawah Utara', '2/2026', 'biaya_sewa_lahan', '2026-05-01', 'Sewa lahan', 50000],
    ['Sawah Utara', '2/2026', 'ujroh', '2026-05-03', 'Jasa penggarap', 150000],
    ['Sawah Utara', '2/2026', 'hasil_panen', '2026-08-25', 'Hasil Panen', 2000000],
    ['Kebun Selatan', '2/2026', 'modal', '2026-05-15', 'Pencairan kantor pusat', 320000],
  ]

  for (const [nama, periode, jenis, tanggal, rincian, nominal] of rincianContoh) {
    const lahanId = lahanIds[nama]
    if (!lahanId) continue
    const [musim] = await query(
      'SELECT id FROM musim_tanam WHERE lahan_id = ? AND periode = ?',
      [lahanId, periode],
    )
    if (!musim) continue
    await query(
      `INSERT INTO musim_tanam_rincian (musim_tanam_id, jenis, tanggal, rincian, nominal)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE nominal = VALUES(nominal)`,
      [musim.id, jenis, tanggal, rincian, nominal],
    )
  }

  const saprotanContoh = [
    ['Sawah Utara', '1/2026', '2026-01-15', 'Insektisida Padi', 2, 85000, 170000, 'Untuk hama wereng', 'Toko Tani Makmur'],
  ]

  for (const [nama, periode, tanggal, itemNama, jumlah, harga, total, keterangan, toko] of saprotanContoh) {
    const lahanId = lahanIds[nama]
    if (!lahanId) continue
    const [musim] = await query(
      'SELECT id FROM musim_tanam WHERE lahan_id = ? AND periode = ?',
      [lahanId, periode],
    )
    if (!musim) continue
    await query(
      `INSERT INTO musim_tanam_saprotan
       (musim_tanam_id, tanggal, nama_obat_alat, jumlah, harga, total, keterangan, toko)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE jumlah = VALUES(jumlah), harga = VALUES(harga),
         total = VALUES(total), keterangan = VALUES(keterangan), toko = VALUES(toko)`,
      [musim.id, tanggal, itemNama, jumlah, harga, total, keterangan, toko],
    )
  }

  const pekerjaContoh = [
    ['Sawah Utara', '1/2026', '2026-01-08', 'Bajak sawah', 4, 100000, 400000],
    ['Sawah Utara', '1/2026', '2026-01-12', 'Tanam padi', 6, 80000, 480000],
    ['Sawah Utara', '2/2026', '2026-05-10', 'Tanam padi', 5, 80000, 400000],
  ]

  for (const [nama, periode, tanggal, kegiatan, jumlahTenagaKerja, upahPekerja, jumlahUpah] of pekerjaContoh) {
    const lahanId = lahanIds[nama]
    if (!lahanId) continue
    const [musim] = await query(
      'SELECT id FROM musim_tanam WHERE lahan_id = ? AND periode = ?',
      [lahanId, periode],
    )
    if (!musim) continue
    await query(
      `INSERT INTO musim_tanam_pekerja
       (musim_tanam_id, tanggal, kegiatan, jumlah_tenaga_kerja, upah_pekerja, jumlah_upah)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE jumlah_tenaga_kerja = VALUES(jumlah_tenaga_kerja),
         upah_pekerja = VALUES(upah_pekerja), jumlah_upah = VALUES(jumlah_upah)`,
      [musim.id, tanggal, kegiatan, jumlahTenagaKerja, upahPekerja, jumlahUpah],
    )
  }

  const obat = [
    ['Insektisida Padi', '1 liter'],
    ['Fungisida Jagung', '100 gram'],
    ['Pupuk NPK', '50 kg'],
  ]

  for (const row of obat) {
    await query(
      `INSERT INTO obat (nama, berat_bersih) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE berat_bersih = VALUES(berat_bersih)`,
      row,
    )
  }

  if (log) console.log('Seed selesai. Akun demo: admin / admin123')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().catch((error) => {
    console.error('Seed gagal:', error.message)
    process.exitCode = 1
  })
}
