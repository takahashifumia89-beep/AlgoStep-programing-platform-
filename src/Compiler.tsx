import { lazy, Suspense, useState } from 'react'
import { Code2 } from 'lucide-react'
import CodeRunner from './CodeRunner'
import { tr } from './contentLocales'
import type { MentorContext } from './mentorContext'
import type { RunnableLanguage } from './runCode'
import { field, muted, panel, readLocal, writeLocal } from './ui'

const Editor = lazy(() => import('./CodeEditor'))
const starter = {
  python: 'a, b = map(int, input().split())\nprint(a + b)\n',
  javascript: 'const [a, b] = readLine().trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
}

export default function Compiler({ locale, dark, onMentor }: {
  locale: number; dark: boolean; onMentor: (context: MentorContext) => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [language, setLanguage] = useState<RunnableLanguage>('python')
  const [drafts, setDrafts] = useState(() => readLocal<Partial<Record<RunnableLanguage, string>>>('algostep-compiler', {}))
  const code = typeof drafts[language] === 'string' ? drafts[language] : starter[language]
  const file = language === 'python' ? 'main.py' : 'main.js'
  const label = text('Code editor', 'Редактор кода', 'Код редакторы')
  const loading = text('Loading editor…', 'Загрузка редактора…', 'Редактор жүктелуде…')

  return <main className="site-shell mx-auto max-w-6xl space-y-5 px-5 py-8 lg:px-10">
    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{text('Compiler', 'Компилятор', 'Компилятор')}</h1>
    <p className={muted}>{text('Run Python and JavaScript in your browser. Start with the example or enter your own code and input.', 'Запускай Python и JavaScript прямо в браузере. Начни с примера или введи свой код и данные.', 'Python және JavaScript кодын браузерде іске қос. Мысалдан баста немесе өз кодың мен дерегіңді енгіз.')}</p>
    <section className={`${panel} min-w-0 overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <span className="flex items-center gap-2 font-mono"><Code2 size={18}/>{file}</span>
        <select className={field} aria-label={text('Programming language', 'Язык программирования', 'Бағдарламалау тілі')}
          value={language} onChange={event => setLanguage(event.target.value as RunnableLanguage)}>
          <option value="python">Python</option><option value="javascript">JavaScript</option>
        </select>
      </div>
      <Suspense fallback={<p className="p-5">{loading}</p>}>
        <Editor key={language} file={`file:///algostep/compiler/${file}`} language={language} value={code} dark={dark} label={label} loading={loading}
          onChange={next => { const updated = { ...drafts, [language]: next }; setDrafts(updated); writeLocal('algostep-compiler', updated) }} />
      </Suspense>
      <CodeRunner key={language} language={language} code={code} locale={locale} sample="3 5"
        onMentor={result => onMentor({ code: code.slice(0, 4000), failure: `${language}: ${result.status}\n${result.detail ?? ''}\n${result.output}`.slice(0, 800) })}/>
    </section>
  </main>
}
