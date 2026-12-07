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
 * Total Modal = Pembiayaan + Hasil Panen
 * Laba/Rugi = Hasil Panen - Total Biaya
 * Modal Akhir = Total Modal - Total Biaya
 */
export function hitungRingkasan(item = {}) {
  const totalPembiayaan = jumlahNominal(item.modals)
  const totalHasilPanen = jumlahNominal(item.hasilPanen)
  const totalModal = totalPembiayaan + totalHasilPanen
  const totalAdmin = jumlahNominal(item.biayaAdmin)
  const totalSewa = jumlahNominal(item.biayaSewaLahan)
  const totalUjroh = jumlahNominal(item.ujroh)
  const totalPelunasan = jumlahNominal(item.pelunasan)
  const totalPekerja = jumlahPekerja(item.pekerja)
  const totalSaprotan = jumlahSaprotan(item.biayaSaprotan)
  const totalOperasional = jumlahNominal(item.biayaOperasional)
  const totalBisaroh = jumlahNominal(item.bisarohZakat)
  const totalBiaya =
    totalAdmin +
    totalSewa +
    totalUjroh +
    totalPelunasan +
    totalPekerja +
    totalSaprotan +
    totalOperasional +
    totalBisaroh
  const labaRugi = totalHasilPanen - totalBiaya
  const modalAkhir = totalModal - totalBiaya

  return {
    totalPembiayaan,
    totalHasilPanen,
    totalModal,
    totalAdmin,
    totalSewa,
    totalUjroh,
    totalPelunasan,
    totalPekerja,
    totalSaprotan,
    totalOperasional,
    totalBisaroh,
    totalBiaya,
    labaRugi,
    modalAkhir,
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
