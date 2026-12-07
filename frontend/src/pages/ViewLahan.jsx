import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'
import LahanLayout from '../components/LahanLayout.jsx'
import LahanTable from '../components/LahanTable.jsx'

export default function ViewLahan() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.lahan()
      .then((data) => active && setItems(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  async function remove(item) {
    try {
      const catatan = await api.musimTanam()
      const jumlah = catatan.filter((row) => row.lahanId === item.id).length
      if (jumlah > 0) {
        setError(
          `Lahan "${item.nama}" masih memiliki ${jumlah} catatan musim tanam. Hapus catatan musim tanamnya terlebih dahulu.`,
        )
        return
      }
      if (!window.confirm(`Hapus lahan "${item.nama}"?`)) return
      await api.deleteLahan(item.id)
      setItems((state) => state.filter((row) => row.id !== item.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <LahanLayout
      title="Data Lahan"
      subtitle="View Lahan"
      actions={
        <Link
          to="/lahan/input"
          className="inline-flex h-11 items-center gap-2 rounded-[60px] bg-brand px-6 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
        >
          <Icon name="plus" size={16} />
          Input Lahan
        </Link>
      }
    >
      {error && (
        <div className="mb-5 rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-[13px] text-danger">
          {error}
        </div>
      )}
      <LahanTable
        items={items}
        loading={loading}
        onEdit={(item) => navigate(`/lahan/input?edit=${item.id}`)}
        onDelete={remove}
      />
    </LahanLayout>
  )
}
