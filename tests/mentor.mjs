import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mentor } from '../worker/mentor.ts'

const request = { question: 'Неге нәтиже қате?', code: 'print(7 / 0)', failure: 'ZeroDivisionError', level: 'beginner', language: 'kk', history: [] }
const db = (allowed, keys = []) => ({
  prepare: () => ({ bind: (key) => { keys.push(key); return { first: async () => allowed ? { attempts: 1 } : null } } }),
})

test('mentor selects language and level, bounds model use and returns a known lesson', async () => {
  const keys = []
  const ai = {
    async run(model, options) {
      assert.equal(model, '@cf/google/gemma-4-26b-a4b-it')
      assert.match(options.messages[0].content, /Kazakh.*beginner/)
      assert.match(options.messages.at(-1).content, /ZeroDivisionError/)
      assert.equal(options.store, false)
      assert.equal(options.max_completion_tokens, 500)
      return { choices: [{ message: { content: 'Нөлге бөлуге болмайды. Бөлгішті тексер.\nLESSON: conditions' } }] }
    },
  }
  const result = await mentor(db(true, keys), ai, 'learner-1', request)
  assert.deepEqual(result, { status: 200, reply: 'Нөлге бөлуге болмайды. Бөлгішті тексер.', topic: 'conditions' })
  assert.deepEqual(keys, ['mentor:user:learner-1', 'mentor:site'])
})

test('mentor validates input and rejects quota exhaustion and provider failure', async () => {
  const unreachable = { async run() { assert.fail('provider should not be called') } }
  assert.equal((await mentor(db(true), unreachable, 'learner-1', { ...request, language: 'invalid' })).status, 400)
  assert.equal((await mentor(db(false), unreachable, 'learner-1', request)).status, 429)
  assert.equal((await mentor(db(true), undefined, 'learner-1', request)).status, 503)
  const failure = { async run() { throw new Error('provider details') } }
  assert.deepEqual(await mentor(db(true), failure, 'learner-1', request), { status: 503, error: 'mentor_unavailable' })
})
