import { useEffect, useRef, useState } from 'react'
import { CircleCheck, Play, Square } from 'lucide-react'
import type { Case } from './challengeCases'
import { matchesSampleOutput } from './sampleOutput'
import { tr } from './contentLocales'
import { runCode, type RunnableLanguage, type RunResult } from './runCode'
import { btn, field, muted, primary } from './ui'

export default function CodeRunner({ language, code, sample, expected, locale, onMatch, onMentor, checks }: {
  language: RunnableLanguage
  code: string
  sample: string
  expected?: string
  checks?: Case[]
  locale: number
  onMatch?: (output: string) => void
  onMentor?: (result: RunResult & { match?: boolean }) => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [input, setInput] = useState(sample)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult & { match?: boolean }>()
  const [suite, setSuite] = useState<{ passed: number; total: number; failed?: Case & { actual: string } }>()
  const active = useRef<AbortController | null>(null)

  useEffect(() => {
    active.current = null
    setRunning(false)
    setResult(undefined)
    setSuite(undefined)
    return () => active.current?.abort()
  }, [code])
  const stop = () => {
    active.current?.abort()
    active.current = null
    setRunning(false)
  }
  const start = async () => {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setResult(undefined)
    setRunning(true)
    let execution: RunResult
    try {
      execution = await runCode(language, code, input, controller.signal)
    } catch {
      execution = { status: 'unavailable', output: '' }
    }
    if (controller.signal.aborted) return
    active.current = null
    setRunning(false)
    const match = expected !== undefined && execution.status === 'ok' && input.replace(/\r\n?/g, '\n').replace(/\n$/, '') === sample
      ? matchesSampleOutput(execution.output, expected)
      : undefined
    setResult({ ...execution, match })
    if (match) onMatch?.(execution.output)
  }

  async function checkAll() {
    if (!checks || expected === undefined || active.current) return
    const cases = [{ input: sample, expected }, ...checks.filter(item => item.input !== sample)]
    const controller = new AbortController()
    active.current = controller
    setRunning(true)
    setResult(undefined)
    setSuite(undefined)
    let passed = 0
    try {
      for (const item of cases) {
        const execution = await runCode(language, code, item.input, controller.signal)
        if (controller.signal.aborted) return
        if (execution.status !== 'ok' || !matchesSampleOutput(execution.output, item.expected)) {
          setSuite({ passed, total: cases.length, failed: { ...item, actual: (execution.detail || execution.output || execution.status).slice(0, 350) } })
          return
        }
        passed++
      }
      setSuite({ passed, total: cases.length })
      onMatch?.(expected)
    } catch {
      if (!controller.signal.aborted) setResult({ status: 'unavailable', output: '' })
    } finally {
      if (active.current === controller) { active.current = null; setRunning(false) }
    }
  }

  const status = result && {
    ok: result.match === undefined ? text('Finished', 'Выполнено', 'Орындалды') : result.match
      ? text('Matches the sample', 'Совпадает с примером', 'Мысалмен сәйкес')
      : text('Output differs from the sample', 'Вывод отличается от примера', 'Шығыс мысалдан өзгеше'),
    error: text('Code error', 'Ошибка в коде', 'Код қатесі'),
    timeout: text('Time limit exceeded', 'Превышено время выполнения', 'Орындау уақыты асып кетті'),
    limit: text('Output limit exceeded', 'Слишком длинный вывод', 'Шығыс тым ұзын'),
    unavailable: text('Could not start the runner', 'Не удалось запустить среду', 'Ортаны іске қосу мүмкін болмады'),
  }[result.status]

  return <section className="space-y-3 border-y border-line px-4 py-3">
    <label className="block text-sm font-semibold" htmlFor="runner-input">{language === 'sql' ? text('Database setup SQL', 'SQL для подготовки базы', 'Дерекқорды дайындау SQL-і') : text('Program input', 'Входные данные', 'Бағдарлама кірісі')}</label>
    <textarea id="runner-input" className={`${field} block w-full p-2 font-mono`} rows={2} value={input}
      maxLength={4 * 1024 * 1024} onChange={event => { setInput(event.target.value); setResult(undefined) }} disabled={running} />
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" data-run-code className={primary} disabled={running || !code.trim()} onClick={start}>
        <Play size={15} />{running ? text('Running…', 'Выполняется…', 'Орындалуда…') : text('Run', 'Запустить', 'Іске қосу')}
      </button>
      {checks && <button type="button" className={btn} disabled={running || !code.trim()} onClick={checkAll}>
        {text('Check test cases', 'Проверить тесты', 'Тесттерді тексеру')}
      </button>}
      {running && <button type="button" className={btn} onClick={stop}><Square size={15} />{text('Stop', 'Остановить', 'Тоқтату')}</button>}
      <button type="button" className={btn} disabled={running || input === sample} onClick={() => { setInput(sample); setResult(undefined) }}>
        {expected === undefined ? text('Reset input', 'Сбросить ввод', 'Кірісті қалпына келтіру') : text('Use sample input', 'Ввод из примера', 'Мысал кірісін қолдану')}
      </button>
    </div>
    <p className={`text-xs ${muted}`}>{language === 'sql' ? text('SQLite creates a temporary database for each run. Result rows appear below.', 'SQLite создаёт временную базу на каждый запуск. Строки результата появятся ниже.', 'Әр іске қосқанда SQLite уақытша дерекқор жасайды. Нәтиже жолдары төменде шығады.')
      : language === 'javascript' || language === 'typescript' || language === 'coffeescript'
      ? text('Read input with readLine() or stdin. Print with console.log().', 'Ввод через readLine() или stdin. Вывод через console.log().', 'Кіріс үшін readLine() не stdin, шығыс үшін console.log() қолданыңыз.')
      : language === 'lua'
        ? text('Read input with readLine(). Print with print().', 'Ввод через readLine(). Вывод через print().', 'Кіріс үшін readLine(), шығыс үшін print() қолданыңыз.')
        : text('Read input with input(). Print with print().', 'Ввод через input(). Вывод через print().', 'Кіріс үшін input(), шығыс үшін print() қолданыңыз.')}</p>
    {suite && <div role="status" className="space-y-2">
      <p className={suite.failed ? 'text-caution' : 'text-positive'}>{text('Tests passed', 'Пройдено тестов', 'Өткен тесттер')}: {suite.passed}/{suite.total}</p>
      {!suite.failed && <p className="flex items-center gap-2 text-positive"><CircleCheck size={16}/>{text('Solved on the public tests', 'Задача решена на открытых тестах', 'Есеп ашық тесттерде шешілді')}</p>}
      {suite.failed && <>
        <pre className="whitespace-pre-wrap rounded bg-surface p-2">{text('Input', 'Ввод', 'Кіріс')}: {suite.failed.input}{"\n"}{text('Expected', 'Ожидалось', 'Күтілді')}: {suite.failed.expected}{"\n"}{text('Received', 'Получено', 'Алынды')}: {suite.failed.actual}</pre>
        {onMentor && <button className={btn} type="button" onClick={() => onMentor({ status: 'error', output: suite.failed!.actual, detail: `Input: ${suite.failed!.input} / Expected: ${suite.failed!.expected}` })}>
          {text('Ask AI Mentor', 'Спросить AI Mentor', 'AI Mentor-дан сұрау')}
        </button>}
      </>}
    </div>}
    {result && <div className="space-y-2 text-sm" role="status">
      <p className={result.status === 'ok' && result.match !== false ? 'text-positive' : 'text-caution'}>{status}</p>
      {result.output && <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all rounded bg-surface p-2">{result.output}</pre>}
      {onMentor && <button type="button" className={btn} onClick={() => onMentor(result)}>
        {text('Ask AI Mentor', 'Спросить AI Mentor', 'AI Mentor-дан сұрау')}
      </button>}
      {result.detail && <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all">{result.detail}</pre>}
    </div>}
  </section>
}
