import { ArrowRight, BookOpen, ChartNoAxesColumn, ClipboardCheck, Code2, Play } from 'lucide-react'
import { tr } from './contentLocales'

import { btn, muted, panel, primary } from './ui'

export default function Home({ locale, signedIn, onStart, onLogin }: {
  locale: number; signedIn: boolean; onStart: () => void; onLogin: () => void
}) {
  const text = (en: string, ru: string, kk: string) => tr(locale, en, ru, kk)
  const sections = [
    [BookOpen, text('Study the basics', 'Разбирайте теорию', 'Теорияны меңгеріңіз'), text('Start with variables and loops, then move on to recursion, sorting, search and graphs.', 'Начните с переменных и циклов, затем переходите к рекурсии, сортировке, поиску и графам.', 'Айнымалылар мен циклдерден бастап, рекурсия, сұрыптау, іздеу және графтарға өтіңіз.')],
    [ClipboardCheck, text('Check your knowledge', 'Проходите тесты', 'Тест тапсырыңыз'), text('Answer a question after each lesson or take the full test to see which topics need another look.', 'Отвечайте на вопрос после каждого урока или пройдите общий тест, чтобы найти темы для повторения.', 'Әр сабақтан кейін сұраққа жауап беріңіз немесе қай тақырыпты қайталау керек екенін жалпы тесттен біліңіз.')],
    [Code2, text('Solve practice problems', 'Решайте задачи', 'Есеп шығарыңыз'), text('Read the problem, write a solution, and run JavaScript against edge cases.', 'Прочитайте условие, напишите решение и запустите JavaScript на граничных случаях.', 'Шартты оқып, шешімді жазыңыз да, JavaScript кодын шекаралық жағдайларда іске қосыңыз.')],
    [ChartNoAxesColumn, text('See your results', 'Смотрите результаты', 'Нәтижені қараңыз'), text('Your account keeps completed lessons, checked samples and recent test scores.', 'В кабинете сохраняются пройденные уроки, сверенные примеры и результаты последних тестов.', 'Кабинетте өткен сабақтар, салыстырылған мысалдар және соңғы тест нәтижелері сақталады.')],
  ] as const
  return <main>
    <section className="enkodra-hero border-b border-line">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-18">
        <div>
          <h1 className="relative max-w-3xl text-[clamp(2.45rem,6vw,5rem)] font-extrabold leading-[1.02] tracking-tight">
            {text('Learn algorithms', 'Изучайте алгоритмы', 'Алгоритмдерді үйреніңіз')}<br/>
            <span className="text-[#c5f681]">{text('by solving problems', 'решая задачи', 'есеп шығару арқылы')}</span>
          </h1>
          <p className={`mt-6 max-w-xl text-lg leading-relaxed text-[#deebdf]`}>{text('A course for beginners who want to understand how code works. Study a short lesson, check yourself, then try the same idea in code.', 'Курс для тех, кто начинает программировать и хочет понимать, как работает код. Разберите короткий урок, проверьте себя и примените идею в задаче.', 'Кодтың қалай жұмыс істейтінін түсінгісі келетін бастаушыларға арналған курс. Қысқа сабақ оқып, біліміңізді тексеріп, идеяны есепте қолданыңыз.')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className={primary} onClick={onStart}>{text('Open the course', 'Открыть курс', 'Курсты ашу')}<ArrowRight size={17}/></button>
            <button className={btn} onClick={onLogin}>{signedIn ? text('Dashboard', 'Кабинет', 'Кабинет') : text('Sign in', 'Войти', 'Кіру')}</button>
          </div>
        </div>
        <div className={`${panel} enkodra-demo overflow-hidden text-ink shadow-sm`}>
          <div className="flex items-center justify-between bg-raised border-b border-line px-5 py-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold"><Code2 size={18} className="text-accent"/> {text('Example problem', 'Пример задачи', 'Есеп мысалы')}</span>
            <span className="font-mono text-xs text-accent">Python</span>
          </div>
          <div className="space-y-4 p-5">
            <h2 className="text-xl font-bold">{text('Sum of two numbers', 'Сумма двух чисел', 'Екі санның қосындысы')}</h2>
            <pre className="overflow-auto rounded-xl bg-surface p-4 text-sm leading-7 text-positive"><code>{'a, b = map(int, input().split())\nprint(a + b)'}</code></pre>
            <div className="grid grid-cols-2 gap-4 font-mono text-sm">
              <p><span className={`block text-xs ${muted}`}>{text('Input', 'Ввод', 'Кіріс')}</span>3 5</p>
              <p><span className={`block text-xs ${muted}`}>{text('Output', 'Вывод', 'Шығыс')}</span><span className="inline-flex items-center gap-2 text-positive"><Play size={12}/> 8</span></p>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section id="course" className="mx-auto max-w-7xl space-y-6 px-5 py-12 lg:px-10">
      <div>
        <h2 className="text-3xl font-bold">{text('What you will do', 'Что вас ждёт на курсе', 'Курста не істейсіз')}</h2>
        <p className={muted}>{text('14 languages and 70 lessons. Start without an account.', '14 языков и 70 уроков. Начни без регистрации.', '14 тіл және 70 сабақ. Тіркеусіз баста.')}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{sections.map(([Icon, heading, description]) => <article className={`${panel} p-5`} key={heading}>
        <Icon className="mb-4 text-accent" size={24}/><h3 className="font-bold">{heading}</h3><p className={`mt-2 text-sm leading-relaxed ${muted}`}>{description}</p>
      </article>)}</div>
    </section>
  </main>
}
