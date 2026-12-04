import { useEffect, useRef, useState } from 'react'
import { api } from '../accountApi'
import { readLocal, writeLocal } from '../ui'

type Progress = { lessons: string[]; assessment: number[] | null; practice: number[] }
type Event = { kind: 'lesson'; value: string } | { kind: 'practice'; value: number } | { kind: 'assessment'; value: number[] }
const key = 'cs-algostep-progress-v1'
const empty: Progress = { lessons: [], assessment: null, practice: [] }

function readGuest(): Progress {
  const saved = readLocal<Partial<Progress>>(key, empty)
  const assessment = saved.assessment
  return {
    lessons: Array.isArray(saved.lessons) ? saved.lessons.filter(value => typeof value === 'string' && /^([0-9]|1[0-3]):[0-4]$/.test(value)) : [],
    practice: Array.isArray(saved.practice) ? saved.practice.filter(value => value === 0 || value === 1 || value === 2) : [],
    assessment: Array.isArray(assessment) && assessment.length === 3 &&
      assessment.every(value => Number.isInteger(value) && value >= 0 && value <= 3) ? assessment : null,
  }
}

export function useCourseProgress(userId: string | undefined) {
  const [progress, setProgress] = useState(() => userId ? empty : readGuest())
  const outbox = userId ? `algostep-course-outbox:${userId}` : ''
  const [pending, setPending] = useState<Event[]>(() => outbox ? readLocal<Event[]>(outbox, []) : [])
  function updateQueue(update: (queue: Event[]) => Event[]) {
    setPending(queue => {
      const next = update(queue)
      writeLocal(outbox, next)
      return next
    })
  }
  const [error, setError] = useState<unknown>()
  const [ready, setReady] = useState(!userId)
  const [revision, setRevision] = useState(0)
  const sending = useRef(false)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])
  useEffect(() => {
    if (!userId) { writeLocal(key, progress) }
  }, [progress, userId])
  useEffect(() => {
    if (!userId) return
    let current = true
    api<Progress>('course-progress').then(saved => {
      if (current) { setProgress(saved); setReady(true); setError(undefined) }
    }, reason => { if (current) setError(reason) })
    return () => { current = false }
  }, [userId, revision])
  useEffect(() => {
    if (!userId || !ready || pending.length === 0 || sending.current || error) return
    sending.current = true
    api<Progress>('course-progress', pending[0]).then(saved => {
      sending.current = false
      if (alive.current) {
        setProgress(saved)
        updateQueue(queue => queue.slice(1))
      }
    }, reason => { sending.current = false; if (alive.current) setError(reason) })
  }, [userId, ready, pending, error])

  function record(event: Event) {
    if (userId) {
      updateQueue(queue => [...queue, event])
      return
    }
    setProgress(current => {
      if (event.kind === 'assessment') return { ...current, assessment: event.value }
      if (event.kind === 'lesson') return { ...current, lessons: [...new Set([...current.lessons, event.value])] }
      return { ...current, practice: [...new Set([...current.practice, event.value])] }
    })
  }

  function retry() {
    setError(undefined)
    if (!ready) setRevision(value => value + 1)
  }
  const guest = userId ? readGuest() : empty
  const guestEvents: Event[] = [
    ...guest.lessons.filter(value => !progress.lessons.includes(value)).map(value => ({ kind: 'lesson' as const, value })),
    ...guest.practice.filter(value => !progress.practice.includes(value)).map(value => ({ kind: 'practice' as const, value })),
    ...(!progress.assessment && guest.assessment ? [{ kind: 'assessment' as const, value: guest.assessment }] : []),
  ]
  const importGuest = ready && !pending.length && guestEvents.length > 0
    ? () => updateQueue(queue => [...queue, ...guestEvents])
    : undefined
  return { progress, record, ready, error, retry, importGuest, saving: pending.length > 0 }
}
