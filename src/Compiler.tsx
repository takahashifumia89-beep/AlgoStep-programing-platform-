import SectionHeading from './SectionHeading'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Code2, Copy, RotateCcw } from 'lucide-react'
import CodeRunner from './CodeRunner'
import { tr } from './contentLocales'
import type { MentorContext } from './mentorContext'
import type { RunnableLanguage } from './runCode'
import { btn, field, muted, panel, readLocal, writeLocal } from './ui'

const Editor = lazy(() => import('./CodeEditor'))
const starter = {
  sql: 'SELECT name, score FROM practice WHERE score >= 80 ORDER BY score DESC;',
  coffeescript: 'numbers = readLine().trim().split(/\\s+/).map(Number)\nconsole.log(numbers[0] + numbers[1])\n',
  typescript: 'const [a, b]: number[] = readLine().trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
  lua: 'local a, b = readLine():match("(%S+)%s+(%S+)")\nprint(tonumber(a) + tonumber(b))\n',
  python: 'a, b = map(int, input().split())\nprint(a + b)\n',
  javascript: 'const [a, b] = readLine().trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
}

export default function Compiler({ locale, dark, onMentor, mentor, mentorOpen }: {
  locale: number; dark: boolean; mentor: ReactNode; mentorOpen: boolean; onMentor: (context: MentorContext) => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [language, setLanguage] = useState<RunnableLanguage>('python')
  const [drafts, setDrafts] = useState(() => readLocal<Partial<Record<RunnableLanguage, string>>>('algostep-compiler', {}))
  const code = typeof drafts[language] === 'string' ? drafts[language] : starter[language]
  const mentorPanel = useRef<HTMLDetailsElement>(null)
  useEffect(() => { if (mentorOpen && mentorPanel.current) mentorPanel.current.open = true }, [mentorOpen])
  const [copyStatus, setCopyStatus] = useState('')
  const file = { python: 'main.py', javascript: 'main.js', typescript: 'main.ts', lua: 'main.lua', sql: 'main.sql', coffeescript: 'main.coffee' }[language]
  const label = text('Code editor', 'Редактор кода', 'Код редакторы')
  const loading = text('Loading editor…', 'Загрузка редактора…', 'Редактор жүктелуде…')

  function save(next: string) {
    const updated = { ...drafts, [language]: next }
    setDrafts(updated)
    writeLocal('algostep-compiler', updated)
  }

  return <main onKeyDownCapture={event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.currentTarget.querySelector('[data-run-code]:not(:disabled)')) {
      event.preventDefault()
      event.currentTarget.querySelector<HTMLButtonElement>('[data-run-code]:not(:disabled)')?.click()
    }
  }} className="min-w-0 space-y-3">
    <SectionHeading kind="compiler" title={text('Compiler', 'Компилятор', 'Компилятор')}/>
    <p className={muted}>{text('Run Python, JavaScript, TypeScript, Lua, SQL or CoffeeScript in your browser. Start with the example or enter your own code and input.', 'Запускай Python, JavaScript, TypeScript, Lua, SQL и CoffeeScript прямо в браузере. Начни с примера или введи свой код и данные.', 'Python, JavaScript, TypeScript, Lua, SQL және CoffeeScript кодын браузерде іске қос. Мысалдан баста немесе өз кодың мен дерегіңді енгіз.')}</p>
    {language === 'typescript' && <p className={muted}>{text('TypeScript syntax is converted to JavaScript. The runner does not perform static type checking.', 'Синтаксис TypeScript преобразуется в JavaScript. Статическая проверка типов здесь не выполняется.', 'TypeScript синтаксисі JavaScript-ке түрленеді. Статикалық тип тексерісі орындалмайды.')}</p>}
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
    <section className={`${panel} min-w-0 overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <span className="flex items-center gap-2 font-mono"><Code2 size={18}/>{file}</span>
        <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => {
          void navigator.clipboard.writeText(code).then(() => setCopyStatus(text('Copied', 'Скопировано', 'Көшірілді')), () => setCopyStatus(text('Copy failed', 'Не удалось скопировать', 'Көшіру сәтсіз')))
        }}><Copy size={15}/>{text('Copy code', 'Копировать код', 'Кодты көшіру')}</button>
        <button className={btn} disabled={code === starter[language]} onClick={() => {
          if (window.confirm(text('Replace this draft with the example?', 'Заменить черновик примером?', 'Нобайды мысалмен ауыстыру керек пе?'))) save(starter[language])
        }}><RotateCcw size={15}/>{text('Reset', 'Сбросить', 'Қалпына келтіру')}</button>
        <select className={field} aria-label={text('Programming language', 'Язык программирования', 'Бағдарламалау тілі')}
          value={language} onChange={event => setLanguage(event.target.value as RunnableLanguage)}>
          <option value="python">Python</option><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option><option value="lua">Lua</option><option value="sql">SQL (SQLite)</option><option value="coffeescript">CoffeeScript</option>
        </select>
        </div>
        {copyStatus && <span role="status">{copyStatus}</span>}
      </div>
      <Suspense fallback={<p className="p-5">{loading}</p>}>
        <Editor key={language} file={`file:///algostep/compiler/${file}`} language={language === 'coffeescript' ? 'coffee' : language} value={code} dark={dark} label={label} loading={loading}
          onChange={save} />
      </Suspense>
      <CodeRunner key={language} language={language} code={code} locale={locale} sample={language === 'sql' ? "CREATE TABLE practice(name TEXT, score INTEGER);\nINSERT INTO practice VALUES ('Ada', 95), ('Grace', 78), ('Lin', 88);" : '3 5'}
        onMentor={result => onMentor({ code: code.slice(0, 4000), failure: `${language}: ${result.status}\n${result.detail ?? ''}\n${result.output}`.slice(0, 800) })}/>
    </section>
    <details ref={mentorPanel} open className={`${panel} p-4`}>
      <summary className="cursor-pointer font-semibold">AI Mentor</summary>
      <div className="mt-4">{mentor}</div>
    </details>
    </div>
  </main>
}
