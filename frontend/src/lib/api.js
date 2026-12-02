const API_URL = import.meta.env.VITE_API_URL || ''

function token() {
  return localStorage.getItem('lahan_token')
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
      ...options.headers,
    },
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login') {
      localStorage.removeItem('lahan_token')
      localStorage.removeItem('lahan_user')
      window.location.assign('/login?expired=1')
      throw new Error(payload.message || 'Sesi berakhir. Silakan masuk kembali.')
    }
    throw new Error(payload.message || `Request gagal (${response.status})`)
  }
  return payload
}

export const api = {
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request('/api/auth/me'),
  stats: () => request('/api/dashboard/stats'),
  leaders: () => request('/api/dashboard/leaders'),
  lahan: () => request('/api/lahan'),
  komoditas: () => request('/api/komoditas'),
  createKomoditas: (data) => request('/api/komoditas', { method: 'POST', body: JSON.stringify(data) }),
  updateKomoditas: (id, data) => request(`/api/komoditas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteKomoditas: (id) => request(`/api/komoditas/${id}`, { method: 'DELETE' }),
  createLahan: (data) =>
    request('/api/lahan', { method: 'POST', body: JSON.stringify(data) }),
  updateLahan: (id, data) =>
    request(`/api/lahan/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLahan: (id) => request(`/api/lahan/${id}`, { method: 'DELETE' }),
  musimTanam: () => request('/api/musim-tanam'),
  createMusimTanam: (data) =>
    request('/api/musim-tanam', { method: 'POST', body: JSON.stringify(data) }),
  updateMusimTanam: (id, data) =>
    request(`/api/musim-tanam/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMusimTanam: (id) => request(`/api/musim-tanam/${id}`, { method: 'DELETE' }),
  obat: () => request('/api/obat'),
  createObat: (data) => request('/api/obat', { method: 'POST', body: JSON.stringify(data) }),
  updateObat: (id, data) => request(`/api/obat/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteObat: (id) => request(`/api/obat/${id}`, { method: 'DELETE' }),
}
