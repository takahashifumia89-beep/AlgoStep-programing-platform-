import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, ChartNoAxesColumn, ClipboardCheck, Code2, Network } from 'lucide-react'
import { api, apiError, type Results, type User } from './accountApi'
import { challenges } from './challenges'
import { tr } from './contentLocales'
import CourseQuiz from './CourseQuiz'
import Lessons from './Lessons'
import Progress from './Progress'
import type { CabinetRoute } from './routes'
import { btn, langs, muted, panel, primary, readLocal, writeLocal } from './ui'
import Visualizer from './Visualizer'
import Workspace from './Workspace'

export default function Dashboard({ locale, user, view, go, dark }: {
  locale: number; user: User; view: CabinetRoute; go: (route: CabinetRoute) => void; dark: boolean
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const key = `algostep:${user.id}:`
  const [lang, setLang] = useState(() => {
    const value = readLocal(key + 'language', 'Python')
    return langs.includes(value) ? value : 'Python'
  })
  const [problem, setProblem] = useState(() => {
    const value = readLocal(key + 'problem', 0)
    return Number.isInteger(value) && value >= 0 && value < challenges.length ? value : 0
  })
  const [results, setResults] = useState<Results>()
  const [loadError, setLoadError] = useState<unknown>()
  const [saveError, setSaveError] = useState<unknown>()
  const [revision, setRevision] = useState(0)
  const refresh = () => setRevision(value => value + 1)
  useEffect(() => {
    let active = true
    api<Results>('progress?offset=' + -new Date().getTimezoneOffset()).then(data => {
      if (active) { setResults(data); setLoadError(undefined) }
    }, reason => { if (active) setLoadError(reason) })
    return () => { active = false }
  }, [revision])
  const changeLanguage = (value: string) => { setLang(value); writeLocal(key + 'language', value) }
  const selectProblem = (value: number) => { setProblem(value); writeLocal(key + 'problem', value) }
  const completeLesson = (lesson: string) => {
    setResults(current => current && !current.completed.includes(lesson) ? { ...current, completed: [...current.completed, lesson] } : current)
    refresh()
  }
  async function checkSample(problem: number, output: string) {
    setSaveError(undefined)
    try {
      const { correct } = await api<{ correct: boolean }>('sample', { problem, output: output.trim() })
      if (correct) {
        setResults(current => current && !current.checked.includes(problem) ? { ...current, checked: [...current.checked, problem] } : current)
        refresh()
      }
    } catch (reason) {
      setSaveError(reason)
    }
  }

  const pages = [
    ['learn', BookOpen, text('Lessons', 'Уроки', 'Сабақтар'), text('Theory, examples and practice by topic.', 'Теория, примеры и упражнения по темам.', 'Тақырып бойынша теория, мысалдар мен жаттығулар.')],
    ['quiz', ClipboardCheck, text('Tests', 'Тесты', 'Тесттер'), text('Take a test across all ten topics.', 'Пройдите общий тест по десяти темам.', 'Он тақырып бойынша жалпы тест тапсырыңыз.')],
    ['problems', Code2, text('Problems', 'Задачи', 'Есептер'), text('Write code and check the sample output.', 'Пишите код и сверяйте вывод примеров.', 'Код жазып, мысал нәтижесін салыстырыңыз.')],
    ['visual', Network, text('Visualizer', 'Визуализатор', 'Визуализатор'), text('Step through sorting, search and graphs.', 'Разбирайте сортировку, поиск и графы по шагам.', 'Сұрыптау, іздеу және графтарды қадамдап көріңіз.')],
    ['progress', ChartNoAxesColumn, text('Results', 'Результаты', 'Нәтижелер'), text('Review your completed work and test scores.', 'Посмотрите пройденные уроки и баллы тестов.', 'Өткен сабақтар мен тест ұпайларын қараңыз.')],
  ] as const

  return <main className="work-layout site-shell mx-auto max-w-7xl px-5 py-8 lg:px-10">
    <nav aria-label={text('Dashboard sections', 'Разделы кабинета', 'Кабинет бөлімдері')} className="work-rail">
      <button className={`${btn} ${view === 'cabinet' ? 'bg-selected' : ''}`} aria-current={view === 'cabinet' ? 'page' : undefined} onClick={() => go('cabinet')}>{text('Overview', 'Обзор', 'Шолу')}</button>
      {pages.map(([id, Icon, label]) => <button className={`${btn} ${view === id ? 'bg-selected' : ''}`} key={id} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}><Icon size={16}/>{label}</button>)}
    </nav>
    <div className="min-w-0 space-y-6">
    <h1 className="text-3xl font-extrabold sm:text-4xl">{view === 'cabinet' ? text(`Welcome, ${user.username}`, `Привет, ${user.username}`, `Сәлем, ${user.username}`) : pages.find(page => page[0] === view)?.[2]}</h1>
    {!!loadError && <p role="alert" className="flex flex-wrap items-center gap-3 text-danger">{apiError(loadError, locale)} <button className={btn} onClick={refresh}>{text('Retry', 'Повторить', 'Қайталау')}</button></p>}
    {view === 'cabinet' && <>
      <p className={muted}>{text('The dashboard saves progress for the algorithm workshop. The seven-language course is in Course.', 'В кабинете сохраняются результаты практикума по алгоритмам. Уроки по семи языкам находятся в разделе «Курс».', 'Кабинетте алгоритмдер тәжірибесінің нәтижесі сақталады. Жеті тіл бойынша сабақтар «Курс» бөлімінде.')}</p>
      <div className={`${panel} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div><h2 className="text-lg font-semibold">{text('Your learning', 'Ваше обучение', 'Сіздің оқуыңыз')}</h2>
        <p className={`mt-1 ${muted}`}>{results ? text(`Lessons completed: ${results.completed.length} · Samples checked: ${results.checked.length}`, `Пройдено уроков: ${results.completed.length} · Сверено примеров: ${results.checked.length}`, `Өткен сабақтар: ${results.completed.length} · Салыстырылған мысалдар: ${results.checked.length}`) : text('Results load from your account.', 'Результаты загружаются из аккаунта.', 'Нәтижелер тіркелгіден жүктеледі.')}</p></div>
        <button className={primary} onClick={() => go('learn')}>{text('Open lessons', 'Открыть уроки', 'Сабақтарды ашу')}<ArrowRight size={16}/></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{pages.map(([id, Icon, label, description]) => <button className={`${panel} space-y-2 p-5 text-left hover:border-accent`} key={id} onClick={() => go(id)}>
        <Icon size={22} className="text-accent"/><span className="block text-lg font-bold">{label}</span><span className={`block text-sm ${muted}`}>{description}</span>
      </button>)}</div>
    </>}
    {view === 'learn' && <Lessons locale={locale} lang={lang} onLanguage={changeLanguage} done={results?.completed ?? []} onComplete={completeLesson} onResults={() => go('progress')} storageKey={key + 'topic'}/>}
    {view === 'quiz' && <CourseQuiz locale={locale} onResult={refresh}/>}
    {view === 'problems' && <>
      {!!saveError && <p className="text-danger" role="alert">{apiError(saveError, locale)}</p>}
      <Workspace dark={dark} current={problem} onSelect={selectProblem} lang={lang} onLanguage={changeLanguage} checked={results?.checked ?? []} onCheck={checkSample} locale={locale} draftKey={key + 'drafts'}/>
    </>}
    {view === 'visual' && <Visualizer locale={locale}/>}
    {view === 'progress' && (results
      ? <Progress {...results} locale={locale} onLearn={() => go('learn')} onPractice={() => go('problems')}/>
      : !loadError && <p role="status" className={muted}>{text('Loading results…', 'Загрузка результатов…', 'Нәтижелер жүктелуде…')}</p>)}
    </div>
  </main>
}
