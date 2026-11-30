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

export default function RincianPekerjaForm({ rows = [], onChange }) {
  const total = rows.reduce((sum, row) => sum + angka(row.jumlahTenagaKerja) * angka(row.upahPekerja), 0)

  function update(index, key, value) {
    onChange(rows.map((row, position) => (position === index ? { ...row, [key]: value } : row)))
  }

  function add() {
    onChange([
      ...rows,
      {
        key: `pekerja-${Date.now()}-${rows.length}`,
        tanggal: '',
        kegiatan: '',
        jumlahTenagaKerja: '',
        upahPekerja: '',
      },
    ])
  }

  function remove(index) {
    onChange(rows.filter((_, position) => position !== index))
  }

  return (
    <section className="mt-7 border-t border-line pt-6">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h5 className="text-[16px] font-medium text-ink">Biaya Pekerja</h5>
        <p className="text-[13px] font-medium text-ink">Total biaya pekerja: {rupiah(total)}</p>
      </div>
      <p className="mb-4 text-[13px] text-body">
        Catat pekerjaan lapangan. Jumlah upah dihitung dari jumlah tenaga kerja dikali upah pekerja.
      </p>

      {rows.length === 0 && (
        <p className="mb-4 rounded-md border border-line bg-[#fcfdff] px-4 py-3 text-[13px] text-body">
          Belum ada biaya pekerja. Klik Tambah Biaya Pekerja untuk mengisinya.
        </p>
      )}

      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.id || row.key || index} className="rounded-md border border-line bg-[#fcfdff] p-4">
            <div className="grid gap-4 lg:grid-cols-[150px_minmax(0,1fr)_130px_150px_150px_auto] lg:items-end">
              <Field label="Tanggal" required>
                <input
                  type="date"
                  className={inputClass}
                  value={row.tanggal || ''}
                  onChange={(event) => update(index, 'tanggal', event.target.value)}
                />
              </Field>
              <Field label="Kegiatan" required>
                <input
                  className={inputClass}
                  value={row.kegiatan || ''}
                  onChange={(event) => update(index, 'kegiatan', event.target.value)}
                  placeholder="Contoh: Bajak sawah"
                />
              </Field>
              <Field label="Jumlah Tenaga Kerja" required>
                <input
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  className={inputClass}
                  value={row.jumlahTenagaKerja ?? ''}
                  onChange={(event) => update(index, 'jumlahTenagaKerja', event.target.value)}
                  placeholder="Contoh: 4"
                />
              </Field>
              <Field label="Upah Pekerja" required>
                <input
                  type="text"
                  inputMode="numeric"
                  className={inputClass}
                  value={row.upahPekerja ? rupiah(angka(row.upahPekerja)) : ''}
                  onChange={(event) =>
                    update(index, 'upahPekerja', event.target.value.replace(/[^\d]/g, ''))
                  }
                  placeholder="Contoh: Rp 5.000"
                />
              </Field>
              <Field label="Jumlah Upah">
                <div className="flex h-11 items-center rounded-md border border-line bg-[#f6f8fb] px-3 text-[13px] text-ink">
                  {rupiah(angka(row.jumlahTenagaKerja) * angka(row.upahPekerja))}
                </div>
              </Field>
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
        Tambah Biaya Pekerja
      </button>
    </section>
  )
}
