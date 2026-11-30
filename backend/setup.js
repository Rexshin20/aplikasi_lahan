import 'dotenv/config'
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const folder = dirname(fileURLToPath(import.meta.url))
const dbName = process.env.DB_NAME || 'aplikasi_lahan'

if (!process.env.DB_HOST) {
  throw new Error('Isi DB_HOST di backend/.env dulu sebelum menjalankan setup database.')
}

if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
  throw new Error('DB_NAME hanya boleh berisi huruf, angka, dan underscore.')
}

const config = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
}

const admin = await mysql.createConnection(config)
await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
await admin.end()

const connection = await mysql.createConnection({ ...config, database: dbName })
const schema = await readFile(join(folder, 'schema.sql'), 'utf8')
await connection.query(schema)
await connection.end()

const seed = spawnSync(process.execPath, [join(folder, 'seed.js')], {
  cwd: folder,
  stdio: 'inherit',
})

if (seed.status !== 0) process.exit(seed.status ?? 1)

console.log(`Database "${dbName}" siap dipakai.`)
