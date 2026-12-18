import { check, handle } from '../../shared/api.js'

function repository(env, url) {
  const db = env.DB
  const asset = async (key) => {
    const response = await env.ASSETS.fetch(new URL('/data/' + key + '.json', url))
    check(response.ok, 503, 'Missing static data: ' + key)
    return response.json()
  }
  if (!db) return { mode: 'static', read: asset }

  const sql = (query, ...args) => db.prepare(query).bind(...args)
  const encode = (row) => {
    const str = JSON.stringify(row)
    check(
      new TextEncoder().encode(str).length < 1999000,
      413,
      'Record too large for D1. Upload images separately.',
    )
    return str
  }
  const mark = (key) => sql('INSERT OR IGNORE INTO initialized(collection) VALUES (?)', key)
  function inserts(key, data, initial = false) {
    const rows = key === 'site' ? [data] : data
    return rows.map((row) => {
      const values = [key, key === 'site' ? 'site' : row.id, encode(row)]
      return initial
        ? sql(
            'INSERT OR IGNORE INTO records SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM initialized WHERE collection=?)',
            ...values,
            key,
          )
        : sql('INSERT INTO records VALUES (?,?,?)', ...values)
    })
  }
  // The repeated SQL guard inside the seed transaction prevents racing requests
  // from restoring a row already deleted by an administrator.
  async function init(key) {
    if (key === 'messages') return
    if (await sql('SELECT 1 FROM initialized WHERE collection=?', key).first()) return
    await db.batch([...inserts(key, await asset(key), true), mark(key)])
  }

  return {
    mode: 'cloudflare-d1',
    health: () => db.prepare('SELECT 1 FROM initialized LIMIT 1').first(),
    async read(key) {
      await init(key)
      const { results } = await sql(
        'SELECT payload FROM records WHERE collection=? ORDER BY rowid',
        key,
      ).all()
      const rows = results.map((r) => JSON.parse(r.payload))
      return key === 'site' ? rows[0] : rows
    },
    async replace(data) {
      const statements = Object.entries(data).flatMap(([key, value]) => [
        sql('DELETE FROM records WHERE collection=?', key),
        ...inserts(key, value),
        mark(key),
      ])
      await db.batch(statements)
    },
    async create(key, row) {
      await init(key)
      const result = await sql(
        'INSERT OR IGNORE INTO records VALUES (?,?,?)',
        key,
        row.id,
        encode(row),
      ).run()
      check(result.meta.changes, 409, 'Duplicate ID')
      return row
    },
    async remove(key, id) {
      await init(key)
      const result = await sql('DELETE FROM records WHERE collection=? AND id=?', key, id).run()
      check(result.meta.changes, 404, 'Record not found')
    },
    async update(key, row) {
      const result = await sql(
        'UPDATE records SET payload=? WHERE collection=? AND id=?',
        encode(row),
        key,
        row.id,
      ).run()
      check(result.meta.changes, 404, 'Record not found')
    },
    session(token, expires) {
      return db.batch([
        sql('DELETE FROM sessions WHERE expires<=?', Date.now()),
        sql('INSERT INTO sessions VALUES (?,?)', token, expires),
      ])
    },
    authorized(token) {
      return sql('SELECT 1 FROM sessions WHERE digest=? AND expires>?', token, Date.now()).first()
    },
    async allow(key, max) {
      const minute = Math.floor(Date.now() / 60000)
      const [, result] = await db.batch([
        sql('DELETE FROM request_limits WHERE minute<?', minute),
        sql(
          'INSERT INTO request_limits VALUES (?,?,1) ON CONFLICT(client) DO UPDATE SET hits=hits+1 RETURNING hits',
          key,
          minute,
        ),
      ])
      return result.results[0].hits <= max
    },
    async upload(name, mime, data) {
      await sql('INSERT INTO uploads VALUES (?,?,?)', name, mime, data.slice().buffer).run()
      return '/api/v1/uploads/' + name
    },
    async image(name) {
      const file = await sql('SELECT mime, content FROM uploads WHERE name=?', name).first()
      check(file, 404, 'Image not found')
      return new Response(new Uint8Array(file.content), {
        headers: {
          'Content-Type': file.mime,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    },
  }
}

export function onRequest({ request, env }) {
  return handle(
    request,
    repository(env, request.url),
    env.ADMIN_PASSWORD,
    request.headers.get('cf-connecting-ip') || 'local',
  )
}
