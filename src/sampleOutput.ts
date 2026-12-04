// Preserve rows in matrix outputs while accepting differences in horizontal spacing.
const normalize = (value: string) => value.trim()
  .split(/\r\n?|\n/)
  .map(line => line.trim().replace(/[^\S\r\n]+/g, ' '))
  .join('\n')

export const matchesSampleOutput = (output: string, expected: string) =>
  normalize(output) === normalize(expected)
