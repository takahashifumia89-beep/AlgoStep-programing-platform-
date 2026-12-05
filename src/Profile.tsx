import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { api, apiError, type Results, type User } from './accountApi'
import { tr } from './contentLocales'
import { learnerLevel } from './level'
import SectionHeading from './SectionHeading'
import { btn, muted, panel } from './ui'

export default function Profile({ user, locale, onResults }: { user: User; locale: number; onResults: () => void }) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [result, setResult] = useState<Results>()
  const [error, setError] = useState<unknown>()
  const [request, retry] = useState(0)
  useEffect(() => {
    let current = true
    api<Results>('progress?offset=' + -new Date().getTimezoneOffset()).then(value => {
      if (current) { setResult(value); setError(undefined) }
    }, reason => { if (current) setError(reason) })
    return () => { current = false }
  }, [request])
  const level = result && learnerLevel(result.completed.length)

  return <main className="min-w-0 space-y-5">
    <SectionHeading kind="profile" title={text('Profile', 'Профиль', 'Профиль')}/>
    <section className={`${panel} flex flex-wrap items-center gap-4 p-6`}>
      <span aria-hidden="true" className="grid size-16 place-items-center rounded-2xl bg-selected text-2xl font-bold text-accent">{user.username.slice(0, 2).toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <h2 className="break-all text-xl font-bold">{user.username}</h2>
        {level && <p className="mt-1 flex items-center gap-2 font-semibold text-accent"><Trophy size={17}/>{text(`Level ${level.rank}`, `Уровень ${level.rank}`, `${level.rank}-деңгей`)} · {level.xp} XP</p>}
      </div>
      <button className={btn} onClick={onResults}>{text('View results', 'Смотреть результаты', 'Нәтижелерді көру')}</button>
    </section>
    {level && <section className={`${panel} space-y-2 p-5`}>
      <p id="profile-level" className="font-semibold">{text(`${level.remaining} XP to level ${level.rank + 1}`, `До уровня ${level.rank + 1} осталось ${level.remaining} XP`, `${level.rank + 1}-деңгейге ${level.remaining} XP қалды`)}</p>
      <progress aria-labelledby="profile-level" className="w-full accent-accent" max={200} value={level.current}/>
      <p className={muted}>{text('Earn 50 XP the first time you complete an algorithm lesson for a language.', 'Первое прохождение урока по алгоритмам на каждом языке приносит 50 XP.', 'Әр тілдегі алгоритм сабағын алғаш аяқтау 50 XP береді.')}</p>
    </section>}
    {!result && !error && <p role="status">{text('Loading profile…', 'Загрузка профиля…', 'Профиль жүктелуде…')}</p>}
    {!!error && <p role="alert">{apiError(error, locale)} <button className={btn} onClick={() => { setError(undefined); retry(value => value + 1) }}>{text('Retry', 'Повторить', 'Қайталау')}</button></p>}
  </main>
}
