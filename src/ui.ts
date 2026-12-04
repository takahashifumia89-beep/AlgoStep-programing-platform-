export const panel = 'rounded-3xl border border-line bg-surface'
export const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:bg-raised transition disabled:opacity-50 disabled:cursor-not-allowed'
export const primary = `${btn} bg-accent border-accent text-on-accent enabled:hover:bg-accent/90`
export const field = 'min-h-11 rounded-2xl border border-line bg-raised px-3 text-sm text-ink'
export const muted = 'text-muted-ink'
export { langs } from './learning'
export const difficultyColors = ['text-positive','text-accent','text-caution','text-accent']
export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback } catch { return fallback }
}
export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage may be disabled. */ }
}
