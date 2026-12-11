import { query } from '../../../../db.js'
import { json } from '../../../../lib/http.js'
import { fallbackLeaders } from '../../../../lib/demo-data.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function GET() {
  await useDatabase()
  try {
    const rows = await query('SELECT * FROM leaders ORDER BY id ASC')
    return json(
      rows.length
        ? rows.map((row) => ({
            name: row.name,
            email: row.email,
            photo: row.photo,
            project: row.project,
            team: String(row.members).split(','),
            status: row.status,
            statusColor: row.status_color,
            weeks: row.weeks,
            budget: row.budget,
          }))
        : fallbackLeaders,
    )
  } catch {
    return json(fallbackLeaders)
  }
}
