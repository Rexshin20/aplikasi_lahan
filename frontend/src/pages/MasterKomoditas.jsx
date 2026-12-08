import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'
import LahanLayout from '../components/LahanLayout.jsx'

export default function MasterKomoditas() {
  const [items, setItems] = useState([])
  const [nama, setNama] = useState('')
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    try { setItems(await api.komoditas()) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function submit(event) {
    event.preventDefault()
    if (!nama.trim()) return setError('Nama jenis tanaman wajib diisi.')
    setSaving(true)
    setError('')
    try {
      if (editing) await api.updateKomoditas(editing.id, { nama: nama.trim() })
      else await api.createKomoditas({ nama: nama.trim() })
      setNama('')
      setEditing(null)
      await load()
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function remove(item) {
    if (!window.confirm(`Hapus jenis tanaman "${item.nama}"? Lahan yang memakai jenis tanaman ini akan menjadi tanpa jenis tanaman.`)) return
    try { await api.deleteKomoditas(item.id); await load() }
    catch (err) { setError(err.message) }
  }

  return (
    <LahanLayout title="Master Data Jenis Tanaman" subtitle="Data Lahan">
      {error && <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">{error}</div>}
      <section className="card-shadow mb-6 rounded-lg bg-white p-6">
        <h2 className="text-[18px] font-medium text-ink">{editing ? 'Ubah Jenis Tanaman' : 'Tambah Jenis Tanaman'}</h2>
        <p className="mb-4 mt-1 text-[13px] text-body">Kelola jenis tanaman, misalnya padi, jagung, atau kedelai.</p>
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <label className="block min-w-[240px] flex-1">
            <span className="mb-2 block text-[13px] font-medium text-ink">Nama Jenis Tanaman</span>
            <input value={nama} onChange={(event) => setNama(event.target.value)} placeholder="Contoh: Padi" className="h-11 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-brand" />
          </label>
          <button disabled={saving} className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-5 text-[13px] font-medium text-white disabled:opacity-60">
            <Icon name={editing ? 'save' : 'plus'} size={16} />{saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah'}
          </button>
          {editing && <button type="button" onClick={() => { setEditing(null); setNama('') }} className="h-11 rounded-[60px] border border-line px-5 text-[13px] text-body">Batal</button>}
        </form>
      </section>
      <section className="card-shadow overflow-hidden rounded-lg bg-white">
        <div className="border-b border-line px-6 py-4"><h2 className="text-[16px] font-medium text-ink">Daftar Jenis Tanaman</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-[13px]">
            <thead className="bg-[#f6f8fb] text-[12px] uppercase tracking-wide text-muted"><tr><th className="px-6 py-3 font-medium">Nama</th><th className="px-6 py-3 text-right font-medium">Aksi</th></tr></thead>
            <tbody className="divide-y divide-line">
              {loading && <tr><td colSpan={2} className="px-6 py-8 text-center text-body">Memuat jenis tanaman...</td></tr>}
              {!loading && !items.length && <tr><td colSpan={2} className="px-6 py-8 text-center text-body">Belum ada jenis tanaman.</td></tr>}
              {!loading && items.map((item) => <tr key={item.id} className="hover:bg-[#f9fbfd]"><td className="px-6 py-4 font-medium text-ink">{item.nama}</td><td className="px-6 py-3"><div className="flex justify-end gap-2"><button type="button" title="Ubah" aria-label={`Ubah ${item.nama}`} onClick={() => { setEditing(item); setNama(item.nama); setError('') }} className="flex h-8 w-8 items-center justify-center rounded-md bg-yellow-400 text-black transition-colors hover:bg-yellow-500"><Icon name="edit-2" size={15} /></button><button type="button" title="Hapus" aria-label={`Hapus ${item.nama}`} onClick={() => remove(item)} className="flex h-8 w-8 items-center justify-center rounded-md bg-red-600 text-white transition-colors hover:bg-red-700"><Icon name="trash-2" size={15} /></button></div></td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </LahanLayout>
  )
}
