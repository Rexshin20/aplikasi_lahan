import Icon from './Icon.jsx'
import { rupiah } from '../lib/format.js'

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

function angka(value) {
  return Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-medium text-ink">
        {label} {required && <span className="text-danger">*</span>}
      </span>
      {children}
    </label>
  )
}

export default function RincianSaprotanForm({ rows = [], onChange, obatOptions = [] }) {
  const total = rows.reduce((sum, row) => sum + angka(row.jumlah) * angka(row.harga), 0)

  function update(index, key, value) {
    onChange(rows.map((row, position) => (position === index ? { ...row, [key]: value } : row)))
  }

  function add() {
    onChange([
      ...rows,
      {
        key: `saprotan-${Date.now()}-${rows.length}`,
        tanggal: '',
        namaObatAlat: '',
        jumlah: '',
        harga: '',
        keterangan: '',
        toko: '',
      },
    ])
  }

  function remove(index) {
    onChange(rows.filter((_, position) => position !== index))
  }

  return (
    <section className="mt-7 border-t border-line pt-6">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h5 className="text-[16px] font-medium text-ink">Biaya Saprotan</h5>
        <p className="text-[13px] font-medium text-ink">Total biaya saprotan: {rupiah(total)}</p>
      </div>
      <p className="mb-4 text-[13px] text-body">
        Catat obat atau alat yang dibeli. Total dihitung dari jumlah dikali harga.
      </p>

      {rows.length === 0 && (
        <p className="mb-4 rounded-md border border-line bg-[#fcfdff] px-4 py-3 text-[13px] text-body">
          Belum ada biaya saprotan. Klik Tambah Biaya Saprotan untuk mengisinya.
        </p>
      )}

      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.id || row.key || index} className="rounded-md border border-line bg-[#fcfdff] p-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Tanggal" required>
                <input
                  type="date"
                  className={inputClass}
                  value={row.tanggal || ''}
                  onChange={(event) => update(index, 'tanggal', event.target.value)}
                />
              </Field>
              <Field label="Nama Obat/Alat" required>
                <select
                  className={inputClass}
                  value={row.namaObatAlat || ''}
                  onChange={(event) => update(index, 'namaObatAlat', event.target.value)}
                >
                  <option value="">-- Pilih Obat/Alat --</option>
                  {[
                    ...new Set(
                      [
                        ...obatOptions.map((obat) => obat.nama).filter(Boolean),
                        row.namaObatAlat,
                      ].filter(Boolean),
                    ),
                  ].map((nama) => (
                    <option key={nama} value={nama}>{nama}</option>
                  ))}
                </select>
              </Field>
              <Field label="Jumlah" required>
                <input
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  className={inputClass}
                  value={row.jumlah ?? ''}
                  onChange={(event) => update(index, 'jumlah', event.target.value)}
                  placeholder="Contoh: 2"
                />
              </Field>
              <Field label="Harga" required>
                <input
                  type="text"
                  inputMode="numeric"
                  className={inputClass}
                  value={row.harga ? rupiah(angka(row.harga)) : ''}
                  onChange={(event) =>
                    update(index, 'harga', event.target.value.replace(/[^\d]/g, ''))
                  }
                  placeholder="Contoh: Rp 5.000"
                />
              </Field>
              <Field label="Total">
                <div className="flex h-11 items-center rounded-md border border-line bg-[#f6f8fb] px-3 text-[13px] text-ink">
                  {rupiah(angka(row.jumlah) * angka(row.harga))}
                </div>
              </Field>
              <Field label="Keterangan">
                <input
                  className={inputClass}
                  value={row.keterangan || ''}
                  onChange={(event) => update(index, 'keterangan', event.target.value)}
                  placeholder="Contoh: Untuk hama wereng"
                />
              </Field>
              <Field label="Toko">
                <input
                  className={inputClass}
                  value={row.toko || ''}
                  onChange={(event) => update(index, 'toko', event.target.value)}
                  placeholder="Contoh: Toko Tani Makmur"
                />
              </Field>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => remove(index)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line px-4 text-[13px] text-danger transition-colors hover:border-danger hover:bg-danger/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <Icon name="trash-2" size={15} />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={add}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-md border border-dashed border-line px-4 text-[13px] text-brand transition-colors hover:border-brand hover:bg-brand/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        <Icon name="plus" size={16} />
        Tambah Biaya Saprotan
      </button>
    </section>
  )
}
