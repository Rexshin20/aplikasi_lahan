import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { initDatabase, isDbConfigured, query, transaction } from './db.js'

const app = express()
const PORT = Number(process.env.PORT || 5000)
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

app.use(cors())
app.use(express.json())

const fallbackStats = {
  clients: { value: '236', change: '+18,33%' },
  earnings: { value: '$18.306' },
  newProjects: { value: '1538', change: '-18,33%' },
  projects: { value: '864' },
}

const fallbackLeaders = [
  { name: 'Hanna Gover', email: 'hgover@gmail.com', photo: '/images/leader-1.jpg', project: 'Elite Admin', team: ['DS', 'SS', 'RP'], status: 'Sedang Diuji', statusColor: 'bg-brand', weeks: 35, budget: '$96K' },
  { name: 'Daniel Kristeen', email: 'Kristeen@gmail.com', photo: '/images/leader-2.jpg', project: 'Real Homes WP Theme', team: ['DS', 'SS'], status: 'Selesai', statusColor: 'bg-success', weeks: 32, budget: '$85K' },
  { name: 'Julian Josephs', email: 'Josephs@gmail.com', photo: '/images/leader-3.jpg', project: 'MedicalPro WP Theme', team: ['DS', 'SS', 'RP'], status: 'Selesai', statusColor: 'bg-brand', weeks: 29, budget: '$81K' },
  { name: 'Jan Petrovic', email: 'hgover@gmail.com', photo: '/images/leader-4.jpg', project: 'Hosting Press HTML', team: ['DS', 'SS'], status: 'Sedang Berjalan', statusColor: 'bg-danger', weeks: 23, budget: '$80K' },
]

const fallbackLahan = [
  { id: 1, nama: 'Sawah Utara', pengelola: 'Ahmad Suryana', lokasi: 'Desa Margasari, Kec. Sukamaju', pemilik: 'Pak Amin', luas: '2,5 hektar', komoditasId: 1, komoditas: 'Padi' },
  { id: 2, nama: 'Kebun Selatan', pengelola: 'Siti Aminah', lokasi: 'Desa Cempaka, Kec. Rajeg', pemilik: 'Bu Rina', luas: '1,75 hektar', komoditasId: 2, komoditas: 'Jagung' },
  { id: 3, nama: 'Lahan Timur', pengelola: 'Budi Santoso', lokasi: 'Kel. Sukahati, Kec. Cibinong', pemilik: 'Pak Joko', luas: '0,9 hektar', komoditasId: 3, komoditas: 'Cabai (Lombok)' },
]

let demoLahan = [...fallbackLahan]
let demoKomoditas = [{ id: 1, nama: 'Padi' }, { id: 2, nama: 'Jagung' }, { id: 3, nama: 'Cabai (Lombok)' }]

let demoMusimTanam = [
  {
    id: 1, lahanId: 1, tanggalMulai: '2026-01-05', tanggalPanen: '2026-04-20', periode: '1/2026',
    modals: [
      { id: 1, tanggal: '2026-01-10', rincian: 'Pencairan kantor pusat', nominal: 450000 },
      { id: 2, tanggal: '2026-01-18', rincian: 'Pencairan kantor pusat', nominal: 275000 },
    ],
    biayaAdmin: [
      { id: 6, tanggal: '2026-01-04', rincian: 'Administrasi lahan', nominal: 25000 },
    ],
    biayaSewaLahan: [
      { id: 3, tanggal: '2026-01-03', rincian: 'Sewa lahan', nominal: 50000 },
    ],
    ujroh: [
      { id: 4, tanggal: '2026-01-06', rincian: 'Jasa penggarap', nominal: 150000 },
    ],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [
      {
        id: 1, tanggal: '2026-01-15', namaObatAlat: 'Insektisida Padi',
        jumlah: 2, harga: 85000, total: 170000, keterangan: 'Untuk hama wereng', toko: 'Toko Tani Makmur',
      },
    ],
    pekerja: [
      { id: 7, tanggal: '2026-01-08', kegiatan: 'Bajak sawah', jumlahTenagaKerja: 4, upahPekerja: 100000, jumlahUpah: 400000 },
      { id: 8, tanggal: '2026-01-12', kegiatan: 'Tanam padi', jumlahTenagaKerja: 6, upahPekerja: 80000, jumlahUpah: 480000 },
    ],
  },
  {
    id: 2, lahanId: 2, tanggalMulai: '2026-05-12', tanggalPanen: '2026-08-05', periode: '2/2026',
    modals: [
      { id: 5, tanggal: '2026-05-15', rincian: 'Pencairan kantor pusat', nominal: 320000 },
    ],
    biayaAdmin: [],
    biayaSewaLahan: [],
    ujroh: [],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [],
  },
  {
    id: 3, lahanId: 3, tanggalMulai: '2026-01-20', tanggalPanen: '2026-05-15', periode: '1/2026',
    modals: [],
    biayaAdmin: [],
    biayaSewaLahan: [],
    ujroh: [],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [],
  },
  {
    id: 4, lahanId: 1, tanggalMulai: '2026-05-02', tanggalPanen: '2026-08-25', periode: '2/2026',
    modals: [
      { id: 7, tanggal: '2026-05-06', rincian: 'Pencairan kantor pusat', nominal: 600000 },
    ],
    biayaAdmin: [],
    biayaSewaLahan: [
      { id: 8, tanggal: '2026-05-01', rincian: 'Sewa lahan', nominal: 50000 },
    ],
    ujroh: [
      { id: 9, tanggal: '2026-05-03', rincian: 'Jasa penggarap', nominal: 150000 },
    ],
    pelunasan: [],
    biayaOperasional: [],
    hasilPanen: [
      { id: 10, tanggal: '2026-08-25', rincian: 'Hasil Panen', nominal: 2000000 },
    ],
    bisarohZakat: [],
    biayaSaprotan: [],
    pekerja: [
      { id: 9, tanggal: '2026-05-10', kegiatan: 'Tanam padi', jumlahTenagaKerja: 5, upahPekerja: 80000, jumlahUpah: 400000 },
    ],
  },
]

let nextDemoRincianId = 11
let nextDemoPekerjaId = 10
let nextDemoSaprotanId = 2

function lahanFromBody(body = {}) {
  const nama = String(body.nama || '').trim()
  const pengelola = String(body.pengelola || '').trim()
  const lokasi = String(body.lokasi || '').trim()
  const pemilik = String(body.pemilik || '').trim()
  const luas = String(body.luas || '').trim()
  const komoditasId = body.komoditasId == null || body.komoditasId === '' ? null : Number(body.komoditasId)

  if (!nama || !pengelola || !lokasi || !pemilik || !luas) {
    return null
  }

  if (komoditasId !== null && (!Number.isInteger(komoditasId) || komoditasId < 1)) return null
  return { nama, pengelola, lokasi, pemilik, luas, komoditasId }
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

function musimTanamFromBody(body = {}) {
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
    modals, biayaAdmin, biayaSewaLahan, sisaUangDitabungan, pekerja, biayaSaprotan,
    biayaOperasional, hasilPanen, ujroh, pelunasan, bisarohZakat,
  ]
  if (groups.some((group) => group === null)) return null

  if (!Number.isInteger(lahanId) || !tanggalMulai || !tanggalPanen || !periode) return null

  return {
    lahanId, tanggalMulai, tanggalPanen, periode,
    modals, biayaAdmin, biayaSewaLahan, sisaUangDitabungan, pekerja, biayaSaprotan,
    biayaOperasional, hasilPanen, ujroh, pelunasan, bisarohZakat,
  }
}

function demoMusimWithNama(row) {
  const lahan = demoLahan.find((item) => item.id === row.lahanId)
  return { ...row, namaLahan: lahan?.nama || '-', komoditas: lahan?.komoditas || '' }
}

const emptyDetails = () => ({
  modals: [], biayaAdmin: [], biayaSewaLahan: [], sisaUangDitabungan: [], pekerja: [],
  biayaSaprotan: [], biayaOperasional: [], hasilPanen: [],
  ujroh: [], pelunasan: [], bisarohZakat: [],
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

async function musimTanamWithDetails(rows) {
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
      [
        musimTanamId,
        row.tanggal,
        row.kegiatan,
        row.jumlahTenagaKerja,
        row.upahPekerja,
        row.jumlahUpah,
      ],
    )
    saved.pekerja.push({ ...row, id: result.insertId })
  }

  for (const row of data.biayaSaprotan) {
    const [result] = await connection.query(
      `INSERT INTO musim_tanam_saprotan
       (musim_tanam_id, tanggal, nama_obat_alat, jumlah, harga, total, keterangan, toko)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        musimTanamId,
        row.tanggal,
        row.namaObatAlat,
        row.jumlah,
        row.harga,
        row.total,
        row.keterangan,
        row.toko,
      ],
    )
    saved.biayaSaprotan.push({ ...row, id: result.insertId })
  }

  return saved
}

function withDemoDetailIds(data) {
  const saved = emptyDetails()

  for (const [, key] of jenisRincian) {
    saved[key] = data[key].map((row) => ({ ...row, id: row.id || nextDemoRincianId++ }))
  }
  saved.pekerja = data.pekerja.map((row) => ({ ...row, id: row.id || nextDemoPekerjaId++ }))
  saved.biayaSaprotan = data.biayaSaprotan.map((row) => ({
    ...row, id: row.id || nextDemoSaprotanId++,
  }))

  return saved
}

const fallbackObat = [
  { id: 1, nama: 'Insektisida Padi', beratBersih: '1 liter' },
  { id: 2, nama: 'Fungisida Jagung', beratBersih: '100 gram' },
  { id: 3, nama: 'Pupuk NPK', beratBersih: '50 kg' },
]

let demoObat = [...fallbackObat]

function obatFromBody(body = {}) {
  const nama = String(body.nama || '').trim()
  const beratBersih = String(body.beratBersih ?? body.berat_bersih ?? '').trim()

  if (!nama || !beratBersih) return null

  return { nama, beratBersih }
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Belum masuk. Silakan masuk terlebih dahulu.' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Sesi berakhir. Silakan masuk kembali.' })
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: isDbConfigured ? 'terkonfigurasi' : 'mode demo' })
})

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    return res.status(400).json({ message: 'Nama pengguna dan kata sandi wajib diisi.' })
  }

  if (!isDbConfigured) {
    if (username === 'admin' && password === 'admin123') {
      const user = { id: 1, username: 'admin', name: 'Admin Koperasi' }
      return res.json({ token: signToken(user), user })
    }
    return res.status(401).json({ message: 'Nama pengguna atau kata sandi salah.' })
  }

  try {
    const rows = await query('SELECT * FROM users WHERE username = ?', [username])
    const user = rows[0]
    const valid = user && (await bcrypt.compare(password, user.password))
    if (!valid) return res.status(401).json({ message: 'Nama pengguna atau kata sandi salah.' })

    const safe = { id: user.id, username: user.username, name: user.name }
    res.json({ token: signToken(safe), user: safe })
  } catch (error) {
    res.status(500).json({ message: 'Gagal memeriksa akun.', detail: error.message })
  }
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

app.get('/api/komoditas', requireAuth, async (_req, res) => {
  if (!isDbConfigured) return res.json(demoKomoditas)
  try {
    res.json(await query('SELECT id, nama FROM komoditas ORDER BY nama ASC'))
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat master komoditas.', detail: error.message })
  }
})

app.post('/api/komoditas', requireAuth, async (req, res) => {
  const nama = String(req.body?.nama || '').trim()
  if (!nama) return res.status(400).json({ message: 'Nama komoditas wajib diisi.' })
  if (!isDbConfigured) {
    if (demoKomoditas.some((item) => item.nama.toLowerCase() === nama.toLowerCase())) {
      return res.status(400).json({ message: 'Komoditas tersebut sudah ada.' })
    }
    const item = { id: Math.max(0, ...demoKomoditas.map((row) => row.id)) + 1, nama }
    demoKomoditas.push(item)
    return res.status(201).json(item)
  }
  try {
    const result = await query('INSERT INTO komoditas (nama) VALUES (?)', [nama])
    res.status(201).json({ id: result.insertId, nama })
  } catch (error) {
    res.status(error.code === 'ER_DUP_ENTRY' ? 400 : 500).json({ message: error.code === 'ER_DUP_ENTRY' ? 'Komoditas tersebut sudah ada.' : 'Gagal menyimpan komoditas.' })
  }
})

app.put('/api/komoditas/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  const nama = String(req.body?.nama || '').trim()
  if (!nama) return res.status(400).json({ message: 'Nama komoditas wajib diisi.' })
  if (!isDbConfigured) {
    const index = demoKomoditas.findIndex((item) => item.id === id)
    if (index < 0) return res.status(404).json({ message: 'Komoditas tidak ditemukan.' })
    demoKomoditas[index] = { id, nama }
    return res.json(demoKomoditas[index])
  }
  try {
    const result = await query('UPDATE komoditas SET nama = ? WHERE id = ?', [nama, id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Komoditas tidak ditemukan.' })
    res.json({ id, nama })
  } catch (error) {
    res.status(error.code === 'ER_DUP_ENTRY' ? 400 : 500).json({ message: error.code === 'ER_DUP_ENTRY' ? 'Komoditas tersebut sudah ada.' : 'Gagal memperbarui komoditas.' })
  }
})

app.delete('/api/komoditas/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (!isDbConfigured) {
    if (!demoKomoditas.some((item) => item.id === id)) return res.status(404).json({ message: 'Komoditas tidak ditemukan.' })
    demoKomoditas = demoKomoditas.filter((item) => item.id !== id)
    demoLahan = demoLahan.map((lahan) => lahan.komoditasId === id ? { ...lahan, komoditasId: null, komoditas: '' } : lahan)
    return res.json({ ok: true })
  }
  try {
    await query('UPDATE lahan SET komoditas_id = NULL WHERE komoditas_id = ?', [id])
    const result = await query('DELETE FROM komoditas WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Komoditas tidak ditemukan.' })
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus komoditas.', detail: error.message })
  }
})

app.get('/api/dashboard/stats', async (_req, res) => {
  try {
    const rows = await query('SELECT stat_key, value, change_value FROM dashboard_stats')
    const stats = {}
    for (const row of rows) {
      stats[row.stat_key] = {
        value: row.value,
        ...(row.change_value ? { change: row.change_value } : {}),
      }
    }
    res.json(Object.keys(stats).length ? stats : fallbackStats)
  } catch {
    res.json(fallbackStats)
  }
})

app.get('/api/dashboard/leaders', async (_req, res) => {
  try {
    const rows = await query('SELECT * FROM leaders ORDER BY id ASC')
    res.json(
      rows.length
        ? rows.map((row) => ({
            name: row.name,
            email: row.email,
            photo: row.photo,
            project: row.project,
            team: String(row.members).split(','),
            status: row.status,
            statusColor: row.status_color,
            weeks: row.weeks,
            budget: row.budget,
          }))
        : fallbackLeaders,
    )
  } catch {
    res.json(fallbackLeaders)
  }
})

app.get('/api/lahan', requireAuth, async (_req, res) => {
  if (!isDbConfigured) return res.json(demoLahan.map((lahan) => ({
    ...lahan,
    komoditas: demoKomoditas.find((item) => item.id === lahan.komoditasId)?.nama || '',
  })))
  try {
    res.json(await query(`SELECT l.id, l.nama, l.pengelola, l.lokasi, l.pemilik, l.luas,
      l.komoditas_id AS komoditasId, COALESCE(k.nama, '') AS komoditas
      FROM lahan l LEFT JOIN komoditas k ON k.id = l.komoditas_id ORDER BY l.id DESC`))
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat data lahan.', detail: error.message })
  }
})

app.post('/api/lahan', requireAuth, async (req, res) => {
  const data = lahanFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Nama, pengelola, lokasi, pemilik, dan luas lahan wajib diisi dengan benar.' })
  }

  if (!isDbConfigured) {
    if (data.komoditasId && !demoKomoditas.some((item) => item.id === data.komoditasId)) {
      return res.status(400).json({ message: 'Pilih komoditas yang tersedia.' })
    }
    const item = { id: Math.max(0, ...demoLahan.map((row) => row.id)) + 1, ...data }
    demoLahan.push(item)
    return res.status(201).json(item)
  }

  try {
    if (data.komoditasId) {
      const komoditas = await query('SELECT id FROM komoditas WHERE id = ?', [data.komoditasId])
      if (!komoditas.length) return res.status(400).json({ message: 'Pilih komoditas yang tersedia.' })
    }
    const result = await query(
      'INSERT INTO lahan (nama, pengelola, lokasi, pemilik, luas, komoditas_id) VALUES (?, ?, ?, ?, ?, ?)',
      [data.nama, data.pengelola, data.lokasi, data.pemilik, data.luas, data.komoditasId],
    )
    res.status(201).json({ id: result.insertId, ...data })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menyimpan data lahan.', detail: error.message })
  }
})

app.put('/api/lahan/:id', requireAuth, async (req, res) => {
  const data = lahanFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Nama, pengelola, lokasi, pemilik, dan luas lahan wajib diisi dengan benar.' })
  }

  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoLahan.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Data lahan tidak ditemukan.' })
    if (data.komoditasId && !demoKomoditas.some((item) => item.id === data.komoditasId)) {
      return res.status(400).json({ message: 'Pilih komoditas yang tersedia.' })
    }
    demoLahan[index] = { id, ...data }
    return res.json(demoLahan[index])
  }

  try {
    if (data.komoditasId) {
      const komoditas = await query('SELECT id FROM komoditas WHERE id = ?', [data.komoditasId])
      if (!komoditas.length) return res.status(400).json({ message: 'Pilih komoditas yang tersedia.' })
    }
    const result = await query(
      'UPDATE lahan SET nama = ?, pengelola = ?, lokasi = ?, pemilik = ?, luas = ?, komoditas_id = ? WHERE id = ?',
      [data.nama, data.pengelola, data.lokasi, data.pemilik, data.luas, data.komoditasId, id],
    )
    if (!result.affectedRows) return res.status(404).json({ message: 'Data lahan tidak ditemukan.' })
    res.json({ id, ...data })
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui data lahan.', detail: error.message })
  }
})

app.delete('/api/lahan/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoLahan.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Data lahan tidak ditemukan.' })
    const terkait = demoMusimTanam.filter((row) => row.lahanId === id).length
    if (terkait > 0) {
      return res.status(409).json({
        message: `Lahan masih memiliki ${terkait} catatan musim tanam. Hapus catatan musim tanam terlebih dahulu.`,
      })
    }
    demoLahan.splice(index, 1)
    return res.json({ ok: true })
  }

  try {
    const [terkait] = await query(
      'SELECT COUNT(*) AS jumlah FROM musim_tanam WHERE lahan_id = ?',
      [id],
    )
    if (Number(terkait.jumlah) > 0) {
      return res.status(409).json({
        message: `Lahan masih memiliki ${terkait.jumlah} catatan musim tanam. Hapus catatan musim tanam terlebih dahulu.`,
      })
    }
    const result = await query('DELETE FROM lahan WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Data lahan tidak ditemukan.' })
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus data lahan.', detail: error.message })
  }
})

app.get('/api/musim-tanam', requireAuth, async (_req, res) => {
  if (!isDbConfigured) return res.json(demoMusimTanam.map(demoMusimWithNama))
  try {
    const rows = await query(
      `SELECT m.id, m.lahan_id AS lahanId, l.nama AS namaLahan, COALESCE(k.nama, '') AS komoditas,
              DATE_FORMAT(m.tanggal_mulai, '%Y-%m-%d') AS tanggalMulai,
              DATE_FORMAT(m.tanggal_panen, '%Y-%m-%d') AS tanggalPanen, m.periode
       FROM musim_tanam m JOIN lahan l ON l.id = m.lahan_id
       LEFT JOIN komoditas k ON k.id = l.komoditas_id
       ORDER BY m.id DESC`,
    )
    res.json(await musimTanamWithDetails(rows))
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat catatan musim tanam.', detail: error.message })
  }
})

app.post('/api/musim-tanam', requireAuth, async (req, res) => {
  const data = musimTanamFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Periksa isian catatan. Lahan, tanggal, periode, dan rincian harus valid.' })
  }

  if (!isDbConfigured) {
    if (!demoLahan.some((lahan) => lahan.id === data.lahanId)) {
      return res.status(404).json({ message: 'Lahan tidak ditemukan.' })
    }
    const item = {
      id: Math.max(0, ...demoMusimTanam.map((row) => row.id)) + 1,
      ...data,
      ...withDemoDetailIds(data),
    }
    demoMusimTanam.push(item)
    return res.status(201).json(demoMusimWithNama(item))
  }

  try {
    const lahan = await query('SELECT nama FROM lahan WHERE id = ?', [data.lahanId])
    if (!lahan.length) return res.status(404).json({ message: 'Lahan tidak ditemukan.' })

    const saved = await transaction(async (connection) => {
      const [result] = await connection.query(
        `INSERT INTO musim_tanam (lahan_id, tanggal_mulai, tanggal_panen, periode)
         VALUES (?, ?, ?, ?)`,
        [data.lahanId, data.tanggalMulai, data.tanggalPanen, data.periode],
      )
      return { id: result.insertId, groups: await saveDetails(connection, result.insertId, data) }
    })
    res.status(201).json({
      id: saved.id,
      ...data,
      ...saved.groups,
      namaLahan: lahan[0].nama,
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Catatan untuk lahan dan periode ini sudah ada.' })
    }
    res.status(500).json({ message: 'Gagal menyimpan catatan musim tanam.', detail: error.message })
  }
})

app.put('/api/musim-tanam/:id', requireAuth, async (req, res) => {
  const data = musimTanamFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Periksa isian catatan. Lahan, tanggal, periode, dan rincian harus valid.' })
  }

  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoMusimTanam.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Catatan tidak ditemukan.' })
    if (!demoLahan.some((lahan) => lahan.id === data.lahanId)) {
      return res.status(404).json({ message: 'Lahan tidak ditemukan.' })
    }
    demoMusimTanam[index] = {
      id,
      ...data,
      ...withDemoDetailIds(data),
    }
    return res.json(demoMusimWithNama(demoMusimTanam[index]))
  }

  try {
    const lahan = await query('SELECT nama FROM lahan WHERE id = ?', [data.lahanId])
    if (!lahan.length) return res.status(404).json({ message: 'Lahan tidak ditemukan.' })

    const existing = await query('SELECT id FROM musim_tanam WHERE id = ?', [id])
    if (!existing.length) return res.status(404).json({ message: 'Catatan tidak ditemukan.' })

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
    res.json({
      id,
      ...data,
      ...saved,
      namaLahan: lahan[0].nama,
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Catatan untuk lahan dan periode ini sudah ada.' })
    }
    res.status(500).json({ message: 'Gagal memperbarui catatan musim tanam.', detail: error.message })
  }
})

app.delete('/api/musim-tanam/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoMusimTanam.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Catatan tidak ditemukan.' })
    demoMusimTanam.splice(index, 1)
    return res.json({ ok: true })
  }

  try {
    const result = await query('DELETE FROM musim_tanam WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Catatan tidak ditemukan.' })
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus catatan musim tanam.', detail: error.message })
  }
})

app.get('/api/obat', requireAuth, async (_req, res) => {
  if (!isDbConfigured) return res.json(demoObat)
  try {
    const rows = await query(
      'SELECT id, nama, berat_bersih AS beratBersih FROM obat ORDER BY id DESC',
    )
    res.json(rows)
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat data obat/saprotan.', detail: error.message })
  }
})

app.post('/api/obat', requireAuth, async (req, res) => {
  const data = obatFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Nama obat/saprotan dan berat bersih wajib diisi.' })
  }

  if (!isDbConfigured) {
    const item = { id: Math.max(0, ...demoObat.map((row) => row.id)) + 1, ...data }
    demoObat.push(item)
    return res.status(201).json(item)
  }

  try {
    const result = await query(
      'INSERT INTO obat (nama, berat_bersih) VALUES (?, ?)',
      [data.nama, data.beratBersih],
    )
    res.status(201).json({ id: result.insertId, ...data })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Nama obat/saprotan ini sudah terdaftar.' })
    }
    res.status(500).json({ message: 'Gagal menyimpan data obat/saprotan.', detail: error.message })
  }
})

app.put('/api/obat/:id', requireAuth, async (req, res) => {
  const data = obatFromBody(req.body)
  if (!data) {
    return res.status(400).json({ message: 'Nama obat/saprotan dan berat bersih wajib diisi.' })
  }

  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoObat.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Data obat/saprotan tidak ditemukan.' })
    demoObat[index] = { id, ...data }
    return res.json(demoObat[index])
  }

  try {
    const result = await query(
      'UPDATE obat SET nama = ?, berat_bersih = ? WHERE id = ?',
      [data.nama, data.beratBersih, id],
    )
    if (!result.affectedRows) return res.status(404).json({ message: 'Data obat/saprotan tidak ditemukan.' })
    res.json({ id, ...data })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Nama obat/saprotan ini sudah terdaftar.' })
    }
    res.status(500).json({ message: 'Gagal memperbarui data obat/saprotan.', detail: error.message })
  }
})

app.delete('/api/obat/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (!isDbConfigured) {
    const index = demoObat.findIndex((row) => row.id === id)
    if (index === -1) return res.status(404).json({ message: 'Data obat/saprotan tidak ditemukan.' })
    demoObat.splice(index, 1)
    return res.json({ ok: true })
  }

  try {
    const result = await query('DELETE FROM obat WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Data obat/saprotan tidak ditemukan.' })
    res.json({ ok: true })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus data obat/saprotan.', detail: error.message })
  }
})

app.use((_req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' })
})

await initDatabase()

app.listen(PORT, () => {
  console.log(`Backend siap di http://localhost:${PORT} (${isDbConfigured ? 'MySQL' : 'mode demo'})`)
})
