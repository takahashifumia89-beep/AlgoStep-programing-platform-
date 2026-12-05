import SectionHeading from './SectionHeading'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Code2, LogOut, Moon, Sun } from 'lucide-react'
import AccountForm from './AccountForm'
import { api, apiError, type User } from './accountApi'
import type { MentorContext } from './mentorContext'
import { ProgrammingLocale } from './programming/locale'
import { tr } from './contentLocales'
import Dashboard from './Dashboard'
import GuestChallenges from './GuestChallenges'
import { pageFor, workspaceItems, type WorkspacePage } from './workspaceNavigation'
import Home from './Home'
import { cabinetRoutes, protectedRoutes, pathFor, routeFrom, type Route } from './routes'
import { btn, muted, primary, readLocal, writeLocal } from './ui'

const Profile = lazy(() => import('./Profile'))
const Compiler = lazy(() => import('./Compiler'))
const MentorChat = lazy(() => import('./MentorChat'))
const ProgrammingPage = lazy(() => import('./programming/ProgrammingPage'))
const currentRoute = () => routeFrom(location.pathname, location.hash)

export default function App() {
  const [locale, setLocale] = useState(() => {
    const value = readLocal('algostep-locale', 1)
    return [0, 1, 2].includes(value) ? value : 1
  })
  const [route, setRoute] = useState<Route>(currentRoute)
  const [search, setSearch] = useState(() => location.search)
  const [mentorContext, setMentorContext] = useState<MentorContext>()
  const [user, setUser] = useState<User | null | undefined>()
  const [theme, setTheme] = useState(() => readLocal<string>('algostep-theme', readLocal<string>('algostep-lab-theme', '')) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    writeLocal('algostep-theme', next)
  }
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark') }, [theme])
  const [sessionError, setSessionError] = useState<unknown>()
  const [logoutBusy, setLogoutBusy] = useState(false)
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const workspace = pageFor(route, search)
  const isPublic = route === 'home' || route === 'compiler' || route === 'programming' || route === 'login' || route === 'register'

  useEffect(() => {
    const update = () => { setRoute(currentRoute()); setSearch(location.search) }
    window.addEventListener('popstate', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])
  useEffect(() => {
    let active = true
    api<{ user: User | null }>('session').then(data => {
      if (active) setUser(current => current === undefined ? data.user : current)
    }, reason => {
      if (active) { setSessionError(reason); setUser(current => current === undefined ? null : current) }
    })
    return () => { active = false }
  }, [])
  useEffect(() => {
    document.documentElement.lang = ['en', 'ru', 'kk'][locale]
    writeLocal('algostep-locale', locale)
  }, [locale])

  function go(next: Route, search = '') {
    if (location.pathname !== pathFor(next) || location.search !== search || location.hash)
      history.pushState(null, '', pathFor(next) + search)
    setRoute(next)
    setSearch(search)
    window.scrollTo(0, 0)
  }

  function openPage(page: WorkspacePage) {
    if (page === 'compiler' || page === 'profile') go(page)
    else go('programming', page === 'lessons' ? '' : '?section=' + page)
  }

  function openMentor(context: MentorContext) {
    setMentorContext(context)
    go('mentor')
  }

  async function logout() {
    if (logoutBusy) return
    setSessionError(undefined)
    setLogoutBusy(true)
    try {
      await api('logout', {})
      setUser(null)
      setMentorContext(undefined)
      go('home')
    } catch (reason) {
      setSessionError(reason)
    } finally {
      setLogoutBusy(false)
    }
  }

  function signedIn(account: User) {
    setSessionError(undefined)
    setUser(account)
    const next = new URLSearchParams(location.search).get('next')
    const destination = protectedRoutes.find(item => pathFor(item) === next)
    go(destination ?? (isPublic ? 'cabinet' : route))
  }

  return <div className="enkodra-site min-h-screen bg-page text-ink">
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
        <button onClick={() => go('home')} className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold">
          <span className="grid size-9 place-items-center rounded-2xl bg-accent text-on-accent"><Code2 size={20}/></span>
          <span>En<span className="text-accent">kodra</span></span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label={text('Interface language', 'Язык интерфейса', 'Интерфейс тілі')} value={locale} onChange={e => setLocale(+e.target.value)} className={`${btn} bg-surface`}>
            <option value={0}>English</option><option value={1}>Русский</option><option value={2}>Қазақша</option>
          </select>
          {!workspace && <button className={btn} onClick={() => openPage('lessons')}>
            {text('Learning', 'Обучение', 'Оқу')}
          </button>}
          <button className={btn} aria-pressed={theme === 'dark'}
            aria-label={text('Toggle dark theme', 'Переключить тёмную тему', 'Қараңғы тақырыпты ауыстыру')} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
          </button>
          {user ? <>
            <button className={btn} onClick={logout} disabled={logoutBusy}><LogOut size={16}/> {text('Sign out', 'Выйти', 'Шығу')}</button>
          </> : <>
            <button className={btn} onClick={() => go('login')}>{text('Sign in', 'Войти', 'Кіру')}</button>
            <button className={primary} onClick={() => go('register')}>{text('Register', 'Регистрация', 'Тіркелу')}</button>
          </>}
        </div>
      </div>
    </header>
    {!!sessionError && <p className="mx-auto max-w-7xl px-5 py-3 text-danger" role="alert">{apiError(sessionError, locale)}</p>}
    {workspace && <div className="work-layout site-shell mx-auto max-w-7xl px-3 py-3 sm:px-5 sm:py-4">
      <nav className="work-rail" aria-label={text('Workspace sections', 'Разделы Enkodra', 'Enkodra бөлімдері')}>
        {workspaceItems.map(([id, Icon, label]) => <button className={btn} key={id}
          aria-current={workspace === id ? 'page' : undefined} onClick={() => openPage(id)}>
          <span className="enkodra-rail-icon" aria-hidden="true"><Icon size={16}/></span>{label[locale]}
        </button>)}
      </nav>
      <div className="min-w-0">
        <Suspense fallback={<p role="status" className="p-5">{text('Loading…', 'Загрузка…', 'Жүктелуде…')}</p>}>
          {workspace === 'profile'
            ? user ? <Profile key={user.id} user={user} locale={locale} onResults={() => openPage('skills')}/>
              : user === null ? <AccountForm register={false} locale={locale} onSuccess={signedIn} onSwitch={() => go('register', '?next=%2Fprofile')}/>
              : <p role="status">{text('Loading account…', 'Загрузка аккаунта…', 'Тіркелгі жүктелуде…')}</p>
            : workspace === 'compiler'
            ? <Compiler locale={locale} dark={theme === 'dark'} onMentor={openMentor} mentorOpen={route === 'mentor'}
                mentor={user ? <MentorChat key={mentorContext?.code ?? 'chat'} locale={locale} context={mentorContext}/>
                  : <section className="space-y-3">
                      <SectionHeading kind="mentor" title="AI Mentor" level={2}/>
                      <p className={muted}>{text('Sign in to analyze code with AI.', 'Войди, чтобы разобрать код вместе с ИИ.', 'Кодты AI арқылы талдау үшін кір.')}</p>
                      <button className={primary} onClick={() => go('login', '?next=%2Fmentor')}>{text('Sign in', 'Войти', 'Кіру')}</button>
                    </section>}/>
            : <ProgrammingLocale.Provider value={locale}>
                <ProgrammingPage key={user?.id ?? 'guest'} userId={user?.id} locale={locale} page={workspace}
                  view={cabinetRoutes.find(item => item === route)}
                  onSection={openPage}
                  renderWorkshop={view => user
                    ? <Dashboard key={user.id} user={user} locale={locale} view={view} go={go} onMentor={openMentor} onLearning={() => openPage('lessons')} dark={theme === 'dark'}/>
                    : view === 'problems'
                      ? <GuestChallenges dark={theme === 'dark'} locale={locale} onMentor={openMentor} onLogin={() => go('login', '?next=%2Fcabinet%2Fproblems')}/>
                      : <div className="rounded-xl border border-line bg-surface p-4">
                          <p className={muted}>{text('Sign in to access this activity and save your results.', 'Войди, чтобы открыть этот материал и сохранять результаты.', 'Материалды ашып, нәтижені сақтау үшін кір.')}</p>
                          <button className={`${btn} mt-3`} onClick={() => go('login', '?next=' + encodeURIComponent(pathFor(view)))}>{text('Sign in', 'Войти', 'Кіру')}</button>
                        </div>}/>
              </ProgrammingLocale.Provider>}
        </Suspense>
      </div>
    </div>}
    {route === 'home' && <Home locale={locale} signedIn={!!user} onSection={openPage} onStart={() => go('programming')} onLogin={() => go(user ? 'cabinet' : 'login')}/>}
    {(route === 'register' || route === 'login') && <AccountForm key={route} register={route === 'register'} locale={locale} onSuccess={signedIn} onSwitch={() => go(route === 'register' ? 'login' : 'register', location.search)}/>}
    <footer className={`mx-auto max-w-7xl border-t border-line px-3 py-3 text-sm sm:px-5 ${muted}`}>
      Enkodra · {text('Programming and algorithms', 'Программирование и алгоритмы', 'Бағдарламалау және алгоритмдер')}
    </footer>
  </div>
}
