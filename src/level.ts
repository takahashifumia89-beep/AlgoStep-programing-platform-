export function learnerLevel(lessons: number) {
  const xp = lessons * 50
  return { xp, rank: Math.floor(xp / 200) + 1, current: xp % 200, remaining: 200 - xp % 200 }
}
