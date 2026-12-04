import { lazy, Suspense, useEffect, useState } from 'react'
import { Code2, LogOut, Moon, Sun } from 'lucide-react'
import AccountForm from './AccountForm'
import { api, apiError, type User } from './accountApi'
import type { MentorContext } from './mentorContext'
import { ProgrammingLocale } from './programming/locale'
import { tr } from './contentLocales'
import Dashboard from './Dashboard'
import Home from './Home'
import { protectedRoutes, pathFor, routeFrom, type Route } from './routes'
import { btn, muted, primary, readLocal, writeLocal } from './ui'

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
  const isPublic = route === 'home' || route === 'compiler' || route === 'programming' || route === 'login' || route === 'register'

  useEffect(() => {
    const update = () => setRoute(currentRoute())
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
    window.scrollTo(0, 0)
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

  return <div className="min-h-screen bg-page text-ink">
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 lg:px-10">
        <button onClick={() => go('home')} className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold">
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-on-accent"><Code2 size={20}/></span>
          <span>Algo<span className="text-accent">Step</span></span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label={text('Interface language', 'Язык интерфейса', 'Интерфейс тілі')} value={locale} onChange={e => setLocale(+e.target.value)} className={`${btn} bg-surface`}>
            <option value={0}>English</option><option value={1}>Русский</option><option value={2}>Қазақша</option>
          </select>
          <button className={btn} aria-current={route === 'programming' ? 'page' : undefined} onClick={() => { if (route !== 'programming') go('programming') }}>
            {text('Learning', 'Обучение', 'Оқу')}
          </button>
          <button className={btn} aria-current={route === 'compiler' ? 'page' : undefined} onClick={() => go('compiler')}>
            {text('Compiler', 'Компилятор', 'Компилятор')}
          </button>
          <button className={btn} aria-current={route === 'mentor' ? 'page' : undefined} onClick={() => go('mentor')}>AI Mentor</button>
          <button className={btn} aria-pressed={theme === 'dark'}
            aria-label={text('Toggle dark theme', 'Переключить тёмную тему', 'Қараңғы тақырыпты ауыстыру')} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}
          </button>
          {user ? <>
            <button className={btn} onClick={() => go('cabinet')}>{text('Results', 'Результаты', 'Нәтижелер')}</button>
            <button className={btn} onClick={logout} disabled={logoutBusy}><LogOut size={16}/> {text('Sign out', 'Выйти', 'Шығу')}</button>
          </> : <>
            <button className={btn} onClick={() => go('login')}>{text('Sign in', 'Войти', 'Кіру')}</button>
            <button className={primary} onClick={() => go('register')}>{text('Register', 'Регистрация', 'Тіркелу')}</button>
          </>}
        </div>
      </div>
    </header>
    {!!sessionError && <p className="mx-auto max-w-7xl px-5 py-3 text-danger" role="alert">{apiError(sessionError, locale)}</p>}
    {route === 'compiler' && <Suspense fallback={<p role="status" className="p-5">{text('Loading…', 'Загрузка…', 'Жүктелуде…')}</p>}>
      <Compiler locale={locale} dark={theme === 'dark'} onMentor={openMentor}/>
    </Suspense>}
    {(route === 'programming' || route === 'cabinet' || route === 'learn' || route === 'quiz' || route === 'problems' || route === 'visual' || route === 'progress') &&
      <ProgrammingLocale.Provider value={locale}>
        <Suspense fallback={<p role="status" className="p-5">{text('Loading…', 'Загрузка…', 'Жүктелуде…')}</p>}>
          <ProgrammingPage key={user?.id ?? 'guest'} userId={user?.id} locale={locale}
            view={route === 'programming' ? undefined : route === 'cabinet' ? 'progress' : route}
            onSection={search => go('programming', search)} onWorkshop={next => go(next)}
            renderWorkshop={view => user
              ? <Dashboard key={user.id} user={user} locale={locale} view={view} go={go} onMentor={openMentor} onLearning={() => go('programming')} dark={theme === 'dark'}/>
              : user === null
                ? <AccountForm key="gate" register={false} locale={locale} onSuccess={signedIn} onSwitch={() => go('register', '?next=' + encodeURIComponent(pathFor(view)))}/>
                : <p role="status">{text('Loading account…', 'Загрузка аккаунта…', 'Тіркелгі жүктелуде…')}</p>}/>
        </Suspense>
      </ProgrammingLocale.Provider>}
    {route === 'home' && <Home locale={locale} signedIn={!!user} onStart={() => go('programming')} onLogin={() => go(user ? 'cabinet' : 'login')}/>}
    {(route === 'register' || route === 'login') && <AccountForm key={route} register={route === 'register'} locale={locale} onSuccess={signedIn} onSwitch={() => go(route === 'register' ? 'login' : 'register', location.search)}/>}
    {route === 'mentor' && (user
      ? <Suspense fallback={<p role="status" className="p-5">{text('Loading…', 'Загрузка…', 'Жүктелуде…')}</p>}>
          <MentorChat locale={locale} context={mentorContext}/>
        </Suspense>
      : user === null ? <AccountForm key="gate" register={false} locale={locale} onSuccess={signedIn} onSwitch={() => go('register', '?next=' + encodeURIComponent(pathFor(route)))}/>
      : <main className="mx-auto max-w-7xl px-5 py-12"><p role="status">{text('Loading your account…', 'Открываем личный кабинет…', 'Жеке кабинет ашылуда…')}</p></main>)}
    <footer className={`mx-auto max-w-7xl border-t border-line px-5 py-5 text-sm lg:px-10 ${muted}`}>
      AlgoStep · {text('Programming and algorithms', 'Программирование и алгоритмы', 'Бағдарламалау және алгоритмдер')}
    </footer>
  </div>
}
