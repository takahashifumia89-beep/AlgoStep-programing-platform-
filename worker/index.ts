/// <reference types="@cloudflare/workers-types" />
import { courseProgress, saveCourseProgress } from './courseProgress'
import { mentor } from './mentor'
import { authenticate, clearSession, sessionUser } from './auth'
import { challenges } from '../src/challenges'
import { langs, lessons, topics } from '../src/learning'
import { matchesSampleOutput } from '../src/sampleOutput'

type Env = { DB: D1Database; APP_ORIGIN?: string; AI?: Ai }
type Payload = Record<string, unknown>
const json = (value: unknown, status = 200, session?: string) => Response.json(value, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(session ? { 'Set-Cookie': session } : {}) },
})
const error = (code: string, status: number) => json({ error: code }, status)

async function readPayload(request: Request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return null
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let text = ''
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.length
      if (size > 24 * 1024) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    const value = JSON.parse(text + decoder.decode())
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Payload : null
  } catch {
    return null
  }
}

async function progress(db: D1Database, user: string, offset: number) {
  const [completed, checked, days, quizzes] = await db.batch<Record<string, unknown>>([
    db.prepare('SELECT language, topic FROM lesson_progress WHERE user_id = ? ORDER BY completed_at, topic').bind(user),
    db.prepare('SELECT problem FROM sample_progress WHERE user_id = ? ORDER BY checked_at, problem').bind(user),
    db.prepare(`SELECT DISTINCT date(activity, ?) AS day FROM (
      SELECT completed_at AS activity FROM lesson_progress WHERE user_id = ?
      UNION ALL SELECT checked_at FROM sample_progress WHERE user_id = ?
      UNION ALL SELECT taken_at FROM quiz_attempts WHERE user_id = ?
    ) ORDER BY day DESC`).bind(`${offset} minutes`, user, user, user),
    db.prepare('SELECT id, score, total, taken_at AS takenAt FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20').bind(user),
  ])
  return {
    completed: completed.results.map(row => `${row.language}:${topics[Number(row.topic)]}`),
    checked: checked.results.map(row => Number(row.problem)),
    days: days.results.map(row => String(row.day).split('-').map(Number).join('-')),
    quizzes: quizzes.results,
  }
}

const index = (value: unknown, length: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < length

async function handle(request: Request, { DB, APP_ORIGIN, AI }: Env) {
  const url = new URL(request.url)
  const path = url.pathname
  const method = request.method
  if (method !== 'GET' && method !== 'POST') return error('method_not_allowed', 405)
  const origin = request.headers.get('Origin')
  if (method === 'POST' && (!origin || (origin !== url.origin && origin !== APP_ORIGIN))) return error('forbidden', 403)
  const secureCookie = url.protocol === 'https:' || APP_ORIGIN?.startsWith('https:') === true
  const payload = method === 'POST' ? await readPayload(request) : null
  if (method === 'POST' && !payload) return error('invalid_request', 400)

  if (payload && (path === '/api/register' || path === '/api/login')) {
    const result = await authenticate(DB, request, payload, path === '/api/register', secureCookie)
    return result.user ? json({ user: result.user }, 200, result.session) : error(result.error, result.status)
  }
  if (payload && path === '/api/logout') return json({}, 200, await clearSession(DB, request, secureCookie))
  const user = await sessionUser(DB, request)
  if (method === 'GET' && path === '/api/session') return json({ user })
  if (!user) return error('login_required', 401)

  if (path === '/api/course-progress') {
    if (!payload) return json(await courseProgress(DB, user.id))
    const saved = await saveCourseProgress(DB, user.id, payload)
    return saved ? json(saved) : error('invalid_fields', 400)
  }
  if (payload && path === '/api/mentor') {
    const result = await mentor(DB, AI, user.id, payload)
    return result.status === 200 ? json({ reply: result.reply, topic: result.topic }) : error(result.error, result.status)
  }
  if (method === 'GET' && path === '/api/progress') {
    const requested = Number(url.searchParams.get('offset'))
    const offset = Number.isInteger(requested) && Math.abs(requested) <= 840 ? requested : 0
    return json(await progress(DB, user.id, offset))
  }
  if (payload && path === '/api/lesson') {
    const { topic, language, answer } = payload
    if (!index(topic, lessons.length) || typeof language !== 'string' || !langs.includes(language) || !index(answer, lessons[topic][4].length)) {
      return error('invalid_fields', 400)
    }
    const correct = answer === lessons[topic][5]
    if (correct) await DB.prepare('INSERT OR IGNORE INTO lesson_progress (user_id, language, topic) VALUES (?, ?, ?)').bind(user.id, language, topic).run()
    return json({ correct })
  }
  if (payload && path === '/api/sample') {
    const { problem, output } = payload
    if (!index(problem, challenges.length) || typeof output !== 'string') return error('invalid_fields', 400)
    const correct = matchesSampleOutput(output, challenges[problem].output)
    if (correct) await DB.prepare('INSERT OR IGNORE INTO sample_progress (user_id, problem) VALUES (?, ?)').bind(user.id, problem).run()
    return json({ correct })
  }
  if (payload && path === '/api/quiz') {
    const { answers } = payload
    if (!Array.isArray(answers) || answers.length !== lessons.length || !answers.every((answer, i) => index(answer, lessons[i][4].length))) {
      return error('invalid_fields', 400)
    }
    const correct = lessons.map((lesson, i) => answers[i] === lesson[5])
    const score = correct.filter(Boolean).length
    await DB.prepare('INSERT INTO quiz_attempts (user_id, score, total) VALUES (?, ?, ?)').bind(user.id, score, correct.length).run()
    return json({ correct, score, total: correct.length })
  }
  return error('not_found', 404)
}

export default {
  async fetch(request: Request, env: Env) {
    try {
      return await handle(request, env)
    } catch {
      return error('service_unavailable', 503)
    }
  },
}
