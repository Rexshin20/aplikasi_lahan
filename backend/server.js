import { createServer } from 'node:http'
import next from 'next'

const port = Number(process.env.PORT || 5000)
const app = next({ dev: false, port })
const handle = app.getRequestHandler()

async function start() {
  await app.prepare()
  createServer((req, res) => {
    handle(req, res)
  }).listen(port, () => {
    console.log(`> Backend Next.js siap di port ${port}`)
  })
}

start().catch((error) => {
  console.error(error)
  process.exit(1)
})
