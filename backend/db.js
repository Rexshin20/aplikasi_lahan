import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const folder = dirname(fileURLToPath(import.meta.url))
const dbName = process.env.DB_NAME || 'aplikasi_lahan'
const host = process.env.DB_HOST

const state = globalThis.__lahanDatabase || {
  isDbConfigured: Boolean(host),
  initialized: false,
  initializing: null,
  pool: null,
}

globalThis.__lahanDatabase = state

export let isDbConfigured = state.isDbConfigured
export let pool = state.pool

function setDatabaseState(configured, databasePool = null) {
  isDbConfigured = configured
  pool = databasePool
  state.isDbConfigured = configured
  state.pool = databasePool
}

export function isDatabaseConfigured() {
  const current = globalThis.__lahanDatabase
  return Boolean(current?.initialized && current.isDbConfigured && current.pool)
}

export async function ensureDatabaseReady() {
  await initDatabase()
  return isDatabaseConfigured()
}

const config = {
  host,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: dbName,
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 10000),
  multipleStatements: true,
}

function createPool() {
  return mysql.createPool({
    ...config,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  })
}

async function ensureDatabase() {
  const candidate = createPool()

  try {
    await candidate.query('SELECT 1')
    return candidate
  } catch (error) {
    await candidate.end().catch(() => {})
    if (error.code !== 'ER_BAD_DB_ERROR') throw error
  }

  if (process.env.DB_CREATE_DATABASE === 'false') {
    throw new Error(
      `Database "${dbName}" belum ada. Buat dulu lewat cPanel > MySQL Database Wizard, lalu isi DB_NAME sesuai nama database dari cPanel.`,
    )
  }

  const admin = await mysql.createConnection({ ...config, database: undefined })
  try {
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
  } finally {
    await admin.end().catch(() => {})
  }

  return createPool()
}

export async function initDatabase() {
  if (state.initialized) return state.isDbConfigured
  if (state.initializing) return state.initializing

  state.initializing = (async () => {
    if (!host) {
      setDatabaseState(false)
      state.initialized = true
      return false
    }

    if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
      console.error(`[database] Nama database tidak valid: ${dbName}`)
      setDatabaseState(false)
      state.initialized = true
      return false
    }

    try {
      const databasePool = await ensureDatabase()
      setDatabaseState(false, databasePool)

      const [columns] = await databasePool.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'obat'`,
        [dbName],
      )
      const names = columns.map((row) => row.COLUMN_NAME)

      if (names.includes('jenis') && !names.includes('berat_bersih')) {
        await databasePool.query('DROP TABLE IF EXISTS obat')
      }

      const [musimColumns] = await databasePool.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'musim_tanam'`,
        [dbName],
      )
      const musimNames = musimColumns.map((row) => row.COLUMN_NAME)

      if (musimNames.includes('musim') && !musimNames.includes('periode')) {
        await databasePool.query('DROP TABLE IF EXISTS musim_tanam')
      }

      const schema = await readFile(join(folder, 'schema.sql'), 'utf8')
      await databasePool.query(schema)
      const [lahanColumns] = await databasePool.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'lahan'`,
        [dbName],
      )
      if (!lahanColumns.some((row) => row.COLUMN_NAME === 'komoditas_id')) {
        await databasePool.query('ALTER TABLE lahan ADD COLUMN komoditas_id INT NULL')
      }
      await databasePool.query(
        `INSERT IGNORE INTO komoditas (nama) VALUES ('Padi'), ('Jagung')`,
      )
      await databasePool.query(
        'ALTER TABLE musim_tanam_rincian MODIFY COLUMN jenis VARCHAR(50) NOT NULL',
      )

      const [oldTables] = await databasePool.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'musim_tanam_modal'`,
        [dbName],
      )
      if (oldTables.length) {
        await databasePool.query(
          `INSERT INTO musim_tanam_rincian (musim_tanam_id, jenis, tanggal, rincian, nominal, created_at)
           SELECT musim_tanam_id, 'modal', tanggal, rincian, nominal, created_at FROM musim_tanam_modal
           ON DUPLICATE KEY UPDATE nominal = VALUES(nominal)`,
        )
        await databasePool.query('DROP TABLE IF EXISTS musim_tanam_modal')
      }

      setDatabaseState(true, databasePool)
      state.initialized = true

      if (process.env.DB_SEED_ON_START !== 'false') {
        const { seed } = await import('./seed.js')
        await seed({ log: false })
      }

      return true
    } catch (error) {
      console.warn(
        `[database] MySQL belum bisa dipakai, backend pakai mode demo. ${error.message}`,
      )
      if (state.pool) await state.pool.end().catch(() => {})
      setDatabaseState(false)
      state.initialized = true
      return false
    }
  })()

  try {
    return await state.initializing
  } finally {
    state.initializing = null
  }
}

export async function query(sql, params = []) {
  const activePool = globalThis.__lahanDatabase?.pool || pool
  if (!activePool) throw new Error('Database belum tersedia.')
  const [rows] = await activePool.query(sql, params)
  return rows
}

export async function transaction(callback) {
  const activePool = globalThis.__lahanDatabase?.pool || pool
  if (!activePool) throw new Error('Database belum tersedia.')
  const connection = await activePool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await callback(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
