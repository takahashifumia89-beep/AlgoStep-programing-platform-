import { useState } from 'react'
import { api, apiError, type QuizResult } from './accountApi'
import { lessonContent, topicName, tr } from './contentLocales'
import { topics } from './learning'
import { btn, muted, panel, primary } from './ui'

export default function CourseQuiz({ locale, onResult }: { locale: number; onResult: () => void }) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [answers, setAnswers] = useState<(number | null)[]>(() => topics.map(() => null))
  const [result, setResult] = useState<QuizResult>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const answered = answers.filter(answer => answer !== null).length

  async function submit() {
    if (busy || result || answered !== topics.length) return
    setBusy(true)
    setError('')
    try {
      setResult(await api<QuizResult>('quiz', { answers }))
      onResult()
    } catch (reason) {
      setError(apiError(reason, locale))
    } finally {
      setBusy(false)
    }
  }

  return <div className="space-y-4">
    <p className={muted}>{text('Choose one answer per topic. After submitting, you can see the score and which topics to review.', 'Выберите один ответ в каждой теме. После проверки вы увидите балл и темы для повторения.', 'Әр тақырыпқа бір жауап таңдаңыз. Тексеруден кейін ұпай мен қайталайтын тақырыптар көрінеді.')}</p>
    {topics.map((topic, i) => {
      const [, , , question, choices] = lessonContent(i, locale)
      return <fieldset key={topic} className={`${panel} p-4`} disabled={busy || !!result}>
        <legend className="px-2 text-sm font-semibold text-blue-200">{i + 1}. {topicName(i, locale)}</legend>
        <p className="mb-3 font-medium">{question}</p>
        <div className="flex flex-wrap gap-2">{choices.map((choice, option) => <label className={`${btn} ${answers[i] === option ? 'bg-[#25365e]' : ''}`} key={option}>
          <input type="radio" name={`question-${i}`} checked={answers[i] === option} onChange={() => setAnswers(current => current.map((value, n) => n === i ? option : value))}/>{choice}
        </label>)}</div>
        {result && <p className={`mt-3 text-sm ${result.correct[i] ? 'text-emerald-300' : 'text-amber-300'}`}>{result.correct[i] ? text('Correct', 'Верно', 'Дұрыс') : text('Review this topic', 'Повторите эту тему', 'Осы тақырыпты қайталаңыз')}</p>}
      </fieldset>
    })}
    <p role="status" className="text-lg font-semibold">{result ? text(`Result: ${result.score}/${result.total}`, `Результат: ${result.score}/${result.total}`, `Нәтиже: ${result.score}/${result.total}`) : text(`Answered: ${answered}/${topics.length}`, `Ответы: ${answered}/${topics.length}`, `Жауап: ${answered}/${topics.length}`)}</p>
    {error && <p role="alert" className="text-rose-300">{error}</p>}
    {result ? <button className={btn} onClick={() => { setResult(undefined); setAnswers(topics.map(() => null)) }}>{text('Try again', 'Пройти снова', 'Қайта тапсыру')}</button>
      : <button className={primary} onClick={submit} disabled={busy || answered !== topics.length}>{text('Submit test', 'Проверить тест', 'Тестті тексеру')}</button>}
  </div>
}
