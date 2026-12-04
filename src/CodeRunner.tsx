import { useEffect, useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'
import { matchesSampleOutput } from './sampleOutput'
import { tr } from './contentLocales'
import { runCode, type RunnableLanguage, type RunResult } from './runCode'
import { btn, field, muted, primary } from './ui'

export default function CodeRunner({ language, code, sample, expected, locale, onMatch, onMentor }: {
  language: RunnableLanguage
  code: string
  sample: string
  expected?: string
  locale: number
  onMatch?: (output: string) => void
  onMentor?: (result: RunResult & { match?: boolean }) => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [input, setInput] = useState(sample)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult & { match?: boolean }>()
  const active = useRef<AbortController | null>(null)

  useEffect(() => {
    active.current = null
    setRunning(false)
    setResult(undefined)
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
    <label className="block text-sm font-semibold" htmlFor="runner-input">{text('Program input', 'Входные данные', 'Бағдарлама кірісі')}</label>
    <textarea id="runner-input" className={`${field} block w-full p-2 font-mono`} rows={2} value={input}
      maxLength={4 * 1024 * 1024} onChange={event => { setInput(event.target.value); setResult(undefined) }} disabled={running} />
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" data-run-code className={primary} disabled={running || !code.trim()} onClick={start}>
        <Play size={15} />{running ? text('Running…', 'Выполняется…', 'Орындалуда…') : text('Run', 'Запустить', 'Іске қосу')}
      </button>
      {running && <button type="button" className={btn} onClick={stop}><Square size={15} />{text('Stop', 'Остановить', 'Тоқтату')}</button>}
      <button type="button" className={btn} disabled={running || input === sample} onClick={() => { setInput(sample); setResult(undefined) }}>
        {expected === undefined ? text('Reset input', 'Сбросить ввод', 'Кірісті қалпына келтіру') : text('Use sample input', 'Ввод из примера', 'Мысал кірісін қолдану')}
      </button>
    </div>
    <p className={`text-xs ${muted}`}>{language === 'javascript' || language === 'typescript'
      ? text('Read input with readLine() or stdin. Print with console.log().', 'Ввод через readLine() или stdin. Вывод через console.log().', 'Кіріс үшін readLine() не stdin, шығыс үшін console.log() қолданыңыз.')
      : language === 'lua'
        ? text('Read input with readLine(). Print with print().', 'Ввод через readLine(). Вывод через print().', 'Кіріс үшін readLine(), шығыс үшін print() қолданыңыз.')
        : text('Read input with input(). Print with print().', 'Ввод через input(). Вывод через print().', 'Кіріс үшін input(), шығыс үшін print() қолданыңыз.')}</p>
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
