import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'

const emptyForm = {
  nama: '',
  pengelola: '',
  lokasi: '',
  pemilik: '',
  luas: '',
}

const inputClass =
  'h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand'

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

export default function LahanForm({ initial, komoditasOptions = [], onSubmit, saving }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [opsiKomoditas, setOpsiKomoditas] = useState(komoditasOptions)

  useEffect(() => {
    setForm(initial ? { ...emptyForm, ...initial } : emptyForm)
  }, [initial])

  useEffect(() => {
    setOpsiKomoditas(komoditasOptions)
  }, [komoditasOptions])

  function change(key, value) {
    setForm((state) => ({ ...state, [key]: value }))
  }

  async function changeKomoditas(value) {
    if (value !== '__baru') {
      change('komoditasId', value)
      return
    }
    const nama = window.prompt('Nama jenis tanaman baru (misalnya: Kedelai)')
    if (!nama?.trim()) return
    try {
      const baru = await api.createKomoditas({ nama: nama.trim() })
      setOpsiKomoditas((state) =>
        state.some((item) => item.id === baru.id) ? state : [...state, baru],
      )
      change('komoditasId', String(baru.id))
      setError('')
    } catch (err) {
      setError(err.message || 'Gagal menambah jenis tanaman.')
    }
  }

  function submit(event) {
    event.preventDefault()
    if (!form.nama.trim() || !form.pengelola.trim() || !form.lokasi.trim() || !form.pemilik.trim()) {
      setError('Nama lahan, pengelola, lokasi, dan pemilik wajib diisi.')
      return
    }
    if (!form.luas.trim()) {
      setError('Luas lahan wajib diisi.')
      return
    }
    setError('')
    onSubmit({
      nama: form.nama.trim(),
      pengelola: form.pengelola.trim(),
      lokasi: form.lokasi.trim(),
      pemilik: form.pemilik.trim(),
      luas: form.luas.trim(),
      komoditasId: form.komoditasId ? Number(form.komoditasId) : null,
    })
  }

  return (
    <form onSubmit={submit} className="card-shadow mb-[30px] rounded-lg bg-white p-6">
      <h4 className="mb-1 text-[18px] font-medium text-ink">Identitas Lahan</h4>
      <p className="mb-5 text-[13px] text-body">Isi data tetap milik lahan ini.</p>

      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nama Lahan" required>
          <input
            className={inputClass}
            value={form.nama}
            onChange={(event) => change('nama', event.target.value)}
            placeholder="Contoh: Sawah Utara"
          />
        </Field>
        <Field label="Pengelola" required>
          <input
            className={inputClass}
            value={form.pengelola}
            onChange={(event) => change('pengelola', event.target.value)}
            placeholder="Nama pengelola lahan"
          />
        </Field>
        <Field label="Lokasi Lahan" required>
          <input
            className={inputClass}
            value={form.lokasi}
            onChange={(event) => change('lokasi', event.target.value)}
            placeholder="Desa, kecamatan, kota"
          />
        </Field>
        <Field label="Pemilik Lahan" required>
          <input
            className={inputClass}
            value={form.pemilik}
            onChange={(event) => change('pemilik', event.target.value)}
            placeholder="Nama pemilik lahan"
          />
        </Field>
        <Field label="Luas Lahan" required>
          <input
            type="text"
            className={inputClass}
            value={form.luas}
            onChange={(event) => change('luas', event.target.value)}
            placeholder="Contoh: 2,5 hektar"
          />
        </Field>
        <Field label="Jenis Tanaman">
          <select
            className={inputClass}
            value={form.komoditasId || ''}
            onChange={(event) => changeKomoditas(event.target.value)}
          >
            <option value="">-- Pilih Jenis Tanaman --</option>
            {opsiKomoditas.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
            <option value="__baru">+ Tambah jenis tanaman baru...</option>
          </select>
        </Field>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="save" size={16} />
          {saving ? 'Menyimpan...' : 'Simpan Lahan'}
        </button>
        <Link
          to="/lahan/view"
          className="inline-flex h-11 items-center rounded-[60px] border border-line px-6 text-[13px] text-body transition-colors hover:text-brand"
        >
          Kembali
        </Link>
      </div>
    </form>
  )
}
