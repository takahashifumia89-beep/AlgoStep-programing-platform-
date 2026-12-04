import { useState, type FormEvent } from 'react'
import { Bot, Send } from 'lucide-react'
import { api, ApiError, apiError } from './accountApi'
import { tr } from './contentLocales'
import type { MentorContext } from './mentorContext'
import { btn, field, muted, panel, primary } from './ui'

const lessons = {
  values: { path: '/programming?unit=0', names: ['Values and types', 'Значения и типы', 'Мәндер мен типтер'] },
  conditions: { path: '/programming?unit=1', names: ['Conditions and boundaries', 'Условия и границы', 'Шарттар мен шекаралар'] },
  collections: { path: '/programming?unit=2', names: ['Collections and counting', 'Коллекции и подсчёт', 'Жинақтар мен санау'] },
  search: { path: '/programming?section=lab', names: ['Search algorithms', 'Алгоритмы поиска', 'Іздеу алгоритмдері'] },
  sorting: { path: '/programming?section=lab&mode=sort', names: ['Sorting algorithms', 'Алгоритмы сортировки', 'Сұрыптау алгоритмдері'] },
} as const
type Topic = keyof typeof lessons
type Message = { role: 'user' | 'assistant'; content: string; topic?: Topic }

export default function MentorChat({ locale, context }: { locale: number; context?: MentorContext }) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const [question, setQuestion] = useState(context ? text('Explain this result and give me a hint.', 'Объясни этот результат и дай подсказку.', 'Осы нәтижені түсіндіріп, кеңес бер.') : '')
  const [code, setCode] = useState(context?.code ?? '')
  const [failure, setFailure] = useState(context?.failure ?? '')
  const [level, setLevel] = useState('beginner')
  const [messages, setMessages] = useState<Message[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = question.trim()
    if (!content || busy) return
    setBusy(true)
    setError('')
    try {
      const { reply, topic } = await api<{ reply: string; topic?: Topic }>('mentor', {
        question: content, code, failure, level, language: ['en', 'ru', 'kk'][locale],
        history: messages.slice(-6).map(message => ({ role: message.role, content: message.content.slice(0, 1200) })),
      })
      setMessages(current => [...current, { role: 'user', content }, { role: 'assistant', content: reply, topic }])
      setQuestion('')
    } catch (reason) {
      setError(reason instanceof ApiError && reason.code === 'mentor_limit'
        ? text('The daily AI limit has been reached. Try again tomorrow.', 'Дневной лимит AI Mentor исчерпан. Попробуй завтра.', 'AI Mentor күндік шегіне жетті. Ертең қайталап көр.')
        : reason instanceof ApiError && reason.code === 'mentor_unavailable'
          ? text('The AI service is temporarily unavailable. Your question is still here.', 'AI Mentor временно недоступен. Твой вопрос остался в поле.', 'AI Mentor уақытша қолжетімсіз. Сұрағың өрісте сақталды.')
          : apiError(reason, locale))
    } finally {
      setBusy(false)
    }
  }

  return <main className="site-shell mx-auto max-w-4xl space-y-5 px-5 py-8">
    <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight"><Bot className="text-accent"/> AI Mentor</h1>
    <p className={muted}>{text('Ask about an error, review a piece of code, or get a hint on an algorithm.', 'Спроси об ошибке, попроси разобрать код или получить подсказку по алгоритму.', 'Қате туралы сұра, кодты талдат немесе алгоритм бойынша кеңес ал.')}</p>
    <div className="space-y-3" role="log" aria-live="polite">
      {messages.map(({ role, content, topic }, index) => <article key={index} className={`${panel} space-y-2 p-4 ${role === 'user' ? 'bg-selected' : ''}`}>
        <h2 className="text-sm font-semibold">{role === 'assistant' ? 'AI Mentor' : text('You', 'Ты', 'Сен')}</h2>
        <p className="whitespace-pre-wrap break-words">{content}</p>
        {topic && Object.hasOwn(lessons, topic) && <a className="font-semibold text-accent underline" href={lessons[topic].path}>{lessons[topic].names[locale]}</a>}
      </article>)}
    </div>
    <form className={`${panel} space-y-4 p-4 sm:p-6`} onSubmit={send}>
      <label className="flex flex-wrap items-center gap-2 text-sm">{text('Experience', 'Уровень', 'Деңгей')}
        <select className={field} value={level} disabled={busy} onChange={event => setLevel(event.target.value)}>
          <option value="beginner">{text('Beginner', 'Не так давно начал', 'Бастапқы')}</option>
          <option value="intermediate">{text('Intermediate', 'Уже решаю задачи', 'Орта')}</option>
          <option value="advanced">{text('Advanced', 'Уверенно программирую', 'Жоғары')}</option>
        </select>
      </label>
      <label className="block space-y-1"><span>{text('Question', 'Вопрос', 'Сұрақ')}</span>
        <textarea className={`${field} w-full py-2`} value={question} disabled={busy} required maxLength={1200} rows={3} onChange={event => setQuestion(event.target.value)}/>
      </label>
      <details open={context ? true : undefined} className="space-y-2">
        <summary className="cursor-pointer font-semibold">{text('Attach code or an error', 'Добавить код или ошибку', 'Код немесе қате қосу')}</summary>
        <label className="block space-y-1"><span>{text('Code', 'Код', 'Код')}</span>
          <textarea className={`${field} w-full py-2 font-mono`} value={code} disabled={busy} spellCheck={false} maxLength={4000} rows={4} onChange={event => setCode(event.target.value)}/>
        </label>
        <label className="block space-y-1"><span>{text('Error or output', 'Ошибка или вывод', 'Қате немесе шығыс')}</span>
          <textarea className={`${field} w-full py-2 font-mono`} value={failure} disabled={busy} maxLength={800} rows={2} onChange={event => setFailure(event.target.value)}/>
        </label>
      </details>
      <p className={`text-xs ${muted}`}>{text('Only the text you send is shared with the AI. Remove passwords, keys and personal details.', 'ИИ получает только текст из формы после отправки. Удали пароли, ключи и личные данные.', 'Жіберілген мәтін ғана AI-ға беріледі. Құпиясөздерді, кілттерді және жеке деректерді өшір.')}</p>
      {error && <p role="alert" className="text-danger">{error}</p>}
      {busy && <p role="status">{text('Preparing a hint…', 'Готовлю подсказку…', 'Кеңес дайындалуда…')}</p>}
      <div className="flex flex-wrap gap-2">
        <button className={primary} disabled={!question.trim() || busy}><Send size={16}/> {text('Send', 'Отправить', 'Жіберу')}</button>
        {messages.length > 0 && <button type="button" className={btn} disabled={busy} onClick={() => { setMessages([]); setQuestion(''); setCode(''); setFailure(''); setError('') }}>{text('New chat', 'Новый чат', 'Жаңа чат')}</button>}
      </div>
    </form>
  </main>
}
