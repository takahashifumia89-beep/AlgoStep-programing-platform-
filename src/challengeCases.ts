export type Case = { input: string; expected: string }
const fixture = (pairs: [string, string][]): Case[] => pairs.map(([input, expected]) => ({ input, expected }))
const wordCases = ['a', 'code', 'level', 'abba', 'aeiou', 'xyz', 'racecar', 'aab', 'book', 'banana']
const arrayCases = [[0], [-8, -3], [4, 2], [1, 1, 1], [-1, 0, 3], [9, 1, 0], [1, 2, 3], [-9], [10, -10], [2, 1, 2]]
const fibonacci = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
const baseCases: Case[][] = [
  fixture(arrayCases.map((_, i) => [`${i} ${2 - i * 2}`, String(2 - i)])),
  fixture(Array.from({ length: 10 }, (_, i) => [String(i - 5), i % 2 ? 'Even' : 'Odd'])),
  fixture(wordCases.map(word => [word, [...word].reverse().join('')])),
  fixture(arrayCases.map(values => [values.join(' '), String(Math.max(...values))])),
  fixture(wordCases.map(word => [word, String((word.match(/[aeiou]/g) ?? []).length)])),
  fixture(wordCases.map(word => [word, word === [...word].reverse().join('') ? 'YES' : 'NO'])),
  fixture(fibonacci.map((value, i) => [String(i), String(value)])),
  fixture(Array.from({ length: 10 }, (_, i) => [String(i), String(Array.from({ length: i }, (_, j) => j + 1).reduce((a, b) => a * b, 1))])),
  fixture(arrayCases.map(values => [values.join(' '), [...new Set(values)].join(' ')])),
  fixture([['0\n-2 2', '0 1'], ['8\n4 7 4', '0 2']]),
  fixture([['0\n-3 0 7', '1'], ['8\n-3 0 7', '-1'], ['2\n2', '0']]),
  fixture([['-2 1\n-2 0', '-2 -2 0 1'], ['7\n1', '1 7']]),
  fixture([['([)]', 'NO'], ['{}[]()', 'YES'], ['(', 'NO']]),
  fixture([['0 0 3', '0 0 0'], ['-2 3', '3 -2'], ['0 2 3', '6 0 0']]),
  fixture([['1\n-3', '-3'], ['3\n1 2 3\n4 5 6\n7 8 9', '7 4 1\n8 5 2\n9 6 3']]),
  fixture([['zzzz', '1'], ['abba', '2'], ['abcdef', '6']]),
  fixture([['0\n2', '0'], ['3\n2 4', '-1'], ['6\n1 3 4', '2']]),
  fixture([['4 0', '4'], ['3 3\n1 2\n2 3\n1 3', '1']]),
  fixture([['2 0', '-1'], ['1 0', '0'], ['3 3\n1 3 5\n1 2 0\n2 3 2', '2']]),
  fixture([['same\nsame', '0'], ['a\nb', '1'], ['abcd\nab', '2']]),
  fixture([['2 2 2', '1'], ['3 2 1', '1'], ['1 3 2 4', '3']]),
  fixture([['1 0\n1 9', '0'], ['1 4\n2 7', '7'], ['3 4\n4 4\n2 3\n2 3', '6']]),
]

const varied = (make: (n: number) => [string, string]) =>
  fixture(Array.from({ length: 9 }, (_, i) => make(i + 1)))

const extraCases: Record<number, Case[]> = {
  9: varied(n => [`${2 * n}\n${n - 2} ${n + 2} ${n + 9}`, '0 1']),
  10: varied(n => [`${n}\n${n - 4} ${n} ${n + 5}`, '1']),
  11: varied(n => [`${n} ${n + 3}\n${n + 1}`, `${n} ${n + 1} ${n + 3}`]),
  12: varied(n => ['('.repeat(n) + (n % 2 ? '[]' : '[}') + ')'.repeat(n), n % 2 ? 'YES' : 'NO']),
  13: varied(n => [`${n} 0 -2`, `0 ${-2 * n} 0`]),
  14: varied(n => [`2\n${n} ${n + 1}\n${n + 2} ${n + 3}`, `${n + 2} ${n}\n${n + 3} ${n + 1}`]),
  15: varied(n => ['a'.repeat(n) + 'bc', '3']),
  16: varied(n => [`${5 * n}\n${2 * n} ${3 * n}`, '2']),
  17: varied(n => [`${n + 2} 1\n1 2`, String(n + 1)]),
  18: varied(n => [`3 3\n1 2 ${n}\n2 3 ${n}\n1 3 ${3 * n}`, String(2 * n)]),
  19: varied(n => ['a'.repeat(n) + '\n' + 'a'.repeat(n) + 'b', '1']),
  20: varied(n => [`${n} ${n + 3} ${n + 1} ${n + 2}`, '3']),
  21: varied(n => [`3 ${4 * n}\n${4 * n} 4\n${2 * n} 3\n${2 * n} 3`, '6']),
}

export const challengeCases = baseCases.map((cases, index) => {
  const unique = new Map<string, Case>()
  for (const item of [...cases, ...(extraCases[index] ?? [])]) unique.set(item.input, item)
  return [...unique.values()]
})
