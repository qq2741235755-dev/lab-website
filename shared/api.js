/** Fetch API contract shared by Express and Cloudflare Pages. */
export const datasets = ['site', 'people', 'publications', 'news', 'plog']
const imageLimit = 1536 * 1024
const encoder = new TextEncoder()
export function check(condition, status = 400, message = 'Invalid request') {
  if (!condition) throw Object.assign(new Error(message), { status })
}
const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
const validId = (id) =>
  typeof id === 'string' && /^[a-z0-9_.-]{1,100}$/i.test(id) && !['.', '..'].includes(id)
const text = (v, max = 1000) => typeof v === 'string' && v.trim() && v.length <= max

async function digest(input) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(input))
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
}

async function parse(request, upload = false) {
  const max = upload ? imageLimit + 16384 : 8 * 1024 * 1024
  check(
    request.body && Number(request.headers.get('content-length')) <= max,
    413,
    'Missing or oversized body',
  )
  const chunks = []
  let bytes = 0
  const reader = request.body.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.length
      check(bytes <= max, 413, 'Request too large')
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const type = request.headers.get('content-type') || ''
  check(
    type.toLowerCase().startsWith(upload ? 'multipart/form-data' : 'application/json'),
    415,
    'Unsupported content type',
  )
  const body = new Response(new Blob(chunks), { headers: { 'Content-Type': type } })
  try {
    if (upload) return (await body.formData()).get('file')
    const value = await body.json()
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch {
    /* malformed data */
  }
  check(false, 400, 'Malformed body')
}

async function uploadImage(request, store) {
  const file = await parse(request, true)
  check(file && typeof file.arrayBuffer === 'function', 400, 'Missing file')
  check(file.size <= imageLimit, 413, 'Maximum image size is 1.5 MiB')
  const data = new Uint8Array(await file.arrayBuffer())
  const header = String.fromCharCode(...data.slice(0, 12))
  const ext = header.startsWith('\x89PNG\r\n\x1a\n')
    ? 'png'
    : header.startsWith('\xff\xd8\xff')
      ? 'jpeg'
      : /^GIF8[79]a/.test(header)
        ? 'gif'
        : header.startsWith('RIFF') && header.endsWith('WEBP')
          ? 'webp'
          : ''
  check(data.length > 12 && ext && file.type === 'image/' + ext, 415, 'Expected PNG, JPEG, GIF or WebP')
  // Names and extensions are generated from trusted values, never from the user's filename.
  const name = crypto.randomUUID() + '.' + ext
  return json({ url: await store.upload(name, file.type, data) }, 201)
}

function validate(key, row) {
  check(row && typeof row === 'object' && !Array.isArray(row), 400, 'Invalid record')
  if (key === 'site') {
    check(Object.keys(row).length, 400, 'Empty site configuration')
    return
  }
  check(validId(row.id), 400, 'Invalid ID')
  if (key === 'people') {
    check(text(row.name) && text(row.status), 400, 'Name and status required')
    for (const field of ['projects', 'cnProjects', 'honors', 'cnHonors', 'achievements', 'cnAchievements'])
      check(row[field] == null || Array.isArray(row[field]))
    for (const field of ['workplace', 'cnWorkplace'])
      check(row[field] == null || (typeof row[field] === 'string' && row[field].length <= 300))
  } else {
    check(text(row.title), 400, 'Title required')
    if (key === 'publications') {
      check(
        Array.isArray(row.authors) &&
          row.authors.length &&
          row.authors.every((a) => text(a)) &&
          /^\d{4}$/.test(row.year),
        400,
        'Authors and four-digit year required',
      )
    }
  }
}

function message(body) {
  const { name, email, subject, message } = body
  check(
    text(name, 120) &&
      text(email, 254) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      text(subject, 250) &&
      text(message, 5000),
    400,
    'Invalid name, email, subject or message',
  )
  return {
    id: crypto.randomUUID(),
    name,
    email,
    subject,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  }
}

async function read(store, key, id, params) {
  const rows = await store.read(key)
  if (key === 'site') return json(rows)
  if (id) {
    const item = rows.find((r) => r.id === id)
    check(item, 404, 'Record not found')
    if (key !== 'people') return json(item)
    const publications = (await store.read('publications')).filter((p) =>
      p.authors.some((a) => a === item.name || a === item.cnName || a === item.id),
    )
    return json({ ...item, publications })
  }
  const query = (params.get('q') || '').trim().toLowerCase()
  const match = (v) =>
    String(v ?? '')
      .toLowerCase()
      .includes(query)
  const eq = (field, row) => !params.get(field) || String(row[field]) === params.get(field)
  if (key === 'people')
    return json(
      rows.filter(
        (p) =>
          eq('status', p) &&
          [
            p.name,
            p.cnName,
            p.researchArea,
            p.cnResearchArea,
            p.status,
            p.grade,
            p.workplace,
            p.cnWorkplace,
            ...(Array.isArray(p.achievements) ? p.achievements : []),
            ...(Array.isArray(p.cnAchievements) ? p.cnAchievements : []),
          ].some(match),
      ),
    )
  if (key === 'publications') {
    const author = params.get('author')?.toLowerCase()
    return json(
      rows.filter(
        (p) =>
          eq('year', p) &&
          eq('type', p) &&
          (!author || p.authors.some((a) => a.toLowerCase() === author)) &&
          [p.title, p.authors, p.venue, p.abstract].some(match),
      ),
    )
  }
  if (key === 'plog') return json(rows.filter((p) => eq('category', p)))
  if (key === 'messages') return json(rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  if (key === 'news') {
    rows.sort((a, b) => String(b.publishedTime).localeCompare(String(a.publishedTime)))
    if (params.has('page') || params.has('size')) {
      const page = Number(params.get('page') ?? 1)
      const size = Number(params.get('size') ?? 6)
      check(Number.isSafeInteger(page) && page > 0 && Number.isInteger(size) && size > 0 && size <= 100)
      return json({ items: rows.slice((page - 1) * size, page * size), total: rows.length, page, size })
    }
  }
  return json(rows)
}

async function dispatch(request, store, password, ip) {
  const url = new URL(request.url)
  const path = url.pathname.match(/^\/api\/v1\/([a-z]+)(?:\/([^/]+))?\/?$/)
  check(path, 404, 'Unknown API path')
  const [, key, id] = path
  const { method } = request
  if (key === 'health' && method === 'GET' && !id) {
    await store.health?.()
    return json({ ok: true, mode: store.mode })
  }
  if (key === 'uploads' && id && method === 'GET' && store.image) return store.image(id)
  const collection = datasets.includes(key) || key === 'messages'
  if (collection && key !== 'messages' && method === 'GET' && !(key === 'site' && id)) {
    return read(store, key, id, url.searchParams)
  }
  check(
    store.mode !== 'static',
    503,
    'Static site: bind DB and apply cloudflare/schema.sql to enable writes',
  )
  const login = key === 'auth' && id === 'login' && method === 'POST'
  const submit = key === 'messages' && !id && method === 'POST'
  if (login || submit) {
    check(
      await store.allow(await digest(key + ':' + ip), login ? 12 : 5),
      429,
      'Too many requests. Retry in one minute.',
    )
    const body = await parse(request)
    if (submit) return json(await store.create(key, message(body)), 201)
    check(password, 503, 'Set ADMIN_PASSWORD before signing in')
    check(
      typeof body.password === 'string' && (await digest(body.password)) === (await digest(password)),
      401,
      'Incorrect password',
    )
    const token = crypto.randomUUID() + crypto.randomUUID()
    await store.session(await digest(token + password), Date.now() + 8 * 3600 * 1000)
    return json({ token })
  }
  check(collection || key === 'upload' || key === 'backup', 404, 'Unknown API path')
  const token = request.headers.get('authorization')?.match(/^Bearer ([\da-f-]{72})$/i)?.[1]
  check(
    token && password && (await store.authorized(await digest(token + password))),
    401,
    'Please sign in again',
  )
  if (key === 'upload' && method === 'POST' && !id) return uploadImage(request, store)
  if (key === 'backup' && method === 'PUT' && !id) {
    const body = await parse(request)
    for (const name of datasets) {
      if (name === 'site') validate(name, body.site)
      else {
        const list = body[name]
        check(Array.isArray(list), 400, 'Missing dataset: ' + name)
        for (const row of list) validate(name, row)
        check(new Set(list.map((r) => r.id)).size === list.length, 409, 'Duplicate ID in ' + name)
      }
    }
    await store.replace(Object.fromEntries(datasets.map((k) => [k, body[k]])))
    return json({ ok: true })
  }
  check(collection, 405, 'Method not allowed')
  if (key === 'site') {
    check(method === 'PUT' && !id, 405, 'Use PUT /site')
    const site = { ...(await store.read(key)), ...(await parse(request)) }
    validate(key, site)
    await store.replace({ site })
    return json(site)
  }
  if (key === 'messages' && method === 'GET') return read(store, key, id, url.searchParams)
  if (method === 'POST' && !id && key !== 'messages') {
    const row = await parse(request)
    row.id ||= crypto.randomUUID()
    validate(key, row)
    return json(await store.create(key, row), 201)
  }
  check(validId(id) && ['DELETE', 'PUT'].includes(method), 405, 'Expected PUT or DELETE with valid ID')
  if (method === 'DELETE') {
    await store.remove(key, id)
    return json({ ok: true })
  }
  const body = await parse(request)
  const current = (await store.read(key)).find((r) => r.id === id)
  check(current, 404, 'Record not found')
  const row = { ...current, ...body, id }
  if (key === 'messages') check(typeof body.read === 'boolean' && Object.keys(body).length === 1)
  else validate(key, row)
  await store.update(key, row)
  return json(row)
}

export async function handle(request, store, password, ip) {
  try {
    return await dispatch(request, store, password, ip)
  } catch (err) {
    if (err.status && err.status >= 400 && err.status <= 599)
      return json({ error: err.message }, err.status)
    console.error('API error:', err.message)
    return json({ error: 'Storage unavailable. Check data files or database schema.' }, 500)
  }
}
