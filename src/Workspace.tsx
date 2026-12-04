import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import { BookOpen, ChevronRight, Code2, FlaskConical, Info, RotateCcw, Search, Terminal } from 'lucide-react'
import type { MentorContext } from './mentorContext'
import { challengeCases } from './challengeCases'
import CodeRunner from './CodeRunner'
import { matchesSampleOutput } from './sampleOutput'
import { challenges, difficulties, editors } from './challenges'
import { problemContent, tr } from './contentLocales'
import { btn, difficultyColors, field, langs, muted, panel, primary, readLocal, writeLocal } from './ui'

const Monaco = lazy(()=>import('./CodeEditor'))

class EditorBoundary extends Component<{children: ReactNode, fallback: ReactNode}, {failed: boolean}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function Workspace({ current, onSelect, lang, onLanguage, checked, onCheck, locale, draftKey, dark, onMentor }: {
  current: number; onSelect: (id:number)=>void; lang: string; onLanguage: (lang:string)=>void; checked: number[]; onCheck: (id:number, output:string)=>void; locale: number; draftKey: string; dark: boolean; onMentor: (context: MentorContext) => void
}) {
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState(-1)
  const [drafts,setDrafts] = useState(()=>readLocal<Record<string,string>>(draftKey, {}))
  const [tab,setTab] = useState<'sample'|'mentor'>('sample')
  const p = problemContent(current,locale)
  const [syntax,file,starter] = editors[langs.indexOf(lang)]
  const text = (en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  const difficultyName = (id:number)=>text(difficulties[id],['Лёгкая','Средняя','Сложная','Экспертная'][id],['Оңай','Орташа','Қиын','Сарапшылық'][id])
  const key = `${current}:${syntax}`
  const code = drafts[key] ?? starter
  const filtered = challenges.map(c=>problemContent(c.id,locale)).filter(c=>(filter===-1 || c.difficulty===filter) && `${c.title} ${c.brief} ${challenges[c.id].title}`.toLowerCase().includes(query.trim().toLowerCase()))
  const editorLabel = text('Solution code editor','Редактор кода решения','Шешім кодының редакторы')
  const save = (next:string) => {
    const updated={...drafts,[key]:next}
    setDrafts(updated)
    writeLocal(draftKey,updated)
  }
  const fallback = <textarea aria-label={editorLabel} className="h-[340px] w-full resize-y bg-surface p-4 font-mono text-sm" value={code} onChange={e=>save(e.target.value)}/>
  return <>
    <p className={`mb-5 ${muted}`}>{text('Pick a challenge and draft a solution in any of the 12 languages. Drafts stay in this browser.','Выберите задачу и напишите решение на любом из 12 языков. Черновики сохраняются в этом браузере.','Есепті таңдап, 12 тілдің бірінде шешім жазыңыз. Нобайлар осы браузерде сақталады.')}</p>
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className={`${panel} min-w-0 p-4`}>
        <label className="relative block"><Search aria-hidden="true" size={16} className="absolute left-3 top-3.5 text-muted-ink"/><input className={`${field} w-full pl-9`} value={query} onChange={e=>setQuery(e.target.value)} placeholder={text('Search challenges','Поиск задач','Есептерді іздеу')} aria-label={text('Search challenges','Поиск задач','Есептерді іздеу')} /></label>
        <select className={`${field} mt-2 w-full`} aria-label={text('Filter difficulty','Фильтр сложности','Қиындық сүзгісі')} value={filter} onChange={e=>setFilter(+e.target.value)}><option value={-1}>{text('All difficulties','Любая сложность','Барлық деңгей')}</option>{difficulties.map((d,i)=><option key={d} value={i}>{difficultyName(i)}</option>)}</select>
        <p className="mb-1 mt-4 px-2 text-xs tracking-wider text-muted-ink">{text('RESULTS','НАЙДЕНО','ТАБЫЛДЫ')}: {filtered.length}</p>
        <div className="max-h-60 overflow-y-auto lg:max-h-[36rem]">{filtered.map(c=><button key={c.id} aria-pressed={current===c.id} onClick={()=>onSelect(c.id)} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm ${current===c.id?'bg-selected':'hover:bg-raised'}`}><span className={`w-6 shrink-0 font-mono text-xs ${difficultyColors[c.difficulty]}`}>{String(c.id+1).padStart(2,'0')}</span><span className="flex-1">{c.title}</span>{current===c.id?<ChevronRight size={14}/>:null}</button>)}{!filtered.length&&<p className="px-2 py-4 text-sm text-muted-ink">{text('No challenges match.','Нет подходящих задач.','Сәйкес есептер жоқ.')}</p>}</div>
      </aside>
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <article className={`${panel} space-y-5 p-5`}>
          <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-sm text-muted-ink"><BookOpen size={16}/> {text('Problem','Задача','Есеп')} #{p.id+1}</span><span className={`rounded-full bg-raised px-3 py-1 text-xs font-semibold ${difficultyColors[p.difficulty]}`}>{difficultyName(p.difficulty)}</span></div>
          <div><h2 className="text-2xl font-bold tracking-tight">{p.title}</h2><p className={`mt-2 ${muted}`}>{p.brief}</p></div>
          {[[text('Input','Ввод','Кіріс'),p.inputFormat],[text('Output','Вывод','Шығыс'),p.outputFormat],[text('Constraints','Ограничения','Шектеулер'),p.constraints]].map(([label,value])=><div key={label}><h3 className="mb-1 text-sm font-semibold">{label}</h3><p className={`text-sm leading-relaxed ${muted}`}>{value}</p></div>)}
          <Sample input={p.input} output={p.output} locale={locale}/>
        </article>
        <section className={`${panel} min-w-0 overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2 font-mono text-sm text-muted-ink"><Code2 size={18} className="text-accent"/>{file}</div>
            <div className="flex flex-wrap gap-2"><select className={field} value={lang} onChange={e=>onLanguage(e.target.value)} aria-label={text('Solution programming language','Язык программирования решения','Шешімнің бағдарламалау тілі')}>{langs.map(l=><option key={l}>{l}</option>)}</select><button className={btn} disabled={code===starter} onClick={()=>{if(window.confirm(text('Replace this draft with the starter code?','Заменить этот черновик исходным шаблоном?','Осы нобайды бастапқы үлгімен ауыстыру керек пе?')))save(starter)}}><RotateCcw size={15}/> {text('Reset','Сбросить','Қалпына келтіру')}</button></div>
          </div>
          <EditorBoundary fallback={fallback}><Suspense fallback={<p className="p-5 text-muted-ink">{text('Loading editor…','Загрузка редактора…','Редактор жүктелуде…')}</p>}><Monaco dark={dark} key={key} file={`file:///algostep/${current}/${file}`} language={syntax === 'c' ? 'cpp' : syntax} value={code} onChange={save} label={editorLabel} loading={text('Loading editor…','Загрузка редактора…','Редактор жүктелуде…')}/></Suspense></EditorBoundary>
          {syntax === 'python' || syntax === 'javascript'
            ? <CodeRunner key={key} language={syntax} code={code} checks={challengeCases[current]} sample={p.input} expected={p.output} locale={locale} onMatch={output=>onCheck(current, output)} onMentor={result => onMentor({
                code: code.slice(0, 4000),
                failure: [lang, p.title, p.brief, result.status, result.detail, 'Expected sample: ' + p.output, 'Actual output: ' + result.output].filter(Boolean).join('\n').slice(0, 800),
              })}/>
            : <p className="flex items-center gap-2 border-y border-line px-4 py-3 text-sm text-muted-ink">
                <Info size={16} className="shrink-0"/> {text('Browser execution is available for Python and JavaScript. For this language, run locally and compare the output below.','В браузере запускаются Python и JavaScript. Этот язык можно запустить локально и сверить вывод ниже.','Браузерде Python мен JavaScript орындалады. Бұл тілді жергілікті іске қосып, нәтижені төменде салыстырыңыз.')}
              </p>}
          <div className="flex flex-wrap gap-2 px-4 pt-4">{([['sample',text('Sample check','Сверка примера','Мысалды салыстыру'),Terminal],['mentor',text('Study hints','Подсказки','Кеңестер'),BookOpen]] as const).map(([id,label,Icon])=><button key={id} className={`${btn} ${tab===id?'bg-selected':''}`} aria-pressed={id===tab} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</div>
          <div className="p-4">{tab==='sample'?<SampleCheck key={key} expected={p.output} onCheck={output=>onCheck(current, output)} checked={checked.includes(current)} locale={locale}/>:<Mentor key={current} problem={p} locale={locale}/>}</div>
        </section>
      </div>
    </div>
  </>
}

function Sample({input,output,locale}:{input:string;output:string;locale:number}) {
  return <div className="overflow-hidden rounded-xl border border-line bg-raised">
    <h3 className="border-b border-line px-3 py-2 text-sm font-semibold">{tr(locale,'Public sample','Открытый пример','Ашық мысал')}</h3>
    <div className="grid grid-cols-2 divide-x divide-line">{[[tr(locale,'Input','Ввод','Кіріс'),input],[tr(locale,'Expected output','Ожидаемый вывод','Күтілетін шығыс'),output]].map(([label,value])=><div key={label} className="min-w-0 p-3"><p className="mb-2 text-xs text-muted-ink">{label}</p><pre className="overflow-auto text-sm text-positive">{value}</pre></div>)}</div>
  </div>
}

function SampleCheck({expected,onCheck,checked,locale}:{expected:string;onCheck:(output:string)=>void;checked:boolean;locale:number}) {
  const [output,setOutput]=useState('')
  const [match,setMatch]=useState<boolean|null>(null)
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  return <form onSubmit={e=>{e.preventDefault();const pass=matchesSampleOutput(output, expected);setMatch(pass);if(pass)onCheck(output)}}>
    <label className="block text-sm font-semibold" htmlFor="sample-output">{text('Your sample output','Ваш вывод для примера','Мысал бойынша нәтижеңіз')}</label>
    <p className={`mb-2 mt-1 text-xs ${muted}`}>{text('Paste output from a local run or trace the sample by hand. This does not execute code, mark the problem solved, or award XP.','Вставьте вывод локального запуска или посчитайте ответ вручную. Сверка не запускает код, не засчитывает задачу и не даёт XP.','Жергілікті іске қосу нәтижесін қойыңыз немесе мысалды қолмен есептеңіз. Бұл кодты орындамайды, есепті шешілген деп белгілемейді және XP бермейді.')}</p>
    <textarea id="sample-output" value={output} onChange={e=>{setOutput(e.target.value);setMatch(null)}} className={`${field} block w-full p-2 font-mono`} rows={2}/>
    <div className="mt-2 flex flex-wrap items-center gap-3"><button className={primary} disabled={!output.trim()}><FlaskConical size={16}/> {text('Compare output','Сравнить вывод','Нәтижені салыстыру')}</button><span role="status" className={`text-sm ${match===true?'text-positive':match===false?'text-caution':muted}`}>{match===null?(checked?text('Sample matched before','Пример уже совпадал','Мысал бұрын сәйкес келген'):''):match?text('Matches the public sample.','Совпадает с открытым примером.','Ашық мысалмен сәйкес келеді.'):text('Output differs from the public sample.','Вывод отличается от примера.','Нәтиже мысалдан өзгеше.')}</span></div>
  </form>
}

const mentorHints = [
  ['Check the input shape before calculating. Try the smallest legal input, then trace the sample one operation at a time.','Проверьте формат входных данных. Возьмите самый маленький допустимый ввод и разберите пример по шагам.','Енгізу пішімін тексеріңіз. Ең кіші жарамды енгізуден бастап, мысалды қадамдап орындаңыз.'],
  ['Write down what state you need to keep between iterations. Test what happens at the first and last positions.','Запишите, какое состояние нужно сохранять между итерациями. Проверьте первую и последнюю позиции.','Итерациялар арасында қандай күй сақталатынын жазыңыз. Бірінші және соңғы орындарды тексеріңіз.'],
  ['Before coding, estimate the number of operations at the input limit. Consider what information could be reused instead of recalculated.','Оцените число операций при максимальном вводе. Подумайте, какие данные можно переиспользовать вместо повторных вычислений.','Енгізу шегіндегі амалдар санын бағалаңыз. Қандай деректерді қайта есептемей қолдануға болатынын ойлаңыз.'],
]
function Mentor({problem,locale}:{problem:typeof challenges[number];locale:number}) {
  const [show,setShow]=useState(false)
  const labels=[
    ['Static study hints · no AI service connected','Reveal a study hint','Hide hint'],
    ['Учебные подсказки · ИИ не подключён','Показать подсказку','Скрыть подсказку'],
    ['Оқу кеңестері · ЖИ қосылмаған','Кеңесті көрсету','Кеңесті жасыру'],
  ][locale]
  return <div><p className={`mb-3 text-sm ${muted}`}>{labels[0]}</p><button type="button" className={btn} aria-expanded={show} onClick={()=>setShow(!show)}>{show?labels[2]:labels[1]}</button>{show&&<p className="mt-3 rounded-xl bg-raised p-3 text-sm leading-relaxed">{mentorHints[Math.min(problem.difficulty,2)][locale]}</p>}</div>
}
