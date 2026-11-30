import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

const emptyForm = {
  nama: '',
  beratBersih: '',
}

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25'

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

export default function ObatForm({ initial, onSubmit, saving }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(initial ? { ...emptyForm, ...initial } : emptyForm)
  }, [initial])

  function change(key, value) {
    setForm((state) => ({ ...state, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.nama.trim() || !form.beratBersih.trim()) {
      setError('Nama obat/saprotan dan berat bersih wajib diisi.')
      return
    }
    setError('')
    onSubmit({
      nama: form.nama.trim(),
      beratBersih: form.beratBersih.trim(),
    })
  }

  return (
    <form onSubmit={submit} className="card-shadow mb-[30px] rounded-lg bg-white p-6">
      <h4 className="mb-1 text-[18px] font-medium text-ink">Data Obat/Saprotan</h4>
      <p className="mb-5 text-[13px] text-body">Isi nama obat/saprotan dan berat bersihnya.</p>

      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nama Obat/Saprotan" required>
          <input
            className={inputClass}
            value={form.nama}
            onChange={(event) => change('nama', event.target.value)}
            placeholder="Contoh: Insektisida Padi"
          />
        </Field>
        <Field label="Berat Bersih" required>
          <input
            type="text"
            className={inputClass}
            value={form.beratBersih}
            onChange={(event) => change('beratBersih', event.target.value)}
            placeholder="Contoh: 1 liter"
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="save" size={16} />
          {saving ? 'Menyimpan...' : 'Simpan Obat/Saprotan'}
        </button>
        <Link
          to="/obat/view"
          className="inline-flex h-11 items-center rounded-[60px] border border-line px-6 text-[13px] text-body transition-colors hover:text-brand"
        >
          Kembali
        </Link>
      </div>
    </form>
  )
}
