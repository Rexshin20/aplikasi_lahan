import bcrypt from 'bcryptjs'
import { isDbConfigured, query } from '../../../../db.js'
import { error, json, routeError, signToken } from '../../../../lib/http.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function POST(request) {
  const { username, password } = await request.json().catch(() => ({}))

  if (!username || !password) {
    return error('Nama pengguna dan kata sandi wajib diisi.', 400)
  }

  await useDatabase()

  if (!isDbConfigured) {
    if (username === 'admin' && password === (process.env.ADMIN_PASSWORD || 'admin123')) {
      const user = { id: 1, username: 'admin', name: 'Admin Koperasi' }
      return json({ token: signToken(user), user })
    }
    return error('Nama pengguna atau kata sandi salah.', 401)
  }

  try {
    const rows = await query('SELECT * FROM users WHERE username = ?', [username])
    const user = rows[0]
    const valid = user && (await bcrypt.compare(password, user.password))
    if (!valid) return error('Nama pengguna atau kata sandi salah.', 401)

    const safe = { id: user.id, username: user.username, name: user.name }
    return json({ token: signToken(safe), user: safe })
  } catch (err) {
    return routeError(err, 'Gagal memeriksa akun.')
  }
}
