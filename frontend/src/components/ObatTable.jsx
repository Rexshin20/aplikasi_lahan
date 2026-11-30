import { useState } from 'react'
import Icon from './Icon.jsx'

export default function ObatTable({ items = [], loading, onEdit, onDelete }) {
  const [search, setSearch] = useState('')

  const filtered = items.filter((item) =>
    [item.nama, item.beratBersih]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  return (
    <div className="card-shadow mb-[30px] rounded-lg bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
        <h4 className="text-[18px] font-medium text-ink">Daftar Obat/Saprotan</h4>
        <label className="flex h-11 w-full items-center gap-2 rounded-md border border-line px-3 sm:w-72">
          <Icon name="search" size={16} className="text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau berat bersih..."
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand/25"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[13px]">
          <thead className="bg-[#f6f8fb] text-[12px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Nama Obat/Saprotan</th>
              <th className="px-4 py-3 font-medium">Berat Bersih</th>
              <th className="px-6 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading && (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-body">Memuat data obat/saprotan...</td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-body">
                  {items.length ? 'Tidak ada obat/saprotan yang cocok.' : 'Belum ada data obat/saprotan.'}
                </td>
              </tr>
            )}
            {!loading &&
              filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#f9fbfd]">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-ink">{item.nama}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-body">{item.beratBersih || '-'}</td>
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
