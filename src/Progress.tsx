import { Award, BookOpen, Flame, Gauge, Medal, Target, Trophy } from 'lucide-react'
import { btn, muted, panel, primary } from './ui'
import { topicName, tr } from './contentLocales'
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

export default function Progress({completed,checked,days,onLearn,onPractice,locale}:{
  completed:string[];checked:number[];days:string[];onLearn:()=>void;onPractice:()=>void;locale:number
}) {
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  const xp=completed.length*50
  const rank=Math.floor(xp/200)+1
  const streak=getStreak(days)
  const badges=[
    [text('First Step','Первый шаг','Алғашқы қадам'),text('Complete a lesson','Пройдите урок','Бір сабақты аяқтаңыз'),completed.length>=1],
    [text('Four Lessons','Четыре урока','Төрт сабақ'),text('Complete four lessons','Пройдите четыре урока','Төрт сабақты аяқтаңыз'),completed.length>=4],
    [text('On a Roll','Три дня подряд','Қатарынан үш күн'),text('Practice three days in a row','Занимайтесь три дня подряд','Қатарынан үш күн оқыңыз'),hasStreakBadge(days)],
  ] as const
  const scores=[{name:text('You','Вы','Сіз'),xp,isUser:true},{name:'Ada',xp:320},{name:'Grace',xp:180},{name:'Linus',xp:80}].sort((a,b)=>b.xp-a.xp)
  return <div className="space-y-5">
    <p className={muted}>{text('Guest progress stays in this browser. Earn 50 XP for each lesson completed for the first time in a track. Comparing public samples does not award XP.','Гостевой прогресс хранится в этом браузере. За первое прохождение урока в выбранном направлении начисляется 50 XP. Сверка открытых примеров не даёт XP.','Қонақ прогресі осы браузерде сақталады. Бағыттағы әр сабақты алғаш аяқтағанда 50 XP беріледі. Ашық мысалдарды салыстыру XP бермейді.')}</p>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{([[BookOpen,completed.length,text('Lessons completed','Пройдено уроков','Аяқталған сабақтар')],[Target,checked.length,text('Public samples compared','Сверено открытых примеров','Салыстырылған ашық мысалдар')],[Gauge,xp,text('Experience points','Очки опыта','Тәжірибе ұпайлары')],[Flame,streak,text('Day streak','Дней подряд','Қатарынан күн')]] as const).map(([Icon,n,label])=><div key={label} className={`${panel} p-4`}><Icon size={19} className="mb-3 text-blue-300"/><p className="text-3xl font-bold">{n}</p><p className={`text-sm ${muted}`}>{label}</p></div>)}</div>
    <div className="grid gap-4 md:grid-cols-2">
      <section className={`${panel} p-5`}><h2 className="flex items-center gap-2 text-xl font-bold"><Trophy size={19} className="text-amber-300"/> {text(`Level ${rank}`,`Уровень ${rank}`,`${rank}-деңгей`)}</h2><p id="xp-to-level" className={`my-2 text-sm ${muted}`}>{text(`${200-xp%200} XP to level ${rank+1}`,`До уровня ${rank+1}: ${200-xp%200} XP`,`${rank+1}-деңгейге дейін: ${200-xp%200} XP`)}</p><progress className="h-3 w-full accent-blue-500" value={xp%200} max={200} aria-labelledby="xp-to-level"/>
        <h3 className="mt-5 font-semibold">{text('Milestones','Достижения','Жетістіктер')}</h3><div className="mt-2 space-y-2">{badges.map(([label,detail,earned])=><div className="flex items-center gap-3 rounded-xl bg-[#19233e] p-3" key={label}><Award size={20} className={earned?'text-amber-300':'text-slate-400'}/><div className="flex-1"><p className="text-sm font-semibold">{label}</p><p className={`text-xs ${muted}`}>{detail}</p></div><span className={`text-xs ${earned?'text-emerald-300':muted}`}>{earned?text('Earned','Получено','Алынды'):text('Locked','Закрыто','Құлыпталған')}</span></div>)}</div>
      </section>
      <section className={`${panel} p-5`}><h2 className="flex items-center gap-2 text-xl font-bold"><Medal size={19} className="text-violet-300"/> {text('Demo leaderboard','Демо-рейтинг','Демо-рейтинг')}</h2><p className={`my-2 text-sm ${muted}`}>{text('Your local score alongside three example profiles. Not a live ranking.','Ваши локальные очки рядом с тремя вымышленными профилями. Это не общий рейтинг.','Жергілікті ұпайыңыз үш үлгі профильмен салыстырылған. Бұл ортақ рейтинг емес.')}</p>
        <ol className="mt-4 space-y-2">{scores.map(({name,xp,isUser},i)=><li key={name} className={`flex items-center gap-3 rounded-xl p-3 text-sm ${isUser?'bg-[#25365e]':'bg-[#19233e]'}`}><span className="w-5 font-mono text-blue-200">{i+1}</span><span className="flex-1 font-semibold">{name}</span><span>{xp} XP</span></li>)}</ol>
      </section>
    </div>
    {!!completed.length&&<section className={`${panel} p-5`}><h2 className="mb-3 text-lg font-bold">{text('Recently completed','Недавно пройдено','Жақында аяқталған')}</h2><ul className="space-y-2 text-sm text-slate-300">{completed.slice(-5).reverse().map(lesson=>{
      const [lang,topic]=lesson.split(':')
      const index=topics.indexOf(topic)
      return <li key={lesson}>✓ {lang} · {index>=0?topicName(index,locale):topic}</li>
    })}</ul></section>}
    <div className="flex flex-wrap gap-2"><button className={primary} onClick={onLearn}>{text('Continue learning','Продолжить обучение','Оқуды жалғастыру')}</button><button className={btn} onClick={onPractice}>{text('Browse challenges','Открыть задачи','Есептерді ашу')}</button></div>
  </div>
}
