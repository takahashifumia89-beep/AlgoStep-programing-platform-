import { useState } from 'react'
import { BookOpen, ChevronRight } from 'lucide-react'
import { api, apiError } from './accountApi'
import { levelFor, levels, topics, variableExamples } from './learning'
import { lessonContent, levelName, topicName, tr } from './contentLocales'
import { btn, field, langs, muted, panel, primary, readLocal, writeLocal } from './ui'

export default function Lessons({ locale, lang, onLanguage, done, onComplete, onResults, storageKey }: {
  locale: number; lang: string; onLanguage: (lang: string) => void; done: string[]
  onComplete: (key: string) => void; onResults: () => void; storageKey: string
}) {
  const [topic, setTopic] = useState(() => {
    const value = readLocal(storageKey, 0)
    return Number.isInteger(value) && value >= 0 && value < topics.length ? value : 0
  })
  const [answer, setAnswer] = useState<number | null>(null)
  const [passed, setPassed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const reset = () => { setAnswer(null); setPassed(false); setError('') }
  const selectTopic = (i: number) => { setTopic(i); writeLocal(storageKey, i); reset() }
  const learn = (language: string) => { onLanguage(language); reset() }
  const [theory, example, exercise, question, choices] = lessonContent(topic, locale)
  async function submitAnswer(index: number) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const { correct } = await api<{ correct: boolean }>('lesson', { topic, language: lang, answer: index })
      setPassed(correct)
      setAnswer(index)
      if (correct) onComplete(`${lang}:${topics[topic]}`)
    } catch (reason) {
      setError(apiError(reason, locale))
    } finally {
      setBusy(false)
    }
  }
  const completed = done.includes(`${lang}:${topics[topic]}`)
  const next = () => topic + 1 < topics.length ? selectTopic(topic + 1) : onResults()

  return <div className="grid items-start gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
    <aside className={`${panel} p-4`}>
      <select aria-label={text('Programming language', 'Язык программирования', 'Бағдарламалау тілі')}
        className={`${field} w-full`} disabled={busy} value={lang} onChange={e => learn(e.target.value)}>
        {langs.map(language => <option key={language}>{language}</option>)}
      </select>
      {levels.map((level, group) => <div className="mt-4" key={level}>
        <h2 className="px-2 text-xs font-semibold uppercase tracking-wider text-blue-200">{levelName(group, locale)}</h2>
        {topics.map((name, i) => levelFor[i] === group && <button key={name} disabled={busy} aria-pressed={i === topic}
          onClick={() => selectTopic(i)}
          className={`mt-1 flex min-h-10 w-full items-center justify-between gap-1 rounded-lg px-2 text-left text-sm ${i === topic ? 'bg-[#25365e]' : 'hover:bg-[#1c2743]'}`}>
          {topicName(i, locale)}
          {done.includes(`${lang}:${name}`) && <span aria-label={text('Completed', 'Пройдено', 'Аяқталды')} className="text-emerald-300">✓</span>}
        </button>)}
      </div>)}
    </aside>
    <article className={`${panel} space-y-5 p-5 sm:p-7`}>
      <div className="flex items-center gap-2 text-sm text-[#9dbaff]">
        <BookOpen size={16}/> {lang} / {levelName(levelFor[topic], locale)} / {topic + 1}–{topics.length}
      </div>
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{topicName(topic, locale)}</h2>
      <p className={`leading-relaxed ${muted}`}>{theory}</p>
      <div>
        <h3 className="mb-2 text-sm font-semibold">{topic === 0
          ? text(`${lang} code snippet`, `Фрагмент кода на ${lang}`, `${lang} тіліндегі код үзіндісі`)
          : text('Worked example · pseudocode', 'Разбор примера · псевдокод', 'Мысал · псевдокод')}</h3>
        <pre className="whitespace-pre-wrap rounded-xl bg-[#070d20] p-4 text-sm text-[#9be9c2]">{topic === 0 ? variableExamples[langs.indexOf(lang)] : example}</pre>
      </div>
      <div className="rounded-xl border border-[#344365] bg-[#151e39] p-4">
        <h3 className="font-bold">{text('Try it yourself', 'Самостоятельное упражнение', 'Өз бетіңізше орындаңыз')}</h3>
        <p className={`mt-1 text-sm ${muted}`}>{exercise}</p>
      </div>
      <div>
        <h3 className="font-bold">{text('Quick check', 'Проверка знаний', 'Білімді тексеру')}</h3>
        <p className="my-2">{question}</p>
        <div className="flex flex-wrap gap-2">{choices.map((choice, i) => <button key={i}
          className={`${btn} ${answer === i ? passed ? 'bg-emerald-900' : 'bg-amber-900' : ''}`}
          aria-pressed={answer === i} disabled={busy} onClick={() => submitAnswer(i)}>{choice}</button>)}</div>
        <p role="status" className="mt-3">{answer === null ? '' : passed
          ? text('Correct. Lesson completed!', 'Верно. Урок пройден!', 'Дұрыс. Сабақ аяқталды!')
          : text('Revisit the example and try again.', 'Неверно. Вернитесь к примеру и попробуйте ещё раз.', 'Қате. Мысалды қарап, қайта көріңіз.')}</p>
      </div>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {completed && <button className={primary} disabled={busy} onClick={next}>
        {topic + 1 < topics.length ? text('Next lesson', 'Следующий урок', 'Келесі сабақ') : text('View results', 'Смотреть результаты', 'Нәтижелерді көру')}
        <ChevronRight size={16}/></button>}
    </article>
  </div>
}
