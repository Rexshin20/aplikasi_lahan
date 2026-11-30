import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'
import LahanLayout from '../components/LahanLayout.jsx'
import ObatTable from '../components/ObatTable.jsx'

export default function ViewObat() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.obat()
      .then((data) => active && setItems(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  async function remove(item) {
    if (!window.confirm(`Hapus obat/saprotan "${item.nama}"?`)) return
    try {
      await api.deleteObat(item.id)
      setItems((state) => state.filter((row) => row.id !== item.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <LahanLayout
      title="Data Obat/Saprotan"
      subtitle="View Obat/Saprotan"
      parentLabel="Obat/Saprotan"
      parentTo="/obat/view"
      actions={
        <Link
          to="/obat/input"
          className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} />
          Input Obat/Saprotan
        </Link>
      }
    >
      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}
      <ObatTable
        items={items}
        loading={loading}
        onEdit={(item) => navigate(`/obat/input?edit=${item.id}`)}
        onDelete={remove}
      />
    </LahanLayout>
  )
}
