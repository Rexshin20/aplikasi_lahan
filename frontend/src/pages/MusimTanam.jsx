import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'
import LahanLayout from '../components/LahanLayout.jsx'
import MusimTanamForm from '../components/MusimTanamForm.jsx'
import MusimTanamTable from '../components/MusimTanamTable.jsx'

export default function MusimTanam() {
  const [items, setItems] = useState([])
  const [lahanOptions, setLahanOptions] = useState([])
  const [obatOptions, setObatOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([api.musimTanam(), api.lahan(), api.obat()])
      .then(([catatan, lahan, obat]) => {
        setItems(catatan)
        setLahanOptions(lahan)
        setObatOptions(obat)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function openCreate() {
    setEditing(null)
    setShowForm(true)
  }

  function openEdit(item) {
    setEditing(item)
    setShowForm(true)
  }

  function closeForm() {
    setEditing(null)
    setShowForm(false)
  }

  async function submit(form) {
    setSaving(true)
    setError('')
    try {
      if (editing) await api.updateMusimTanam(editing.id, form)
      else await api.createMusimTanam(form)
      closeForm()
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(item) {
    if (!window.confirm(`Hapus catatan musim tanam periode "${item.periode}" untuk lahan "${item.namaLahan}"?`)) return
    try {
      await api.deleteMusimTanam(item.id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <LahanLayout
      title="Catat Musim Tanam"
      subtitle="Aplikasi"
      parentLabel="Aplikasi"
      parentTo="/aplikasi/musim-tanam"
      actions={!showForm && (
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          <Icon name="plus" size={16} />
          Tambah Catatan
        </button>
      )}
    >
      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}
      {showForm && (
        <MusimTanamForm
          lahanOptions={lahanOptions}
          obatOptions={obatOptions}
          items={items}
          initial={editing}
          onSubmit={submit}
          onCancel={closeForm}
          saving={saving}
        />
      )}
      {!showForm && <MusimTanamTable items={items} loading={loading} onEdit={openEdit} onDelete={remove} />}
    </LahanLayout>
  )
}
