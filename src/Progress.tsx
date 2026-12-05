import { Award, BookOpen, Flame, Gauge, Target, Trophy } from 'lucide-react'
import { learnerLevel } from "./level"
import { btn, muted, panel, primary } from './ui'
import { topicName, tr } from './contentLocales'
import type { QuizAttempt } from './accountApi'
import { topics } from './learning'

export const dayKey = (date:Date) => `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`
function hasStreakBadge(days:string[]) {
  const activity=new Set(days)
  return days.some(day=>{
    const [year,month,date]=day.split('-').map(Number)
    return activity.has(dayKey(new Date(year,month-1,date-1))) && activity.has(dayKey(new Date(year,month-1,date-2)))
  })
}
function getStreak(days:string[]) {
  const cursor=new Date()
  if(!days.includes(dayKey(cursor)))cursor.setDate(cursor.getDate()-1)
  let count=0
  while(days.includes(dayKey(cursor))){count++;cursor.setDate(cursor.getDate()-1)}
  return count
}

export default function Progress({completed,checked,days,quizzes,onLearn,onPractice,locale}:{
  completed:string[];checked:number[];days:string[];quizzes:QuizAttempt[];onLearn:()=>void;onPractice:()=>void;locale:number
}) {
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  const { xp, rank } = learnerLevel(completed.length)
  const streak=getStreak(days)
  const badges=[
    [text('First Step','Первый шаг','Алғашқы қадам'),text('Complete a lesson','Пройдите урок','Бір сабақты аяқтаңыз'),completed.length>=1],
    [text('Four Lessons','Четыре урока','Төрт сабақ'),text('Complete four lessons','Пройдите четыре урока','Төрт сабақты аяқтаңыз'),completed.length>=4],
    [text('On a Roll','Три дня подряд','Қатарынан үш күн'),text('Practice three days in a row','Занимайтесь три дня подряд','Қатарынан үш күн оқыңыз'),hasStreakBadge(days)],
  ] as const
  return <div className="space-y-5">
    <p className={muted}>{text('Your results are saved to your account. Each first lesson completion in a language awards 50 XP.','Результаты сохраняются в вашем аккаунте. За первое прохождение урока на выбранном языке начисляется 50 XP.','Нәтижелер тіркелгіңізде сақталады. Таңдалған тілдегі сабақты алғаш аяқтағанда 50 XP беріледі.')}</p>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{([[BookOpen,completed.length,text('Lessons completed','Пройдено уроков','Аяқталған сабақтар')],[Target,checked.length,text('Public samples compared','Сверено открытых примеров','Салыстырылған ашық мысалдар')],[Gauge,xp,text('Experience points','Очки опыта','Тәжірибе ұпайлары')],[Flame,streak,text('Day streak','Дней подряд','Қатарынан күн')]] as const).map(([Icon,n,label])=><div key={label} className={`${panel} p-4`}><Icon size={19} className="mb-3 text-accent"/><p className="text-3xl font-bold">{n}</p><p className={`text-sm ${muted}`}>{label}</p></div>)}</div>
    <div className="grid gap-4 md:grid-cols-2">
      <section className={`${panel} p-5`}><h2 className="flex items-center gap-2 text-xl font-bold"><Trophy size={19} className="text-caution"/> {text(`Level ${rank}`,`Уровень ${rank}`,`${rank}-деңгей`)}</h2><p id="xp-to-level" className={`my-2 text-sm ${muted}`}>{text(`${200-xp%200} XP to level ${rank+1}`,`До уровня ${rank+1}: ${200-xp%200} XP`,`${rank+1}-деңгейге дейін: ${200-xp%200} XP`)}</p><progress className="h-3 w-full accent-accent" value={xp%200} max={200} aria-labelledby="xp-to-level"/>
        <h3 className="mt-5 font-semibold">{text('Milestones','Достижения','Жетістіктер')}</h3><div className="mt-2 space-y-2">{badges.map(([label,detail,earned])=><div className="flex items-center gap-3 rounded-xl bg-raised p-3" key={label}><Award size={20} className={earned?'text-caution':'text-muted-ink'}/><div className="flex-1"><p className="text-sm font-semibold">{label}</p><p className={`text-xs ${muted}`}>{detail}</p></div><span className={`text-xs ${earned?'text-positive':muted}`}>{earned?text('Earned','Получено','Алынды'):text('Locked','Закрыто','Құлыпталған')}</span></div>)}</div>
      </section>
      <section className={`${panel} p-5`}>
        <h2 className="text-xl font-bold">{text('Recent tests','Последние тесты','Соңғы тесттер')}</h2>
        {quizzes.length ? <ol className="mt-4 space-y-2">{quizzes.map(attempt => <li key={attempt.id} className="flex justify-between gap-4 rounded-lg bg-raised p-3 text-sm">
          <time dateTime={attempt.takenAt.replace(' ', 'T') + 'Z'}>{new Date(attempt.takenAt.replace(' ', 'T') + 'Z').toLocaleString(['en','ru','kk'][locale], { dateStyle: 'medium', timeStyle: 'short' })}</time>
          <strong>{attempt.score} / {attempt.total}</strong>
        </li>)}</ol> : <p className={`mt-3 text-sm ${muted}`}>{text('Your test scores will appear here.','После прохождения теста здесь появится балл.','Тесттен өткеннен кейін ұпай осы жерде көрсетіледі.')}</p>}
      </section>
    </div>
    {!!completed.length&&<section className={`${panel} p-5`}><h2 className="mb-3 text-lg font-bold">{text('Recently completed','Недавно пройдено','Жақында аяқталған')}</h2><ul className="space-y-2 text-sm text-muted-ink">{completed.slice(-5).reverse().map(lesson=>{
      const [lang,topic]=lesson.split(':')
      const index=topics.indexOf(topic)
      return <li key={lesson}>✓ {lang} · {index>=0?topicName(index,locale):topic}</li>
    })}</ul></section>}
    <div className="flex flex-wrap gap-2"><button className={primary} onClick={onLearn}>{text('Continue learning','Продолжить обучение','Оқуды жалғастыру')}</button><button className={btn} onClick={onPractice}>{text('Browse challenges','Открыть задачи','Есептерді ашу')}</button></div>
  </div>
}
