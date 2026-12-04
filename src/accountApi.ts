import { tr } from './contentLocales'

export type User = { id: string; username: string }
export type QuizAttempt = { id: number; score: number; total: number; takenAt: string }
export type Results = { completed: string[]; checked: number[]; days: string[]; quizzes: QuizAttempt[] }
export type QuizResult = { correct: boolean[]; score: number; total: number }

export class ApiError extends Error {
  constructor(readonly code: string, readonly status: number) {
    super(code)
  }
}

export async function api<T>(path: string, data?: object): Promise<T> {
  const response = await fetch('/api/' + path, data ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  } : undefined)
  const body = await response.json().catch(() => null)
  if (!response.ok || !body) throw new ApiError(body?.error ?? 'service_unavailable', response.status)
  return body as T
}

export function apiError(error: unknown, locale: number) {
  const messages: Record<string, [string, string, string]> = {
    invalid_fields: ['Check the fields and try again.', 'Проверьте заполнение полей.', 'Өрістерді тексеріп, қайта көріңіз.'],
    username_taken: ['This username is taken.', 'Этот логин уже занят.', 'Бұл логин бос емес.'],
    invalid_login: ['Wrong username or password.', 'Неверный логин или пароль.', 'Логин немесе құпиясөз қате.'],
    too_many_attempts: ['Too many attempts. Try again in 15 minutes.', 'Слишком много попыток. Повторите через 15 минут.', 'Әрекет тым көп. 15 минуттан кейін қайталаңыз.'],
    login_required: ['Sign in to continue.', 'Войдите, чтобы продолжить.', 'Жалғастыру үшін кіріңіз.'],
  }
  const fallback = ['Could not reach the service. Try again.', 'Сервис недоступен. Попробуйте ещё раз.', 'Қызмет қолжетімсіз. Қайта көріңіз.'] as const
  return tr(locale, ...(messages[error instanceof ApiError ? error.code : ''] ?? fallback))
}
