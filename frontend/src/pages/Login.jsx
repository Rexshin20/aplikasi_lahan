import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'

export default function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const expired = params.get('expired') === '1'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.login(username.trim(), password)
      localStorage.setItem('lahan_token', data.token)
      localStorage.setItem('lahan_user', JSON.stringify(data.user))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const backendMati = err instanceof TypeError || /fetch|network/i.test(err.message || '')
      setError(
        backendMati
          ? 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan (npm run dev).'
          : err.message || 'Nama pengguna atau kata sandi salah.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="rounded-xl bg-white p-6 shadow-[0_3px_20px_rgba(0,0,0,0.1)] sm:p-8">
          <div className="text-center">
            <img src="/images/logo-cinde.jpeg" alt="Koperasi Konsumen Cinde Barokah Sejahtera" className="mx-auto h-20 w-20 object-contain" />
            <h1 className="mt-4 text-[28px] font-semibold text-ink">Masuk</h1>
            <p className="mt-1 text-[14px] text-body">
              Masukkan nama pengguna dan kata sandi untuk mengakses panel pengelolaan.
            </p>
          </div>

          {expired && (
            <p className="mt-5 flex items-start gap-2 rounded-md bg-[#fff3cf] px-3 py-2 text-[13px] text-[#8a5a00]">
              <Icon name="alert-circle" size={16} className="mt-0.5" />
              Sesi berakhir. Silakan masuk kembali.
            </p>
          )}

          <form className="mt-6" onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label className="mb-1.5 block text-[14px] font-medium text-ink" htmlFor="uname">
                Nama Pengguna
              </label>
              <div className="relative">
                <Icon
                  name="user"
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                />
                <input
                  className="h-11 w-full rounded-md border border-[#ced4da] pr-3 pl-9 text-[14px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25"
                  id="uname"
                  name="username"
                  type="text"
                  placeholder="Masukkan nama pengguna"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-1.5 block text-[14px] font-medium text-ink" htmlFor="pwd">
                Kata Sandi
              </label>
              <div className="relative">
                <Icon
                  name="lock"
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                />
                <input
                  className="h-11 w-full rounded-md border border-[#ced4da] pr-11 pl-9 text-[14px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25"
                  id="pwd"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-muted transition-colors hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand/25"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
                </button>
              </div>
            </div>

            {error && (
              <p className="mb-4 flex items-start gap-2 rounded-md bg-red-50 px-3 py-2 text-[13px] text-danger">
                <Icon name="alert-triangle" size={16} className="mt-0.5" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-brand px-4 text-[15px] font-medium text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden="true"
                />
              )}
              {loading ? 'Memproses…' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 rounded-md border border-line bg-canvas px-3 py-2.5 text-[13px] text-body">
            <p className="flex items-center gap-1.5 font-medium text-ink">
              <Icon name="info" size={14} />
              Akun demo
            </p>
            <p className="mt-1">
              Nama pengguna <span className="font-medium text-ink">admin</span> · Kata sandi{' '}
              <span className="font-medium text-ink">admin123</span>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[12px] text-muted">
          © {new Date().getFullYear()} Aplikasi Lahan
        </p>
      </div>
    </div>
  )
}
