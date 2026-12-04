export const panel = 'rounded-2xl border border-[#242c46] bg-[#10162a]'
export const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#344365] px-4 text-sm font-semibold hover:bg-[#233151] transition disabled:opacity-50 disabled:cursor-not-allowed'
export const primary = `${btn} !bg-[#2865da] !border-[#4381fb] text-white enabled:hover:!bg-[#3474ef]`
export const field = 'min-h-11 rounded-xl border border-[#344365] bg-[#0a1022] px-3 text-sm text-white'
export const muted = 'text-[#bdc9e1]'
export const langs = ['Python','C','C++','Java','JavaScript','C#','PHP','Go','Rust','Kotlin','Swift','Ruby']
export const difficultyColors = ['text-emerald-300','text-cyan-300','text-amber-300','text-violet-300']
export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback } catch { return fallback }
}
export function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage may be disabled. */ }
}
