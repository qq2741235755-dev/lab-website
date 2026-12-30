import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { once } from 'node:events'
import { onRequest } from '../functions/api/[[path]].js'

const fixture = {
  site: { name: 'Test Lab' },
  people: [{ id: 'lin', name: 'Jack Lin', status: 'Professor' }],
  publications: [{ id: 'p', title: 'Test', year: 2026, authors: ['Jack Lin'] }],
  news: [{ id: 'n', title: 'News', publishedTime: '2026-01-01' }],
  plog: [{ id: 'a', title: 'Photo', category: 'Research' }],
}
const password = 'integration-test'
const assets = {
  fetch: (url) => Response.json(fixture[new URL(url).pathname.split('/').pop().split('.')[0]]),
}

// Exercise the actual D1 SQL locally via the equivalent node:sqlite calls.
async function sqlite(t) {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(readFileSync(new URL('../cloudflare/schema.sql', import.meta.url), 'utf8'))
  return {
    prepare(query) {
      const stmt = db.prepare(query)
      let args = []
      return {
        bind(...values) {
          args = values.map((v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v))
          return this
        },
        first: () => stmt.get(...args),
        all: () => ({ results: stmt.all(...args) }),
        run: () => ({ meta: stmt.run(...args) }),
      }
    },
    batch(statements) {
      db.exec('BEGIN')
      try {
        const results = statements.map((stmt) => stmt.all())
        db.exec('COMMIT')
        return results
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
    },
  }
}

async function exercise(t, send, mode) {
  let token
  async function call(path, method = 'GET', body, status = 200) {
    const headers = {}
    if (token) headers.Authorization = 'Bearer ' + token
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(body)
    }
    const response = await send('/api/v1/' + path, { method, headers, body })
    const value = await response.json()
    assert.equal(response.status, status, method + ' ' + path + ': ' + JSON.stringify(value))
    return value
  }

  assert.equal((await call('health')).mode, mode)
  assert.deepEqual(await call('people?q=JACK&status=Professor'), fixture.people)
  assert.deepEqual(await call('people/lin'), {
    ...fixture.people[0],
    publications: fixture.publications,
  })
  assert.deepEqual(await call('publications?year=2025'), [])
  assert.deepEqual(await call('publications?year=2026&author=Jack%20Lin'), fixture.publications)
  assert.deepEqual((await call('news?page=1&size=2')).items, fixture.news)
  assert.deepEqual(await call('plog?category=Other'), [])
  await call('news?size=-1', 'GET', undefined, 400)
  await call('people', 'POST', {}, 401)
  await call('messages', 'GET', undefined, 401)
  await call('messages', 'POST', {}, 400)
  const msg = await call(
    'messages',
    'POST',
    { name: 'Test', email: 'test@example.org', subject: 'Hello', message: 'Test' },
    201,
  )
  await call('auth/login', 'POST', { password: 'wrong' }, 401)
  token = (await call('auth/login', 'POST', { password })).token
  assert.ok(token)
  await call('messages/' + msg.id, 'PUT', { read: true })
  assert.equal((await call('messages'))[0].read, true)
  await call('messages/' + msg.id, 'DELETE')
  assert.deepEqual(await call('messages'), [])
  await call('people', 'POST', { id: '../foo', name: 'Bad', status: 'Professor' }, 400)
  await call(
    'people',
    'POST',
    { id: 'bad-ach', name: 'Bad Ach', status: 'Master Student', achievements: 'not-array' },
    400,
  )
  await call(
    'people',
    'POST',
    {
      id: 'alumni-1',
      name: 'Grace Chen',
      cnName: '陈欣',
      status: 'Graduated Student',
      grade: '2025',
      workplace: 'State Grid Corporation of China',
      cnWorkplace: '国家电网有限公司',
      achievements: ['IEEE Transactions on Power Systems, 2025'],
      cnAchievements: ['发表 IEEE 顶刊论文 1 篇', '获国家发明专利授权 1 项'],
    },
    201,
  )
  assert.equal((await call('people?q=%E5%9B%BD%E5%AE%B6%E7%94%B5%E7%BD%91')).length, 1)
  assert.equal((await call('people?q=%E5%8F%91%E6%98%8E%E4%B8%93%E5%88%A9')).length, 1)
  const savedAlumni = await call('people/alumni-1')
  assert.equal(savedAlumni.cnWorkplace, '国家电网有限公司')
  assert.deepEqual(savedAlumni.cnAchievements, ['发表 IEEE 顶刊论文 1 篇', '获国家发明专利授权 1 项'])
  await call('people/alumni-1', 'DELETE')
  for (const key of ['people', 'publications', 'news', 'plog']) {
    const row = { ...fixture[key][0], id: 'new' }
    await call(key, 'POST', row, 201)
    await call(key, 'POST', row, 409)
    await call(key + '/new', 'PUT', { custom: 'saved' })
    assert.equal((await call(key + '/new')).custom, 'saved')
    await call(key + '/new', 'DELETE')
    await call(key + '/new', 'GET', undefined, 404)
  }
  await call('site', 'PUT', { name: 'New' })
  assert.equal((await call('site')).name, 'New')
  await call('backup', 'PUT', { site: fixture.site }, 400)
  assert.equal((await call('site')).name, 'New')
  await call('backup', 'PUT', { ...fixture, people: [] })
  assert.deepEqual(await call('people'), [])
  await call('backup', 'PUT', fixture)
  assert.deepEqual(await call('people'), fixture.people)

  const form = new FormData()
  form.set('file', new Blob(['<html>not an image</html>'], { type: 'image/png' }), 'test.png')
  await call('upload', 'POST', form, 415)
  form.set('file', new Blob([new Uint8Array(1600000)], { type: 'image/png' }), 'oversize.png')
  await call('upload', 'POST', form, 413)
  await t.test(mode + ': POST upload and GET PNG byte-for-byte', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGMQCfj/HwAEQgJj3yeAHAAAAABJRU5ErkJggg==',
      'base64',
    )
    form.set('file', new Blob([png], { type: 'image/png' }), '../../attack.php')
    const { url } = await call('upload', 'POST', form, 201)
    const prefix = mode === 'cloudflare-d1' ? '/api/v1/uploads/' : '/uploads/'
    assert.ok(url.startsWith(prefix))
    assert.match(url.slice(prefix.length), /^[a-f0-9-]+\.png$/)
    const file = await send(url)
    assert.equal(file.status, 200)
    assert.equal(file.headers.get('content-type'), 'image/png')
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), png)
  })
}

test('Express REST and persistence with an isolated directory and random port', async (t) => {
  const { createApp } = await import('./index.js')
  const base = mkdtempSync(join(tmpdir(), 'lab-api-'))
  const data = join(base, 'public', 'data')
  mkdirSync(data, { recursive: true })
  for (const [key, value] of Object.entries(fixture))
    writeFileSync(join(data, key + '.json'), JSON.stringify(value))
  mkdirSync(join(base, 'dist'))
  writeFileSync(join(base, 'dist', 'index.html'), '<h1>SPA</h1>')
  const server = createApp(base, password).listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
    server.closeAllConnections()
    rmSync(base, { recursive: true, force: true })
  })
  await once(server, 'listening')
  const send = (path, init) => fetch('http://127.0.0.1:' + server.address().port + path, init)
  await exercise(t, send, 'express-file')
  assert.deepEqual(JSON.parse(readFileSync(join(data, 'people.json'))), fixture.people)
  assert.equal((await send('/data/messages.json')).status, 404)
  assert.equal(await (await send('/people/lin')).text(), '<h1>SPA</h1>')
})

test('Pages Function: D1 contract and bootstrap with SQLite', async (t) => {
  const env = { ASSETS: assets, DB: await sqlite(t), ADMIN_PASSWORD: password }
  await exercise(
    t,
    (path, init) => onRequest({ env, request: new Request('https://test.invalid' + path, init) }),
    'cloudflare-d1',
  )
})

test('Pages Function: static mode is read-only without DB', async () => {
  const send = (path, method = 'GET') =>
    onRequest({
      env: { ASSETS: assets },
      request: new Request('https://test.invalid/api/v1/' + path, { method }),
    })
  assert.equal((await (await send('health')).json()).mode, 'static')
  assert.deepEqual(await (await send('people')).json(), fixture.people)
  assert.equal((await send('messages', 'POST')).status, 503)
})
