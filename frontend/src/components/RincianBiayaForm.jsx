import Icon from './Icon.jsx'
import { rupiah } from '../lib/format.js'

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

function angka(value) {
  return Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0
}

function formatNominal(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '')
  return digits ? `Rp ${Number(digits).toLocaleString('id-ID')}` : ''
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

export default function RincianBiayaForm({
  label,
  description,
  totalLabel,
  rows = [],
  onChange,
  addLabel,
  emptyText,
  placeholder,
}) {
  const total = rows.reduce((sum, row) => sum + angka(row.nominal), 0)

  function update(index, key, value) {
    onChange(rows.map((row, position) => (position === index ? { ...row, [key]: value } : row)))
  }

  function add() {
    onChange([
      ...rows,
      { key: `baru-${Date.now()}-${rows.length}`, tanggal: '', rincian: '', nominal: '' },
    ])
  }

  function remove(index) {
    onChange(rows.filter((_, position) => position !== index))
  }

  return (
    <section className="mt-7 border-t border-line pt-6">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h5 className="text-[16px] font-medium text-ink">{label}</h5>
        <p className="text-[13px] font-medium text-ink">{totalLabel}: {rupiah(total)}</p>
      </div>
      <p className="mb-4 text-[13px] text-body">{description}</p>

      {rows.length === 0 && (
        <p className="mb-4 rounded-md border border-line bg-[#fcfdff] px-4 py-3 text-[13px] text-body">
          {emptyText}
        </p>
      )}

      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.id || row.key || index} className="rounded-md border border-line bg-[#fcfdff] p-4">
            <div className="grid gap-4 md:grid-cols-[160px_minmax(0,1fr)_180px_auto] md:items-end">
              <Field label="Tanggal" required>
                <input
                  type="date"
                  className={inputClass}
                  value={row.tanggal || ''}
                  onChange={(event) => update(index, 'tanggal', event.target.value)}
                />
              </Field>
              <Field label="Rincian" required>
                <input
                  className={inputClass}
                  value={row.rincian || ''}
                  onChange={(event) => update(index, 'rincian', event.target.value)}
                  placeholder={placeholder}
                />
              </Field>
              <Field label="Nominal" required>
                <input
                  type="text"
                  inputMode="numeric"
                  className={inputClass}
                  value={formatNominal(row.nominal)}
                  onChange={(event) =>
                    update(index, 'nominal', event.target.value.replace(/[^\d]/g, ''))
                  }
                  placeholder="Contoh: Rp 5.000"
                />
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
        {addLabel}
      </button>
    </section>
  )
}
