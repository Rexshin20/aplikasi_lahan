import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import LahanForm from '../components/LahanForm.jsx'
import LahanLayout from '../components/LahanLayout.jsx'

export default function InputLahan() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const [initial, setInitial] = useState(null)
  const [komoditasOptions, setKomoditasOptions] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.komoditas().then(setKomoditasOptions).catch((err) => setError(err.message))
    if (!editId) {
      setInitial(null)
      return
    }
    api.lahan()
      .then((data) => {
        const found = data.find((row) => String(row.id) === String(editId))
        setInitial(found || null)
        if (!found) setError('Data lahan tidak ditemukan.')
      })
      .catch((err) => setError(err.message))
  }, [editId])

  async function submit(form) {
    setSaving(true)
    setError('')
    try {
      if (editId) await api.updateLahan(editId, form)
      else await api.createLahan(form)
      navigate('/lahan/view')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <LahanLayout title="Data Lahan" subtitle={editId ? 'Ubah Lahan' : 'Input Lahan'}>
      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}
      <LahanForm initial={initial} komoditasOptions={komoditasOptions} onSubmit={submit} saving={saving} />
    </LahanLayout>
  )
}
