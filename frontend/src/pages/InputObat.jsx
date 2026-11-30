import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import LahanLayout from '../components/LahanLayout.jsx'
import ObatForm from '../components/ObatForm.jsx'

export default function InputObat() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const [initial, setInitial] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!editId) {
      setInitial(null)
      return
    }
    api.obat()
      .then((data) => {
        const found = data.find((row) => String(row.id) === String(editId))
        setInitial(found || null)
        if (!found) setError('Data obat/saprotan tidak ditemukan.')
      })
      .catch((err) => setError(err.message))
  }, [editId])

  async function submit(form) {
    setSaving(true)
    setError('')
    try {
      if (editId) await api.updateObat(editId, form)
      else await api.createObat(form)
      navigate('/obat/view')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <LahanLayout
      title="Data Obat/Saprotan"
      subtitle={editId ? 'Ubah Obat/Saprotan' : 'Input Obat/Saprotan'}
      parentLabel="Obat/Saprotan"
      parentTo="/obat/view"
    >
      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}
      <ObatForm initial={initial} onSubmit={submit} saving={saving} />
    </LahanLayout>
  )
}
