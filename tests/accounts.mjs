import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { test } from 'node:test'

const origin = process.env.ALGOSTEP_TEST_URL ?? 'http://127.0.0.1:3002'
const suffix = randomBytes(5).toString('hex')
const alice = { username: 'alice_' + suffix, password: 'testing-password-123' }
const bob = { username: 'bob_' + suffix, password: 'another-password-123' }

async function request(path, { data, cookie, originHeader = origin } = {}) {
  const headers = {}
  if (cookie) headers.Cookie = cookie
  if (data) {
    headers.Origin = originHeader
    headers['Content-Type'] = 'application/json'
  }
  const response = await fetch(origin + '/api/' + path, {
    method: data ? 'POST' : 'GET', headers, body: data ? JSON.stringify(data) : undefined,
  })
  return { status: response.status, body: await response.json(), cookie: response.headers.get('set-cookie') }
}

test('accounts isolate progress and preserve it after signing in again', async () => {
  assert.equal((await request('progress')).status, 401)
  assert.equal((await request('mentor', { data: {} })).status, 401)
  assert.equal((await request('register', { data: alice, originHeader: 'https://example.com' })).status, 403)
  const registered = await request('register', { data: alice })
  assert.equal(registered.status, 200, JSON.stringify(registered.body))
  assert.match(registered.cookie, /HttpOnly; SameSite=Lax/)
  const cookie = registered.cookie.split(';')[0]
  assert.equal((await request('mentor', { cookie, data: {} })).status, 400)
  assert.equal((await request('register', { data: alice })).status, 409)
  assert.equal((await request('login', { data: { ...alice, password: 'wrong-password' } })).status, 401)
  assert.equal((await request('session', { cookie })).body.user.username, alice.username)

  const lesson = { topic: 0, language: 'Python', answer: 1 }
  assert.equal((await request('lesson', { cookie, data: { ...lesson, answer: 0 } })).body.correct, false)
  assert.equal((await request('lesson', { cookie, data: lesson })).body.correct, true)
  await request('lesson', { cookie, data: lesson })
  assert.equal((await request('sample', { cookie, data: { problem: 14, output: '3 1 4 2' } })).body.correct, false)
  assert.equal((await request('sample', { cookie, data: { problem: 14, output: '3 1\n4 2' } })).body.correct, true)
  assert.equal((await request('quiz', { cookie, data: { answers: [1] } })).status, 400)
  const quiz = await request('quiz', { cookie, data: { answers: [1, 0, 2, 1, 1, 1, 0, 2, 0, 1] } })
  assert.deepEqual([quiz.body.score, quiz.body.total], [10, 10])

  const saveCourse = (kind, value) => request('course-progress', { cookie, data: { kind, value } })
  assert.equal((await saveCourse('lesson', 'invalid')).status, 400)
  assert.deepEqual((await saveCourse('lesson', '1:2')).body.lessons, ['1:2'])
  assert.deepEqual((await saveCourse('lesson', '1:2')).body.lessons, ['1:2'])
  assert.equal((await saveCourse('lesson', '1:38')).status, 400)
  assert.equal((await saveCourse('lesson', '9:5')).status, 400)
  assert.deepEqual((await saveCourse('lesson', '1:37')).body.lessons, ['1:2', '1:37'])
  assert.deepEqual((await saveCourse('practice', 1)).body.practice, [1])
  assert.deepEqual((await saveCourse('assessment', [1, 2, 3])).body.assessment, [1, 2, 3])
  assert.deepEqual((await saveCourse('assessment', [2, 3, 1])).body.assessment, [2, 3, 1])

  const otherAccount = await request('register', { data: bob })
  assert.equal(otherAccount.status, 200)
  assert.deepEqual((await request('progress', { cookie: otherAccount.cookie.split(';')[0] })).body, {
    completed: [], checked: [], days: [], quizzes: [],
  })
  assert.deepEqual((await request('course-progress', { cookie: otherAccount.cookie.split(';')[0] })).body, {
    lessons: [], practice: [], assessment: null,
  })
  assert.equal((await request('logout', { cookie, data: {} })).status, 200)
  assert.equal((await request('progress', { cookie })).status, 401)
  const relogin = await request('login', { data: alice })
  assert.equal(relogin.status, 200)
  const saved = (await request('progress', { cookie: relogin.cookie.split(';')[0] })).body
  assert.deepEqual(saved.completed, ['Python:Variables'])
  assert.deepEqual(saved.checked, [14])
  assert.equal(saved.days.length, 1)
  assert.equal(saved.quizzes[0].score, 10)
  assert.deepEqual((await request('course-progress', { cookie: relogin.cookie.split(';')[0] })).body, {
    lessons: ['1:2', '1:37'], practice: [1], assessment: [2, 3, 1],
  })
})
