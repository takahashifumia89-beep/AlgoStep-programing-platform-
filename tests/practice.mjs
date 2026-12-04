import assert from 'node:assert/strict'
import { test } from 'node:test'
import { trace } from '../src/programming/algorithms.ts'
import { challenges } from '../src/challenges.ts'
import { challengeCases } from '../src/challengeCases.ts'

test('all four sorts produce ordered data and record each exchange', () => {
  for (const algorithm of ['bubble', 'insertion', 'selection', 'quick']) {
    for (const input of [[34, -2, 1, 2, 2], [5, 4, 3], [0, 0], [1, 2, 3]]) {
      const frames = trace(algorithm, input, 0)
      assert.deepEqual(frames.at(-1).values, [...input].sort((a, b) => a - b))
      for (let i = 1; i < frames.length; i++) {
        const current = frames[i], previous = frames[i - 1]
        if (!current.exchange) continue
        const [left, right] = current.exchange
        assert.equal(current.swaps, previous.swaps + 1)
        assert.equal(current.values[left], previous.values[right])
        assert.equal(current.values[right], previous.values[left])
      }
    }
  }
})

test('each challenge has 10 to 15 distinct test inputs including its example', () => {
  assert.equal(challengeCases.length, challenges.length)
  for (const challenge of challenges) {
    const cases = challengeCases[challenge.id]
    const total = new Set([challenge.input, ...cases.map(item => item.input)]).size
    assert.ok(total >= 10 && total <= 15, challenge.title)
    assert.ok(cases.every(item => item.input.length && item.expected.length), challenge.title)
  }
})
