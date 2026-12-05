import { useState } from 'react'
import { tracks, units } from './course'
import { extendedLessons, extensionModules, introductionTitle } from './extendedCourse'
import { L, useLocale } from './locale'
import { readLocal, writeLocal } from '../ui'

const modules = [introductionTitle, ...extensionModules.map(({ title }) => title)]

export default function LanguageQuiz() {
  const { t } = useLocale()
  const [track, setTrack] = useState(1)
  const [module, setModule] = useState(0)
  const language = tracks[track]
  const extended = extendedLessons(language.name)
  const expected = [language.name === 'JavaScript' || language.name === 'TypeScript' ? '3' : '3.5', 'Pass', '3', '8', 'CODE']
  const options = [['3', '3.5', '4'], ['Retry', 'Pass', '60'], ['2', '4', '3'], ['8', '4', '16'], ['Code', 'code', 'CODE']]
  const activeModule = extensionModules[module - 1]
  const questions = !activeModule
    ? units.map((unit, index) => ({ ...unit, code: language.code[index], answer: expected[index], options: options[index] }))
    : extended.slice(activeModule.start, activeModule.end)
  return <section className="algo-card algo-stack">
    <h2 className="text-xl font-semibold">{t(L('Тест по языку', 'Language quiz', 'Тіл бойынша тест'))}</h2>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1">{t(L('Язык теста', 'Quiz language', 'Тест тілі'))}
        <select value={track} onChange={event => { setTrack(Number(event.target.value)); setModule(0) }}>
          {tracks.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1">{t(L('Модуль', 'Module', 'Модуль'))}
        <select value={module} onChange={event => setModule(Number(event.target.value))}>
          {modules.slice(0, extended.length ? modules.length : 1).map((label, i) => <option key={i} value={i}>{t(label)}</option>)}
        </select>
      </label>
    </div>
    <Quiz key={`${language.name}:${module}`} storageKey={`enkodra-language-quiz:${language.name}${module ? ':' + module : ''}`} questions={questions}/>
  </section>
}

type Question = ReturnType<typeof extendedLessons>[number]
function Quiz({ storageKey, questions }: { storageKey: string; questions: Question[] }) {
  const { t } = useLocale()
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [score, setScore] = useState<number>()
  const [previous, setPrevious] = useState(() => readLocal<number | null>(storageKey, null))
  const complete = questions.length > 0 && Object.keys(answers).length === questions.length
  return <form className="algo-stack" onSubmit={event => {
    event.preventDefault()
    if (!complete) return
    const result = questions.filter((question, i) => question.answer === answers[i]).length
    setScore(result)
    setPrevious(result)
    writeLocal(storageKey, result)
  }}>
    {questions.map((question, index) => <div className="algo-stack rounded-xl border border-line p-3" key={index}>
      <strong>{index + 1}. {t(question.name)}</strong>
      <pre>{question.code}</pre>
      <label className="grid gap-1">{t(L('Каким будет последний вывод?', 'What will the last output be?', 'Соңғы нәтиже қандай болады?'))}
        <select required value={answers[index] ?? ''} onChange={event => {
          setAnswers(values => ({ ...values, [index]: event.target.value }))
          setScore(undefined)
        }}>
          <option value="" disabled>{t(L('Выбери ответ', 'Choose an answer', 'Жауап таңда'))}</option>
          {[...question.options].sort().map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
      {score !== undefined && <div className="algo-callout">
        <strong>{answers[index] === question.answer ? t(L('Верно', 'Correct', 'Дұрыс')) : t(L('Правильный ответ', 'Correct answer', 'Дұрыс жауап'))}: {question.answer}</strong>
        <p>{t(question.explanation)}</p>
      </div>}
    </div>)}
    <div className="algo-row"><button className="algo-primary" disabled={!complete}>{t(L('Проверить тест языка', 'Check language quiz', 'Тіл тестін тексеру'))}</button>
      {previous !== null && <span role="status">{t(L('Последний результат в этом браузере', 'Latest score in this browser', 'Осы браузердегі соңғы нәтиже'))}: {previous}/{questions.length}</span>}
    </div>
  </form>
}
