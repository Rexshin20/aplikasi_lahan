import { createServer } from 'node:http'
import next from 'next'

const port = Number(process.env.PORT || 5000)
const app = next({ dev: false, hostname: '127.0.0.1', port })
const handle = app.getRequestHandler()

await app.prepare()

createServer((req, res) => {
  handle(req, res)
}).listen(port, '127.0.0.1', () => {
  console.log(`> Backend Next.js siap di port ${port}`)
})
