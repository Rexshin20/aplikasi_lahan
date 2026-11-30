import { rupiah } from '../lib/format.js'

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

function angka(value) {
  return Number(String(value ?? '').replace(/[^\d]/g, '')) || 0
}

function formatNominal(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '')
  return digits ? `Rp ${Number(digits).toLocaleString('id-ID')}` : ''
}

export default function NominalForm({ label, description, totalLabel, value, onChange, placeholder }) {
  return (
    <section className="mt-7 border-t border-line pt-6">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h5 className="text-[16px] font-medium text-ink">{label}</h5>
        <p className="text-[13px] font-medium text-ink">{totalLabel}: {rupiah(angka(value))}</p>
      </div>
      <p className="mb-4 text-[13px] text-body">{description}</p>
      <label className="block max-w-sm">
        <span className="mb-2 block text-[13px] font-medium text-ink">Nominal</span>
        <input
          type="text"
          inputMode="numeric"
          className={inputClass}
          value={formatNominal(value)}
          onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, ''))}
          placeholder={placeholder}
        />
      </label>
    </section>
  )
}
