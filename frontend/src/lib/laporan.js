import { tanggalInput } from './format.js'

export const KOPERASI = {
  nama: 'KOPERASI KONSUMEN CINDE BAROKAH SEJAHTERA',
  ahu: 'AHU-0004655.AH.01.29.TAHUN 2026',
  nik: '3523070230034',
  nib: '2105260044023',
  telepon: '085177421819',
  email: 'konsumencindebarokahsejahtera@gmail.com',
  alamat: 'Ds. Plumpung, RT.005/RW.004, Ds. Sumurcinde, Kec. Soko, Kab. Tuban',
  direktur: 'SUDIONO',
}

const nominal = (value) => Number(value) || 0

export function jumlahNominal(rows = []) {
  return (rows || []).reduce((total, row) => total + nominal(row?.nominal), 0)
}

export function jumlahPekerja(rows = []) {
  return (rows || []).reduce((total, row) => {
    const upah = row?.jumlahUpah ?? nominal(row?.jumlahTenagaKerja) * nominal(row?.upahPekerja)
    return total + nominal(upah)
  }, 0)
}

export function jumlahSaprotan(rows = []) {
  return (rows || []).reduce((total, row) => {
    const nilai = row?.total ?? nominal(row?.jumlah) * nominal(row?.harga)
    return total + nominal(nilai)
  }, 0)
}

/**
 * Ringkasan mengikuti susunan laporan tertulis:
 * Total Modal = Modal tersedia - Admin - Sisa uang di tabungan
 * Modal untuk MT II = Total Modal - Sewa - Pra panen + Penghasilan - Pasca panen
 */
export function hitungRingkasan(item = {}) {
  const modalTersedia = jumlahNominal(item.modals)
  const totalAdmin = jumlahNominal(item.biayaAdmin)
  const sisaUangDitabungan = jumlahNominal(item.sisaUangDitabungan)
  const totalModal = modalTersedia - totalAdmin - sisaUangDitabungan
  const totalSewa = jumlahNominal(item.biayaSewaLahan)
  const totalPekerja = jumlahPekerja(item.pekerja)
  const totalSaprotan = jumlahSaprotan(item.biayaSaprotan)
  const totalOperasional = jumlahNominal(item.biayaOperasional)
  const totalPraPanen = totalPekerja + totalSaprotan + totalOperasional
  const totalHasilPanen = jumlahNominal(item.hasilPanen)
  const totalParon = jumlahNominal(item.paron)
  const totalPenghasilan = totalHasilPanen + totalParon
  const totalUjroh = jumlahNominal(item.ujrohPelunasan)
  const totalBisaroh = jumlahNominal(item.bisarohZakat)
  const totalPascaPanen = totalUjroh + totalBisaroh
  const modalMT2 =
    totalModal - totalSewa - totalPraPanen + totalPenghasilan - totalPascaPanen

  return {
    modalTersedia,
    totalAdmin,
    sisaUangDitabungan,
    totalModal,
    totalSewa,
    totalPekerja,
    totalSaprotan,
    totalOperasional,
    totalPraPanen,
    totalHasilPanen,
    totalParon,
    totalPenghasilan,
    totalUjroh,
    totalBisaroh,
    totalPascaPanen,
    modalMT2,
  }
}

export function rupiahLaporan(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(nominal(value))
}

export function angkaLaporan(value) {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(nominal(value))
}

export function tanggalPanjang(value, { kapital = false } = {}) {
  const iso = tanggalInput(value)
  if (!iso) return '-'
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso

  const hasil = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return kapital ? hasil.toUpperCase() : hasil
}

export function hariTanggal(value) {
  const iso = tanggalInput(value)
  if (!iso) return '-'
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function judulMusimTanam(periode) {
  const nomor = Number(String(periode || '').split('/')[0])
  const urutan = {
    1: ['PERTAMA', 'I'],
    2: ['KEDUA', 'II'],
    3: ['KETIGA', 'III'],
    4: ['KEEMPAT', 'IV'],
    5: ['KELIMA', 'V'],
    6: ['KEENAM', 'VI'],
  }
  const [kata, romawi] = urutan[nomor] || [`KE-${nomor || '-'}`, String(nomor || '-')]
  return `MUSIM TANAM ${kata} (MT ${romawi})`
}
