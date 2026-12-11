import { isDbConfigured } from '../../../../db.js'
import { error, json, requireAuth } from '../../../../lib/http.js'
import { deleteMusim, updateMusim } from '../../../../lib/musim-service.js'
import { useDatabase } from '../../../../lib/runtime.js'

export async function PUT(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)
  const result = await updateMusim(isDbConfigured, id, await request.json().catch(() => ({})))
  if (result.error) return error(result.error, result.status, result.detail)
  return json(result.data, result.status)
}

export async function DELETE(request, { params }) {
  await useDatabase()
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const id = Number((await params).id)
  const result = await deleteMusim(isDbConfigured, id)
  if (result.error) return error(result.error, result.status, result.detail)
  return json(result.data, result.status)
}
