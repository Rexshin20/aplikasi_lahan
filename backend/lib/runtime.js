import { ensureDatabaseReady } from '../db.js'
import demoStore from './demo-store.js'

export async function useDatabase() {
  return ensureDatabaseReady()
}

export function getDemoStore() {
  return demoStore
}
