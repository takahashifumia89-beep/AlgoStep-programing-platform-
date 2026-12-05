import SectionHeading from './SectionHeading'
import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { api, apiError, type User } from './accountApi'
import { tr } from './contentLocales'
import { btn, field, muted, panel, primary } from './ui'

export default function AccountForm({ register, locale, onSuccess, onSwitch }: {
  register: boolean
  locale: number
  onSuccess: (user: User) => void
  onSwitch: () => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  const title = register ? text('Create an account', 'Создать аккаунт', 'Тіркелгі жасау') : text('Sign in', 'Войти', 'Кіру')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const password = form.get('password')
    if (register && password !== form.get('confirmation')) {
      setError(text('The passwords do not match.', 'Пароли не совпадают.', 'Құпиясөздер сәйкес емес.'))
      return
    }
    setBusy(true)
    setError('')
    try {
      const { user } = await api<{ user: User }>(register ? 'register' : 'login', { username: form.get('username'), password })
      onSuccess(user)
    } catch (reason) {
      setError(apiError(reason, locale))
    } finally {
      setBusy(false)
    }
  }

  return <main className="mx-auto grid min-h-[70vh] max-w-lg items-center px-5 py-12">
    <section className={`${panel} p-6 sm:p-9`}>
      <SectionHeading kind="account" title={title}/>
      <p className={`mt-3 ${muted}`}>{register
        ? text('Choose a username to save your lessons and results. No email needed.', 'Придумайте логин, чтобы сохранять уроки и результаты. Почта не нужна.', 'Сабақтар мен нәтижелерді сақтау үшін логин таңдаңыз. Электрондық пошта қажет емес.')
        : text('Continue learning and review your results.', 'Продолжайте обучение и смотрите свои результаты.', 'Оқуды жалғастырып, нәтижелеріңізді қараңыз.')}</p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="block space-y-1 text-sm">
          <span>{text('Username', 'Логин', 'Логин')}</span>
          <input name="username" className={`${field} w-full`} autoComplete="username" autoCapitalize="none" spellCheck={false}
            required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]{3,24}" />
          {register && <span className={`block text-xs ${muted}`}>{text('3–24 Latin letters, digits or underscores.', '3–24 латинские буквы, цифры или нижние подчёркивания.', '3–24 латын әрпі, сан немесе астыңғы сызық.')}</span>}
        </label>
        <label className="block space-y-1 text-sm">
          <span>{text('Password', 'Пароль', 'Құпиясөз')}</span>
          <input name="password" type={show ? 'text' : 'password'} className={`${field} w-full`} autoComplete={register ? 'new-password' : 'current-password'}
            required minLength={10} maxLength={128} />
          {register && <span className={`block text-xs ${muted}`}>{text('At least 10 characters.', 'Не менее 10 символов.', 'Кемінде 10 таңба.')}</span>}
        </label>
        {register && <label className="block space-y-1 text-sm">
          <span>{text('Confirm password', 'Повторите пароль', 'Құпиясөзді қайталаңыз')}</span>
          <input name="confirmation" type={show ? 'text' : 'password'} className={`${field} w-full`} autoComplete="new-password" required maxLength={128} />
        </label>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />{text('Show password', 'Показать пароль', 'Құпиясөзді көрсету')}</label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button className={`${primary} w-full`} disabled={busy}>{busy ? text('Please wait…', 'Подождите…', 'Күтіңіз…') : title}<ArrowRight size={16}/></button>
      </form>
      <button type="button" className={`${btn} mt-4 w-full`} onClick={onSwitch} disabled={busy}>{register
        ? text('I already have an account', 'У меня уже есть аккаунт', 'Тіркелгім бар')
        : text('Create an account', 'Создать аккаунт', 'Тіркелгі жасау')}</button>
    </section>
  </main>
}
