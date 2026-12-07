import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { rupiah, tanggalPendek } from '../lib/format.js'

function labelMusim(periode) {
  const [musim, tahun] = String(periode || '').split('/')
  if (!musim) return '-'
  return tahun ? `Musim ${musim} · ${tahun}` : `Musim ${musim}`
}

function totalGroup(item, key) {
  return (item[key] || []).reduce((sum, row) => sum + (Number(row.nominal) || 0), 0)
}

function totalSaprotan(item) {
  return (item.biayaSaprotan || []).reduce(
    (sum, row) => sum + Number(row.total || 0),
    0,
  )
}

function totalPekerja(item) {
  return (item.pekerja || []).reduce(
    (sum, row) => sum + Number(row.jumlahTenagaKerja || 0) * Number(row.upahPekerja || 0),
    0,
  )
}

function totalModal(item) {
  return totalGroup(item, 'modals') + totalGroup(item, 'hasilPanen')
}

function totalBiaya(item) {
  return (
    totalGroup(item, 'biayaAdmin') +
    totalGroup(item, 'biayaSewaLahan') +
    totalGroup(item, 'ujroh') +
    totalGroup(item, 'pelunasan') +
    totalPekerja(item) +
    totalSaprotan(item) +
    totalGroup(item, 'biayaOperasional') +
    totalGroup(item, 'bisarohZakat')
  )
}

function labaRugi(item) {
  return totalGroup(item, 'hasilPanen') - totalBiaya(item)
}

function labelLabaRugi(item) {
  const nilai = labaRugi(item)
  return nilai > 0 ? 'laba' : nilai < 0 ? 'rugi' : 'impas'
}

export default function MusimTanamTable({ items = [], loading, onEdit, onDelete }) {
  const [search, setSearch] = useState('')

  const filtered = items.filter((item) =>
    [
      item.namaLahan,
      item.komoditas,
      item.periode,
      labelMusim(item.periode),
      labelLabaRugi(item),
      item.tanggalMulai,
      item.tanggalPanen,
      ...[
        'modals',
        'sisaUangDitabungan',
        'biayaAdmin',
        'biayaSewaLahan',
        'ujroh',
        'pelunasan',
        'biayaOperasional',
        'hasilPanen',
        'bisarohZakat',
      ].flatMap((key) => (item[key] || []).map((row) => row.rincian)),
      ...(item.biayaSaprotan || []).flatMap((row) => [row.namaObatAlat, row.keterangan, row.toko]),
      ...(item.pekerja || []).map((row) => row.kegiatan),
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  return (
    <div className="card-shadow mb-[30px] rounded-lg bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
        <div>
          <h4 className="text-[18px] font-medium text-ink">Catatan Musim Tanam</h4>
          <p className="mt-1 text-[13px] text-body">Kegiatan tanam yang sudah dicatat per usaha tani.</p>
        </div>
        <label className="flex h-11 w-full items-center gap-2 rounded-md border border-line px-3 sm:w-72">
          <Icon name="search" size={16} className="text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari usaha tani atau musim..."
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/25"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[2500px] text-left text-[13px]">
          <thead className="bg-[#f6f8fb] text-[12px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Identitas Usaha Tani</th>
              <th className="px-4 py-3 font-medium">Tanggal Mulai Tanam</th>
              <th className="px-4 py-3 font-medium">Tanggal Panen</th>
              <th className="px-4 py-3 font-medium">Musim Tanam</th>
              <th className="px-4 py-3 font-medium">Total Modal</th>
              <th className="px-4 py-3 font-medium">Sisa Uang di Tabungan</th>
              <th className="px-4 py-3 font-medium">Total Hasil Panen</th>
              <th className="px-4 py-3 font-medium">Total Biaya Admin</th>
              <th className="px-4 py-3 font-medium">Total Biaya Sewa Lahan</th>
              <th className="px-4 py-3 font-medium">Total Ujroh</th>
              <th className="px-4 py-3 font-medium">Total Pelunasan</th>
              <th className="px-4 py-3 font-medium">Total Biaya Pekerja</th>
              <th className="px-4 py-3 font-medium">Total Biaya Saprotan</th>
              <th className="px-4 py-3 font-medium">Total Biaya Operasional</th>
              <th className="px-4 py-3 font-medium">Total Bisaroh &amp; Zakat</th>
              <th className="px-4 py-3 font-medium">Laba/Rugi</th>
              <th className="px-4 py-3 font-medium">Modal Akhir</th>
              <th className="sticky right-0 z-20 w-[148px] min-w-[148px] bg-[#f6f8fb] px-3 py-3 text-center font-medium shadow-[-8px_0_12px_-10px_rgba(16,24,40,0.35)]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading && (
              <tr>
                <td colSpan={18} className="px-6 py-10 text-center text-body">Memuat catatan musim tanam...</td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={18} className="px-6 py-10 text-center text-body">
                  {items.length ? 'Tidak ada catatan yang cocok.' : 'Belum ada catatan musim tanam.'}
                </td>
              </tr>
            )}
            {!loading &&
              filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#f9fbfd]">
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="font-medium text-ink">{item.namaLahan}</div>
                    {item.komoditas && (
                      <div className="mt-0.5 text-[12px] font-normal text-muted">{item.komoditas}</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{tanggalPendek(item.tanggalMulai)}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{tanggalPendek(item.tanggalPanen)}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{labelMusim(item.periode)}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalModal(item))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'sisaUangDitabungan'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'hasilPanen'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'biayaAdmin'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'biayaSewaLahan'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'ujroh'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'pelunasan'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalPekerja(item))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalSaprotan(item))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'biayaOperasional'))}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{rupiah(totalGroup(item, 'bisarohZakat'))}</td>
                  <td
                    className={`whitespace-nowrap px-4 py-4 font-medium ${
                      labaRugi(item) > 0 ? 'text-success' : labaRugi(item) < 0 ? 'text-danger' : 'text-ink'
                    }`}
                  >
                    {rupiah(labaRugi(item))}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-medium text-ink">{rupiah(totalModal(item) - totalBiaya(item))}</td>
                  <td className="sticky right-0 z-10 w-[148px] min-w-[148px] bg-white px-3 py-4 shadow-[-8px_0_12px_-10px_rgba(16,24,40,0.35)]">
                    <div className="flex items-center justify-center gap-1.5">
                    <Link
                      to={`/aplikasi/musim-tanam/${item.id}/laporan`}
                      aria-label="Lihat laporan"
                      title="Laporan"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-green-600 text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      <Icon name="file-text" size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit?.(item)}
                      aria-label="Ubah catatan"
                      title="Ubah"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-yellow-400 text-black transition-colors hover:bg-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      <Icon name="edit-2" size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete?.(item)}
                      aria-label="Hapus catatan"
                      title="Hapus"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-red-600 text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      <Icon name="trash-2" size={16} />
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
