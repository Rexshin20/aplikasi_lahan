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
  const totalUjrohPelunasan = totalUjroh + totalPelunasan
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
    totalUjrohPelunasan,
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
    1: 'PERTAMA',
    2: 'KEDUA',
    3: 'KETIGA',
    4: 'KEEMPAT',
    5: 'KELIMA',
    6: 'KEENAM',
    7: 'KETUJUH',
    8: 'KEDELAPAN',
    9: 'KESEMBILAN',
    10: 'KESEPULUH',
    11: 'KESEBELAS',
    12: 'KE-DUA BELAS',
  }
  const tabelRomawi = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]

  function romawi(angka) {
    if (!Number.isInteger(angka) || angka < 1) return String(angka || '-')
    let sisa = angka
    let hasil = ''
    for (const [nilai, simbol] of tabelRomawi) {
      while (sisa >= nilai) {
        hasil += simbol
        sisa -= nilai
      }
    }
    return hasil
  }

  const kata = urutan[nomor] || `KE-${nomor || '-'}`
  return `MUSIM TANAM ${kata} (MT ${romawi(nomor)})`
}
