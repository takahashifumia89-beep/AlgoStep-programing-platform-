import { useState } from 'react'
import { tracks, units } from './course'
import { L, useLocale } from './locale'
import { readLocal, writeLocal } from '../ui'

export default function LanguageQuiz() {
  const { t } = useLocale()
  const [track, setTrack] = useState(1)
  const language = tracks[track]
  return <section className="algo-card algo-stack">
    <h2 className="text-xl font-semibold">{t(L('Тест по языку', 'Language quiz', 'Тіл бойынша тест'))}</h2>
    <label className="grid gap-1">{t(L('Язык теста', 'Quiz language', 'Тест тілі'))}
      <select value={track} onChange={event => setTrack(Number(event.target.value))}>
        {tracks.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}
      </select>
    </label>
    <Quiz key={language.name} track={track}/>
  </section>
}

function Quiz({ track }: { track: number }) {
  const { t } = useLocale()
  const language = tracks[track]
  const key = 'enkodra-language-quiz:' + language.name
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [score, setScore] = useState<number>()
  const [previous, setPrevious] = useState(() => readLocal<number | null>(key, null))
  const expected = [language.name === 'JavaScript' || language.name === 'TypeScript' ? '3' : '3.5', 'Pass', '3', '8', 'CODE']
  const options = [['3', '3.5', '4'], ['Retry', 'Pass', '60'], ['2', '4', '3'], ['8', '4', '16'], ['Code', 'code', 'CODE']]
  return <form className="algo-stack" onSubmit={event => {
    event.preventDefault()
    if (Object.keys(answers).length !== units.length) return
    const result = expected.filter((output, i) => output === answers[i]).length
    setScore(result); setPrevious(result); writeLocal(key, result)
  }}>
    {units.map((unit, index) => <label className="algo-stack rounded-xl border border-line p-3" key={index}>
      <strong>{index + 1}. {t(unit.name)}</strong>
      <span>{t(L('Что выдаст последняя операция вывода при запуске примера?', 'What is the last output when this example runs?', 'Мысалды іске қосқанда соңғы шығыс қандай?'))}</span>
      <pre>{language.code[index]}</pre>
      <select required value={answers[index] ?? ''} onChange={event => {
        setAnswers(values => ({ ...values, [index]: event.target.value })); setScore(undefined)
      }}>
        <option value="" disabled>{t(L('Выбери ответ', 'Choose an answer', 'Жауап таңда'))}</option>
        {options[index].map(option => <option key={option}>{option}</option>)}
      </select>
      {score !== undefined && <span>{t(L('Ожидаемый ответ', 'Expected answer', 'Күтілетін жауап'))}: <strong>{expected[index]}</strong></span>}
    </label>)}
    <div className="algo-row"><button className="algo-primary" disabled={Object.keys(answers).length !== units.length}>{t(L('Проверить тест языка', 'Check language quiz', 'Тіл тестін тексеру'))}</button>
      {previous !== null && <span role="status">{t(L('Последний результат в этом браузере', 'Latest score in this browser', 'Осы браузердегі соңғы нәтиже'))}: {previous}/{units.length}</span>}
    </div>
  </form>
}
