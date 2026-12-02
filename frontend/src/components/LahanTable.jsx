import { useState } from 'react'
import Icon from './Icon.jsx'

export default function LahanTable({ items = [], loading, onEdit, onDelete }) {
  const [search, setSearch] = useState('')

  const filtered = items.filter((item) =>
    [item.nama, item.komoditas, item.pengelola, item.lokasi, item.pemilik]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  return (
    <div className="card-shadow mb-[30px] rounded-lg bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
        <h4 className="text-[18px] font-medium text-ink">Daftar Lahan</h4>
        <label className="flex h-11 w-full items-center gap-2 rounded-md border border-line px-3 sm:w-72">
          <Icon name="search" size={16} className="text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari lahan, pengelola, pemilik..."
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-[13px]">
          <thead className="bg-[#f6f8fb] text-[12px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Nama Lahan</th>
              <th className="px-4 py-3 font-medium">Komoditas</th>
              <th className="px-4 py-3 font-medium">Pengelola</th>
              <th className="px-4 py-3 font-medium">Lokasi Lahan</th>
              <th className="px-4 py-3 font-medium">Pemilik Lahan</th>
              <th className="px-4 py-3 font-medium">Luas Lahan</th>
              <th className="px-6 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-body">Memuat data lahan...</td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-body">
                  {items.length ? 'Tidak ada lahan yang cocok.' : 'Belum ada data lahan.'}
                </td>
              </tr>
            )}
            {!loading &&
              filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#f9fbfd]">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-ink">{item.nama}</td>
                  <td className="px-4 py-4 text-body">{item.komoditas || '-'}</td>
                  <td className="px-4 py-4 text-body">{item.pengelola}</td>
                  <td className="px-4 py-4 text-body">{item.lokasi}</td>
                  <td className="px-4 py-4 text-body">{item.pemilik}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{item.luas}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit?.(item)}
                        title="Ubah"
                        aria-label={`Ubah ${item.nama}`}
                        className="flex h-11 w-11 items-center justify-center rounded-md bg-[#fff3cf] text-[#8a5a00] transition-colors hover:bg-[#ffe6a8]"
                      >
                        <Icon name="edit-2" size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(item)}
                        title="Hapus"
                        aria-label={`Hapus ${item.nama}`}
                        className="flex h-11 w-11 items-center justify-center rounded-md bg-[#ffe8ed] text-[#b3123b] transition-colors hover:bg-[#ffd6e0]"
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
