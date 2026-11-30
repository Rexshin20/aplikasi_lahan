import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import ViewLahan from './pages/ViewLahan.jsx'
import InputLahan from './pages/InputLahan.jsx'
import MusimTanam from './pages/MusimTanam.jsx'
import ViewObat from './pages/ViewObat.jsx'
import InputObat from './pages/InputObat.jsx'

function Protected({ children }) {
  const token = localStorage.getItem('lahan_token')

  if (!token || token === 'demo-token') {
    localStorage.removeItem('lahan_token')
    localStorage.removeItem('lahan_user')
    return <Navigate to="/login" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />
      <Route path="/lahan" element={<Navigate to="/lahan/view" replace />} />
      <Route
        path="/lahan/view"
        element={
          <Protected>
            <ViewLahan />
          </Protected>
        }
      />
      <Route
        path="/lahan/input"
        element={
          <Protected>
            <InputLahan />
          </Protected>
        }
      />
      <Route path="/aplikasi" element={<Navigate to="/aplikasi/musim-tanam" replace />} />
      <Route
        path="/aplikasi/musim-tanam"
        element={
          <Protected>
            <MusimTanam />
          </Protected>
        }
      />
      <Route path="/obat" element={<Navigate to="/obat/view" replace />} />
      <Route
        path="/obat/view"
        element={
          <Protected>
            <ViewObat />
          </Protected>
        }
      />
      <Route
        path="/obat/input"
        element={
          <Protected>
            <InputObat />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
