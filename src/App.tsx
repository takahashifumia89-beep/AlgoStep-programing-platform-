import { useEffect, useState } from 'react'
import { BookOpen, ChevronRight, Code2, GraduationCap, UserRound } from 'lucide-react'
import { challenges } from './challenges'
import { levels, levelFor, topics, variableExamples } from './learning'
import { lessonContent, levelName, problemContent, topicName, tr } from './contentLocales'
import Progress, { dayKey } from './Progress'
import Visualizer from './Visualizer'
import Workspace from './Workspace'
import { btn, field, langs, muted, panel, primary, readLocal, writeLocal } from './ui'

const marks = ['Py','C','C++','♨','JS','C#','php','Go','Rs','Kt','Swift','Rb']
const colors = ['#70b9ff','#a2b6ff','#93aaff','#ffad87','#ffe078','#ce9fff','#a9a9ff','#69e3fa','#ffac88','#ce9cff','#ff9b7d','#ff8f9e']
const copy = [
['Learn','Problems','Visualizer','Progress','Start Learning','Explore Problems','Choose your language','Pick a language to start your learning path.','One Platform.','All Programming Languages.','Go from your first line of code to solving real algorithm challenges. Learn, practice, and build confidence one step at a time.','Popular learning paths','Featured problems'],
['Обучение','Задачи','Визуализатор','Прогресс','Начать обучение','Смотреть задачи','Выберите язык','Выберите язык, чтобы начать обучение.','Одна платформа.','Все языки программирования.','От первой строки кода до решения алгоритмических задач. Учитесь и практикуйтесь шаг за шагом.','Популярные курсы','Избранные задачи'],
['Оқу','Есептер','Визуализатор','Прогресс','Оқуды бастау','Есептерді қарау','Тілді таңдаңыз','Оқуды бастау үшін тіл таңдаңыз.','Бір платформа.','Барлық бағдарламалау тілдері.','Алғашқы код жолынан алгоритмдік есептерге дейін. Қадам сайын үйреніп, тәжірибе жинаңыз.','Танымал курстар','Таңдаулы есептер']]
const nav=['learn','problems','visual','progress']
const getView=()=>nav.includes(location.hash.slice(1))?location.hash.slice(1):'home'
const validIndex=(value:number,length:number)=>Number.isInteger(value)&&value>=0&&value<length?value:0

function CodeArt({locale}:{locale:number}) {
  const greeting=tr(locale,'Hello, world!','Привет, мир!','Сәлем, әлем!')
  return <div aria-hidden="true" className="relative mx-auto w-full max-w-[455px] py-9">
    <div className="absolute inset-0 rounded-full bg-[#5848ed]/25 blur-[75px]" />
    <svg viewBox="0 0 460 320" className="absolute inset-0 h-full w-full text-[#6374ff]/40" fill="none"><path d="M5 75h70l32-32h244l28 29h75M0 256h65l45 48h234l41-44h70M30 35v240m400-240v240" stroke="currentColor" strokeDasharray="4 6"/><circle cx="30" cy="75" r="5" fill="#54baff"/><circle cx="430" cy="260" r="5" fill="#a684ff"/></svg>
    <div className={`${panel} relative overflow-hidden shadow-2xl shadow-indigo-950/70`}>
      <div className="flex items-center justify-between border-b border-[#26304d] bg-[#171e36] px-5 py-3.5 text-sm text-[#b5c2dc]"><span className="flex gap-2">{['#fb7185','#fbbf24','#4ade80'].map(c=><i key={c} className="size-2.5 rounded-full" style={{background:c}}/>)}</span><span className="font-mono">hello_world.py</span><span>⌘</span></div>
      <div className="space-y-2 p-5 font-mono text-sm sm:text-base">
        <div className="text-[#a0b0d1]">1&nbsp; # {tr(locale,'Your journey starts here','Начните с первой строки','Алғашқы жолдан бастаңыз')}</div>
        <div>2&nbsp; <span className="text-[#c6a0ff]">def</span> <span className="text-[#76dfff]">hello</span>():</div>
        <div>3&nbsp; &nbsp; <span className="text-[#82b8ff]">print</span>(<span className="text-[#95e8b7]">"{greeting}"</span>)</div>
        <div>4</div><div>5&nbsp; <span className="text-[#76dfff]">hello</span>()</div>
      </div>
      <div className="border-t border-[#26304d] px-5 py-3 font-mono text-sm text-[#95e8b7]">› {greeting} <span className="float-right">✓</span></div>
    </div>
  </div>
}
export default function App() {
  const [locale, setLocale] = useState(()=>validIndex(readLocal('algostep-locale',0),3))
  const [view, setView] = useState(getView)
  const [lang, setLang] = useState(()=>langs[validIndex(langs.indexOf(readLocal('algostep-language','Python')),langs.length)])
  const [topic,setTopic]=useState(()=>validIndex(readLocal('algostep-topic',0),topics.length))
  const [answer,setAnswer]=useState<number|null>(null)
  const [problem,setProblem]=useState(()=>validIndex(readLocal('algostep-problem',0),challenges.length))
  const [done,setDone]=useState(()=>readLocal<string[]>('algostep-progress',[]))
  const [checked,setChecked]=useState(()=>readLocal<number[]>('algostep-samples',[]))
  const [days,setDays]=useState(()=>readLocal<string[]>('algostep-activity',[]))
  const t=copy[locale], text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  useEffect(()=>{
    const sync=()=>{setView(getView());window.scrollTo(0,0)}
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[])
  useEffect(()=>{
    document.documentElement.lang=['en','ru','kk'][locale]
    writeLocal('algostep-locale',locale)
  },[locale])
  const go=(v:string)=>{
    if(getView()!==v) location.hash=v==='home'?'':v
    setView(v)
    window.scrollTo(0,0)
  }
  const changeLanguage=(l:string)=>{setLang(l);setAnswer(null);writeLocal('algostep-language',l)}
  const learn=(l:string)=>{if(l!==lang)changeLanguage(l);go('learn')}
  const selectTopic=(i:number)=>{setTopic(i);setAnswer(null);writeLocal('algostep-topic',i)}
  const selectProblem=(i:number)=>{setProblem(i);writeLocal('algostep-problem',i)}
  const recordActivity=()=>{
    const today=dayKey(new Date())
    if(!days.includes(today)){const next=[...days,today];setDays(next);writeLocal('algostep-activity',next)}
  }
  const mark=(key:string)=>{recordActivity();if(done.includes(key))return;const next=[...done,key];setDone(next);writeLocal('algostep-progress',next)}
  const check=(id:number)=>{if(checked.includes(id))return;const next=[...checked,id];setChecked(next);writeLocal('algostep-samples',next)}
  const [theory,example,exercise,question,choices,correct]=lessonContent(topic,locale)
  const title=(s:string)=><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{s}</h2>
  return <div className="min-h-screen bg-[#050816] text-[#f4f7ff]">
    <header className="border-b border-[#202842] bg-[#090e20]"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 px-5 py-3 lg:px-10">
      <button onClick={()=>go('home')} className="flex min-h-11 items-center gap-2.5 text-xl font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-[#2865da]"><Code2 size={20}/></span> Algo<span className="-ml-2 text-[#80b3ff]">Step</span></button>
      <nav className="order-last flex w-full flex-wrap gap-x-5 text-sm font-medium text-[#bdc9e1] md:order-none md:w-auto">{nav.map((v,i)=><button key={v} onClick={()=>go(v)} aria-current={view===v?'page':undefined} className={`min-h-11 hover:text-white ${view===v?'text-[#8cbcff]':''}`}>{t[i]}</button>)}</nav>
      <div className="flex gap-2"><select aria-label={text('Interface language','Язык интерфейса','Интерфейс тілі')} value={locale} onChange={e=>setLocale(+e.target.value)} className={`${btn} bg-[#10162a]`}><option value={0}>English</option><option value={1}>Русский</option><option value={2}>Қазақша</option></select>
        <details className="relative z-10"><summary className={`${btn} cursor-pointer list-none`}><UserRound size={16}/> {['Guest','Гость','Қонақ'][locale]}</summary><p className={`${panel} absolute right-0 top-full mt-2 w-60 p-4 text-sm shadow-xl`}>{['You’re in guest mode. Sign-in and shared progress are not connected.','Гостевой режим. Вход и синхронизация не подключены.','Қонақ режимі. Кіру және синхрондау қосылмаған.'][locale]}</p></details>
      </div>
    </div></header>
    {view==='home' ? <>
      <section className="border-b border-[#202842] bg-[radial-gradient(ellipse_at_80%_30%,#1d1b58,transparent_58%),linear-gradient(120deg,#090e23,#080b1d)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 md:grid-cols-[1.2fr_1fr] lg:px-10 lg:py-20">
          <div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#354485] bg-[#181f43] px-3 py-1.5 text-xs font-bold tracking-widest text-[#b2c8ff]"><span className="size-2 rounded-full bg-[#67baff]"/> {text('IT FEST EDITION','ВЕРСИЯ ДЛЯ IT FEST','IT FEST НҰСҚАСЫ')}</div>
          <h1 className="text-[clamp(2.6rem,5vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-0.055em]">{t[8]}<br/><span className="bg-gradient-to-r from-[#79b5ff] via-[#9c9bff] to-[#c49cff] bg-clip-text text-transparent">{t[9]}</span></h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#bdc9e1]">{t[10]}</p>
          <div className="mt-7 flex flex-wrap gap-3"><button className={primary} onClick={()=>learn(lang)}>{t[4]} &nbsp; →</button><button className={btn} onClick={()=>go('problems')}>{t[5]}</button></div></div>
          <CodeArt locale={locale}/>
        </div>
      </section>
      <main className="mx-auto max-w-7xl space-y-10 px-5 py-9 lg:px-10">
        <section className={`${panel} grid grid-cols-3 divide-x divide-[#293350] py-4 text-center`}>{[['12',['Languages','Языков','Тіл'][locale]],['22',['Challenges','Задачи','Есеп'][locale]],['4',['Learning levels','Уровня','Деңгей'][locale]]].map(([n,label])=><div key={label}><strong className="text-2xl text-[#a1bdff]">{n}</strong><div className="text-sm text-[#bdc9e1]">{label}</div></div>)}</section>
        <section><div className="mb-2 font-mono text-sm text-[#8cbcff]">01 / {text('TRACKS','НАПРАВЛЕНИЯ','БАҒЫТТАР')}</div>{title(t[6])}<p className="mt-2 text-[#bdc9e1]">{t[7]}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{langs.map((l,i)=><button key={l} className={`${panel} flex items-center gap-3 px-3 py-4 text-left hover:border-[#7299ff] hover:bg-[#171f3b]`} onClick={()=>learn(l)}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#222b49] font-mono text-sm font-bold" style={{color:colors[i]}}>{marks[i]}</span><span className="break-all text-sm font-bold">{l}</span></button>)}</div></section>
        {[t[11],t[12]].map((heading,i)=><section key={i}>{title(heading)}<div className="mt-4 grid gap-3 sm:grid-cols-3">{(i?challenges.slice(0,3).map(c=>problemContent(c.id,locale).title):['Python','JavaScript','C++']).map((item,k)=><button key={k} className={`${panel} flex items-center gap-3 p-5 text-left hover:border-[#7299ff]`} onClick={()=>{if(i){selectProblem(k);go('problems')}else learn(item)}}>{i?<Code2 size={18} className="shrink-0 text-cyan-300"/>:<GraduationCap size={18} className="shrink-0 text-violet-300"/>}<span className="flex-1">{item}</span><ChevronRight size={16} className="shrink-0 text-[#8cbcff]"/></button>)}</div></section>)}
      </main>
    </>:<main className="mx-auto max-w-7xl px-5 py-10 lg:px-10">
      <h1 className="mb-6 text-4xl font-extrabold">{t[nav.indexOf(view)]}</h1>
      {view==='learn' && <div className="grid items-start gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className={`${panel} p-4`}><select aria-label={text('Programming language','Язык программирования','Бағдарламалау тілі')} className={`${field} w-full`} value={lang} onChange={e=>learn(e.target.value)}>{langs.map(l=><option key={l}>{l}</option>)}</select>{levels.map((level,l)=><div className="mt-4" key={level}><h2 className="px-2 text-xs font-semibold uppercase tracking-wider text-blue-200">{levelName(l,locale)}</h2>{topics.map((x,i)=>levelFor[i]===l&&<button key={x} aria-pressed={i===topic} onClick={()=>selectTopic(i)} className={`mt-1 flex min-h-10 w-full items-center justify-between gap-1 rounded-lg px-2 text-left text-sm ${i===topic?'bg-[#25365e]':'hover:bg-[#1c2743]'}`}>{topicName(i,locale)}{done.includes(`${lang}:${x}`)&&<span aria-label={text('Completed','Пройдено','Аяқталды')} className="text-emerald-300">✓</span>}</button>)}</div>)}</aside>
        <article className={`${panel} space-y-5 p-5 sm:p-7`}><div className="flex items-center gap-2 text-sm text-[#9dbaff]"><BookOpen size={16}/> {lang} / {levelName(levelFor[topic],locale)} / {topic+1}–{topics.length}</div>{title(topicName(topic,locale))}
          <p className={`leading-relaxed ${muted}`}>{theory}</p>
          <div><h3 className="mb-2 text-sm font-semibold">{topic===0?text(`${lang} code snippet`,`Фрагмент кода на ${lang}`,`${lang} тіліндегі код үзіндісі`):text('Worked example · pseudocode','Разбор примера · псевдокод','Мысал · псевдокод')}</h3><pre className="whitespace-pre-wrap rounded-xl bg-[#070d20] p-4 text-sm text-[#9be9c2]">{topic===0?variableExamples[langs.indexOf(lang)]:example}</pre></div>
          <div className="rounded-xl border border-[#344365] bg-[#151e39] p-4"><h3 className="font-bold">{text('Try it yourself','Самостоятельное упражнение','Өз бетіңізше орындаңыз')}</h3><p className={`mt-1 text-sm ${muted}`}>{exercise}</p></div>
          <div><h3 className="font-bold">{text('Quick check','Проверка знаний','Білімді тексеру')}</h3><p className="my-2">{question}</p><div className="flex flex-wrap gap-2">{choices.map((a,i)=><button className={`${btn} ${answer===i?(i===correct?'bg-emerald-900':'bg-amber-900'):''}`} aria-pressed={answer===i} key={i} onClick={()=>{setAnswer(i);if(i===correct)mark(`${lang}:${topics[topic]}`)}}>{a}</button>)}</div><p role="status" className="mt-3">{answer===null?'':answer===correct?text('Correct. Lesson completed!','Верно. Урок пройден!','Дұрыс. Сабақ аяқталды!'):text('Not quite. Revisit the example and try again.','Неверно. Вернитесь к примеру и попробуйте ещё раз.','Қате. Мысалды қарап, қайта көріңіз.')}</p></div>
          {done.includes(`${lang}:${topics[topic]}`)&&<button className={primary} onClick={()=>topic+1<topics.length?selectTopic(topic+1):go('progress')}>{topic+1<topics.length?text('Next lesson','Следующий урок','Келесі сабақ'):text('View progress','Смотреть прогресс','Прогресті көру')} <ChevronRight size={16}/></button>}
        </article>
      </div>}
      {view==='problems' && <Workspace current={problem} onSelect={selectProblem} lang={lang} onLanguage={changeLanguage} checked={checked} onCheck={check} locale={locale}/>}
      {view==='visual' && <Visualizer locale={locale}/>}
      {view==='progress' && <Progress completed={done} checked={checked} days={days} locale={locale} onLearn={()=>learn(lang)} onPractice={()=>go('problems')}/>}
    </main>}
    <footer className="mx-auto mt-8 flex max-w-7xl flex-wrap justify-between gap-2 border-t border-[#202842] px-5 py-6 text-sm text-[#bdc9e1] lg:px-10"><span>AlgoStep · IT Fest</span><span>{t[8]} {t[9]}</span></footer>
  </div>
}
