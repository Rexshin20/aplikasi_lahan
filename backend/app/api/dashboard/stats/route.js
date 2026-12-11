import { query } from '../../../../db.js'
import { json } from '../../../../lib/http.js'
import { fallbackStats } from '../../../../lib/demo-data.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function GET() {
  await useDatabase()
  try {
    const rows = await query('SELECT stat_key, value, change_value FROM dashboard_stats')
    const stats = {}

    for (const row of rows) {
      stats[row.stat_key] = {
        value: row.value,
        ...(row.change_value ? { change: row.change_value } : {}),
      }
    }

    return json(Object.keys(stats).length ? stats : fallbackStats)
  } catch {
    return json(fallbackStats)
  }
}
