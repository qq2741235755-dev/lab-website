import express from 'express'
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check, handle } from '../shared/api.js'

const here = fileURLToPath(import.meta.url)
const root = dirname(dirname(here))

function atomic(file, value) {
  mkdirSync(dirname(file), { recursive: true })
  const tmp = file + '.' + crypto.randomUUID() + '.tmp'
  try {
    writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', flush: true })
    renameSync(tmp, file)
  } finally {
    if (existsSync(tmp)) unlinkSync(tmp)
  }
}

function fileStore(base) {
  const file = (key) =>
    key === 'messages'
      ? join(base, '.private', 'messages.json')
      : join(base, 'public', 'data', key + '.json')
  function read(key) {
    const path = file(key)
    if (key === 'messages' && !existsSync(path)) return []
    return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  }
  // Small single-process store: each read/modify/rename is synchronous to avoid lost appends.
  function modify(key, id, action) {
    const list = read(key)
    const index = list.findIndex((item) => item.id === id)
    action(list, index)
    atomic(file(key), list)
  }

  const sessions = new Map()
  const limits = new Map()
  return {
    mode: 'express-file',
    read,
    session(token, expires) {
      for (const [key, end] of sessions) if (end <= Date.now()) sessions.delete(key)
      sessions.set(token, expires)
    },
    authorized(token) {
      return sessions.get(token) > Date.now()
    },
    allow(key, max) {
      const minute = Math.floor(Date.now() / 60000)
      for (const [id, value] of limits) if (value.minute !== minute) limits.delete(id)
      const hits = (limits.get(key)?.hits || 0) + 1
      limits.set(key, { hits, minute })
      return hits <= max
    },
    replace(data) {
      for (const [key, value] of Object.entries(data)) atomic(file(key), value)
    },
    create(key, row) {
      modify(key, row.id, (list, index) => {
        check(index < 0, 409, 'Duplicate ID')
        list.push(row)
      })
      return row
    },
    update(key, row) {
      modify(key, row.id, (list, index) => {
        check(index >= 0, 404, 'Record not found')
        list[index] = row
      })
    },
    remove(key, id) {
      modify(key, id, (list, index) => {
        check(index >= 0, 404, 'Record not found')
        list.splice(index, 1)
      })
    },
    upload(name, type, data) {
      const dir = join(base, 'public', 'uploads')
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, name), data, { flag: 'wx' })
      return '/uploads/' + name
    },
  }
}

export function createApp(base = root, password = process.env.ADMIN_PASSWORD || 'admin123') {
  const app = express()
  const store = fileStore(base)
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    next()
  })
  // Consume the complete bounded request even for early 401/413 responses;
  // unread multipart bytes would otherwise stall the next keep-alive request.
  app.use('/api', express.raw({ type: () => true, limit: '8mb', inflate: false }), async (req, res) => {
    const init = { method: req.method, headers: req.headers }
    if (!['GET', 'HEAD'].includes(req.method)) {
      init.body = req.body
    }
    const request = new Request('http://localhost' + req.originalUrl, init)
    const response = await handle(request, store, password, req.ip)
    res
      .status(response.status)
      .set(Object.fromEntries(response.headers))
      .send(Buffer.from(await response.arrayBuffer()))
  })
  // Serve the live directories, not the stale copies Vite made at build time.
  for (const name of ['uploads', 'data']) {
    app.use('/' + name, express.static(join(base, 'public', name), { fallthrough: false }))
  }
  const dist = join(base, 'dist')
  if (existsSync(join(dist, 'index.html'))) {
    app.use(express.static(dist))
    app.get('/{*path}', (req, res) => res.sendFile(join(dist, 'index.html')))
  }
  app.use((error, req, res, next) => {
    res
      .status(error.status || 500)
      .json({ error: error.status === 404 ? 'Not found' : 'Request failed' })
  })
  return app
}

if (process.argv[1] && resolve(process.argv[1]) === here) {
  const port = Number(process.env.PORT || 3001)
  const host = process.env.HOST || '127.0.0.1'
  createApp().listen(port, host, () => console.log('Lab server: http://' + host + ':' + port))
}
