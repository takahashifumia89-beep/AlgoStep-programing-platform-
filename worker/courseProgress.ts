import { isCourseLessonKey } from '../src/programming/courseKeys'

async function withCourseSchema<T>(db: D1Database, work: () => Promise<T>): Promise<T> {
  try { return await work() } catch (error) {
    if (!/no such table: (?:main\.)?course_progress/i.test(String(error))) throw error
    await db.batch([db.prepare(`CREATE TABLE IF NOT EXISTS course_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('lesson', 'practice', 'assessment')),
  value TEXT NOT NULL,
  PRIMARY KEY (user_id, kind, value)
)`), db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS course_latest_assessment
ON course_progress (user_id) WHERE kind = 'assessment'`)])
    return work()
  }
}

export async function courseProgress(db: D1Database, userId: string) {
  const { results } = await withCourseSchema(db, () => db.prepare('SELECT kind, value FROM course_progress WHERE user_id = ?')
    .bind(userId).all<{ kind: string; value: string }>())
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
    await withCourseSchema(db, () => db.prepare(`INSERT INTO course_progress (user_id, kind, value) VALUES (?, 'assessment', ?)
      ON CONFLICT (user_id) WHERE kind = 'assessment' DO UPDATE SET value = excluded.value`)
      .bind(userId, JSON.stringify(value)).run())
  } else if ((kind === 'lesson' && isCourseLessonKey(value)) ||
             (kind === 'practice' && (value === 0 || value === 1 || value === 2))) {
    await withCourseSchema(db, () => db.prepare('INSERT OR IGNORE INTO course_progress (user_id, kind, value) VALUES (?, ?, ?)')
      .bind(userId, kind, String(value)).run())
  } else {
    return null
  }
  return courseProgress(db, userId)
}
