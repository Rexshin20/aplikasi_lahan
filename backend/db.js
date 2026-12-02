import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const folder = dirname(fileURLToPath(import.meta.url))
const dbName = process.env.DB_NAME || 'aplikasi_lahan'
const host = process.env.DB_HOST

export let isDbConfigured = Boolean(host)
export let pool = null

const config = {
  host,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
}

export async function initDatabase() {
  if (!host) {
    isDbConfigured = false
    return false
  }

  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    console.error(`[database] Nama database tidak valid: ${dbName}`)
    isDbConfigured = false
    return false
  }

  let admin

  try {
    admin = await mysql.createConnection(config)
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
    await admin.end()
    admin = null

    pool = mysql.createPool({
      ...config,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
    })
    await pool.query('SELECT 1')

    const [columns] = await pool.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'obat'`,
      [dbName],
    )
    const names = columns.map((row) => row.COLUMN_NAME)

    if (names.includes('jenis') && !names.includes('berat_bersih')) {
      await pool.query('DROP TABLE IF EXISTS obat')
    }

    const [musimColumns] = await pool.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'musim_tanam'`,
      [dbName],
    )
    const musimNames = musimColumns.map((row) => row.COLUMN_NAME)

    if (musimNames.includes('musim') && !musimNames.includes('periode')) {
      await pool.query('DROP TABLE IF EXISTS musim_tanam')
    }

    const schema = await readFile(join(folder, 'schema.sql'), 'utf8')
    await pool.query(schema)
    const [lahanColumns] = await pool.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'lahan'`,
      [dbName],
    )
    if (!lahanColumns.some((row) => row.COLUMN_NAME === 'komoditas_id')) {
      await pool.query('ALTER TABLE lahan ADD COLUMN komoditas_id INT NULL')
    }
    await pool.query(`INSERT IGNORE INTO komoditas (nama) VALUES ('Padi'), ('Jagung')`)
    await pool.query('ALTER TABLE musim_tanam_rincian MODIFY COLUMN jenis VARCHAR(50) NOT NULL')

    const [oldTables] = await pool.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'musim_tanam_modal'`,
      [dbName],
    )
    if (oldTables.length) {
      await pool.query(
        `INSERT INTO musim_tanam_rincian (musim_tanam_id, jenis, tanggal, rincian, nominal, created_at)
         SELECT musim_tanam_id, 'modal', tanggal, rincian, nominal, created_at FROM musim_tanam_modal
         ON DUPLICATE KEY UPDATE nominal = VALUES(nominal)`,
      )
      await pool.query('DROP TABLE IF EXISTS musim_tanam_modal')
    }

    isDbConfigured = true

    const { seed } = await import('./seed.js')
    await seed({ log: false })

    return true
  } catch (error) {
    console.warn(`[database] MySQL belum bisa dipakai, backend pakai mode demo. ${error.message}`)
    if (admin) await admin.end().catch(() => {})
    if (pool) await pool.end().catch(() => {})
    pool = null
    isDbConfigured = false
    return false
  }
}

export async function query(sql, params = []) {
  if (!pool) throw new Error('Database belum tersedia.')
  const [rows] = await pool.query(sql, params)
  return rows
}

export async function transaction(callback) {
  if (!pool) throw new Error('Database belum tersedia.')
  const connection = await pool.getConnection()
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
