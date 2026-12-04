const cookieName = 'algostep_session'
const sessionLifetime = 60 * 60 * 24 * 14
const encoder = new TextEncoder()

const hex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
const random = (length: number) => hex(crypto.getRandomValues(new Uint8Array(length)))
const digest = async (value: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))))
const time = () => Math.floor(Date.now() / 1000)

type Credentials = { username?: unknown; password?: unknown }
export type User = { id: string; username: string }

function cookie(value: string, age: number, secure: boolean) {
  return `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`
}

async function passwordHash(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100_000,
  }, key, 256))
}

async function verifyPassword(password: string, salt: string, stored: string) {
  const actual = await passwordHash(password, salt)
  const expected = Uint8Array.from(stored.match(/../g) ?? [], byte => Number.parseInt(byte, 16))
  return expected.length === actual.length && crypto.subtle.timingSafeEqual(actual, expected)
}

const readToken = (request: Request) => {
  const value = request.headers.get('Cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
  return value && /^[a-f0-9]{64}$/.test(value) ? value : null
}

export async function sessionUser(db: D1Database, request: Request) {
  const token = readToken(request)
  if (!token) return null
  return db.prepare('SELECT users.id, username FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ?')
    .bind(await digest(token), time()).first<User>()
}

export async function clearSession(db: D1Database, request: Request, secure: boolean) {
  const token = readToken(request)
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await digest(token)).run()
  return cookie('', 0, secure)
}

async function withinLoginLimit(db: D1Database, request: Request, username: string) {
  const now = time()
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
  const keys = await Promise.all([digest('ip:' + ip), digest('user:' + username)])
  const counter = (key: string) => db.prepare(`
    INSERT INTO auth_limits (key, attempts, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = CASE WHEN expires_at <= ? THEN 1 ELSE MIN(attempts + 1, 31) END,
      expires_at = CASE WHEN expires_at <= ? THEN excluded.expires_at ELSE expires_at END
    RETURNING attempts
  `).bind(key, now + 900, now, now)
  const [ipCount, userCount] = await db.batch<{ attempts: number }>([
    counter(keys[0]), counter(keys[1]), db.prepare('DELETE FROM auth_limits WHERE expires_at <= ?').bind(now),
  ])
  return ipCount.results[0].attempts <= 30 && userCount.results[0].attempts <= 10
}

export async function authenticate(db: D1Database, request: Request, input: Credentials, register: boolean, secure: boolean) {
  const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : ''
  const password = input.password
  if (!/^[a-z0-9_]{3,24}$/.test(username) || typeof password !== 'string' || password.length < 10 || password.length > 128) {
    return { error: 'invalid_fields', status: 400 } as const
  }
  if (!await withinLoginLimit(db, request, username)) return { error: 'too_many_attempts', status: 429 } as const

  let user: User
  if (register) {
    user = { id: crypto.randomUUID(), username }
    const salt = random(16)
    const hash = hex(await passwordHash(password, salt))
    const insert = await db.prepare('INSERT INTO users (id, username, password_hash, salt) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO NOTHING')
      .bind(user.id, username, hash, salt).run()
    if (!insert.meta.changes) return { error: 'username_taken', status: 409 } as const
  } else {
    const account = await db.prepare('SELECT id, username, password_hash, salt FROM users WHERE username = ?').bind(username)
      .first<User & { password_hash: string; salt: string }>()
    const valid = await verifyPassword(password, account?.salt ?? '0'.repeat(32), account?.password_hash ?? '0'.repeat(64))
    if (!account || !valid) return { error: 'invalid_login', status: 401 } as const
    user = { id: account.id, username: account.username }
  }

  const token = random(32)
  const oldToken = readToken(request)
  const now = time()
  const statements = [
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await digest(token), user.id, now + sessionLifetime),
  ]
  if (oldToken) statements.push(db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await digest(oldToken)))
  await db.batch(statements)
  return { user, session: cookie(token, sessionLifetime, secure) } as const
}
