import { extensionSize, extendedTrackNames } from './extendedCourse'
import { tracks, units } from './course'

export const lessonCount = tracks.length * units.length + extendedTrackNames.length * extensionSize

export function isCourseLessonKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*):(0|[1-9]\d*)$/.test(value)) return false
  const [track, unit] = value.split(':').map(Number)
  const name = tracks[track]?.name
  return !!name && unit < units.length + (extendedTrackNames.includes(name) ? extensionSize : 0)
}
