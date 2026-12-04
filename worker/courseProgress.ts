export async function courseProgress(db: D1Database, userId: string) {
  const { results } = await db.prepare('SELECT kind, value FROM course_progress WHERE user_id = ?')
    .bind(userId).all<{ kind: string; value: string }>()
  const latest = results.find(row => row.kind === 'assessment')
  return {
    lessons: results.filter(row => row.kind === 'lesson').map(row => row.value),
    practice: results.filter(row => row.kind === 'practice').map(row => Number(row.value)),
    assessment: latest ? JSON.parse(latest.value) as number[] : null,
  }
}

export async function saveCourseProgress(db: D1Database, userId: string, event: Record<string, unknown>) {
  const { kind, value } = event
  if (kind === 'assessment' && Array.isArray(value) && value.length === 3 &&
      value.every(score => Number.isInteger(score) && score >= 0 && score <= 3)) {
    await db.prepare(`INSERT INTO course_progress (user_id, kind, value) VALUES (?, 'assessment', ?)
      ON CONFLICT (user_id) WHERE kind = 'assessment' DO UPDATE SET value = excluded.value`)
      .bind(userId, JSON.stringify(value)).run()
  } else if ((kind === 'lesson' && typeof value === 'string' && /^[0-6]:[0-2]$/.test(value)) ||
             (kind === 'practice' && (value === 0 || value === 1 || value === 2))) {
    await db.prepare('INSERT OR IGNORE INTO course_progress (user_id, kind, value) VALUES (?, ?, ?)')
      .bind(userId, kind, String(value)).run()
  } else {
    return null
  }
  return courseProgress(db, userId)
}
