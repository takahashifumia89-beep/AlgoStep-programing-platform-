import { useState } from 'react'
import Workspace from './Workspace'
import { challenges } from './challenges'
import { tr } from './contentLocales'
import type { MentorContext } from './mentorContext'
import { btn, langs, muted, readLocal, writeLocal } from './ui'

export default function GuestChallenges({ locale, dark, onMentor, onLogin }: {
  locale: number; dark: boolean; onMentor: (context: MentorContext) => void; onLogin: () => void
}) {
  const [problem, setProblem] = useState(() => {
    const saved = Number(new URLSearchParams(location.search).get('task') ?? readLocal('algostep-guest-problem', 0))
    return Number.isInteger(saved) && saved >= 0 && saved < challenges.length ? saved : 0
  })
  const [language, setLanguage] = useState(() => {
    const saved = readLocal('algostep-guest-language', 'Python')
    return langs.includes(saved) ? saved : 'Python'
  })
  const [checked, setChecked] = useState<number[]>([])
  return <div className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <p className={muted}>{tr(locale, 'Sign in to save task results to your account.', 'Войди, чтобы сохранять результаты задач в аккаунте.', 'Есеп нәтижелерін тіркелгіде сақтау үшін кір.')}</p>
      <button className={btn} onClick={onLogin}>{tr(locale, 'Sign in', 'Войти', 'Кіру')}</button>
    </div>
    <Workspace dark={dark} locale={locale} draftKey="algostep-guest-task-drafts" current={problem}
      onSelect={value => { setProblem(value); writeLocal('algostep-guest-problem', value) }}
      lang={language} onLanguage={value => { setLanguage(value); writeLocal('algostep-guest-language', value) }}
      checked={checked} onCheck={value => setChecked(current => current.includes(value) ? current : [...current, value])}
      onMentor={onMentor}/>
  </div>
}
