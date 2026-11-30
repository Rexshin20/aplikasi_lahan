import { execFileSync, spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import net from 'node:net'
import readline from 'node:readline'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const isWindows = process.platform === 'win32'
const npmCommand = isWindows ? 'npm.cmd' : 'npm'
const folder = dirname(fileURLToPath(import.meta.url))
const root = dirname(folder)

const services = [
  { name: 'backend', args: ['--prefix', 'backend', 'run', 'dev'] },
  { name: 'frontend', args: ['--prefix', 'frontend', 'run', 'dev'] },
]

let stopping = false
const children = []

async function readEnv() {
  try {
    const content = await readFile(join(root, 'backend', '.env'), 'utf8')
    const env = {}
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (!match) continue
      env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
    }
    return env
  } catch {
    return {}
  }
}

function findWindowsMySqlService() {
  try {
    const output = execFileSync('sc.exe', ['query', 'state=', 'all'], {
      encoding: 'utf8',
      windowsHide: true,
    })
    const names = [...output.matchAll(/SERVICE_NAME:\s*(\S+)/g)].map((match) => match[1])
    return names.find((name) => /mysql|maria/i.test(name)) || null
  } catch {
    return null
  }
}

function startDatabaseService() {
  if (isWindows) {
    const name = findWindowsMySqlService()
    if (!name) return null
    try {
      execFileSync('net', ['start', name], { stdio: 'ignore', windowsHide: true })
    } catch {
      return name
    }
    return name
  }

  for (const command of [
    ['systemctl', ['start', 'mysql']],
    ['systemctl', ['start', 'mariadb']],
    ['service', ['mysql', 'start']],
  ]) {
    try {
      execFileSync(command[0], command[1], { stdio: 'ignore' })
      return command[1].at(-1)
    } catch {
      continue
    }
  }
  return null
}

function waitForPort(host, port, timeoutMs) {
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs

    function attempt() {
      let settled = false
      const socket = net.connect({ host, port })

      function finish(ready) {
        if (settled) return
        settled = true
        socket.destroy()
        if (ready) resolve(true)
        else retry()
      }

      socket.setTimeout(800)
      socket.once('connect', () => finish(true))
      socket.once('error', () => finish(false))
      socket.once('timeout', () => finish(false))
    }

    function retry() {
      if (Date.now() >= deadline) resolve(false)
      else setTimeout(attempt, 400)
    }

    attempt()
  })
}

async function ensureDatabase() {
  const env = await readEnv()
  const host = env.DB_HOST || process.env.DB_HOST
  const port = Number(env.DB_PORT || process.env.DB_PORT || 3306)

  if (!host) {
    console.log('[database] DB_HOST kosong, backend pakai mode demo.')
    return
  }

  const lokal = ['localhost', '127.0.0.1', '::1'].includes(host)
  if (lokal) {
    const service = startDatabaseService()
    if (service) console.log(`[database] Menyalakan MySQL lewat ${service}...`)
  } else {
    console.log(`[database] MySQL remote di ${host}, service lokal tidak disalakan.`)
  }

  const siap = await waitForPort(host, port, 15000)
  if (siap) {
    console.log(`[database] MySQL siap di ${host}:${port}.`)
    console.log('[database] Schema dan data awal diisi otomatis oleh backend.')
  } else {
    console.log(`[database] MySQL belum bisa dipakai di ${host}:${port}, backend pakai mode demo.`)
  }
}

function startServices() {
  for (const { name, args } of services) {
    const child = isWindows
      ? spawn('cmd.exe', ['/d', '/s', '/c', [npmCommand, ...args].join(' ')], {
          stdio: ['inherit', 'pipe', 'pipe'],
        })
      : spawn(npmCommand, args, { stdio: ['inherit', 'pipe', 'pipe'] })
    children.push(child)

    for (const stream of [child.stdout, child.stderr]) {
      readline.createInterface({ input: stream }).on('line', (line) => {
        console.log(`[${name}] ${line}`)
      })
    }

    child.on('exit', (code, signal) => {
      if (stopping) return
      console.log(`[${name}] berhenti (${signal || `kode ${code}`})`)
      stop(code || 1)
    })
  }
}

function stop(code = 0) {
  if (stopping) return
  stopping = true

  for (const child of children) {
    if (child.exitCode !== null || child.signalCode !== null) continue
    if (isWindows) {
      spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' })
    } else {
      child.kill('SIGTERM')
    }
  }

  process.exitCode = code
}

process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())

await ensureDatabase()
startServices()
