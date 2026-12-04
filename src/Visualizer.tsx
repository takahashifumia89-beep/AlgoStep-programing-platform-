import { useState } from 'react'
import { ArrowRight, Binary, Network, RotateCcw, Shuffle } from 'lucide-react'
import { btn, field, muted, panel, primary } from './ui'
import { tr } from './contentLocales'

const values = [64,32,82,46,71,24,91,54]
const ordered = [...values].sort((a,b)=>a-b)
const edges = [[0,1],[0,2],[1,3],[1,4],[2,4],[3,5],[4,5]]
const points = [[60,110],[175,52],[175,168],[295,52],[295,168],[410,110]]
const node = (i:number) => 'ABCDEF'[i]
const neighbors=points.map((_,i)=>edges.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]))
const lead = 'text-xs font-semibold uppercase tracking-wider text-accent'

export default function Visualizer({locale}:{locale:number}) {
  const [mode,setMode] = useState(0)
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2">{([[tr(locale,'Sorting','Сортировка','Сұрыптау'),Shuffle],[tr(locale,'Searching','Поиск','Іздеу'),Binary],[tr(locale,'Graphs','Графы','Графтар'),Network]] as const).map(([label,Icon],i)=><button key={i} aria-pressed={mode===i} onClick={()=>setMode(i)} className={`${btn} ${mode===i?'bg-selected':''}`}><Icon size={16}/>{label}</button>)}</div>
    {mode===0?<Sorting locale={locale}/>:mode===1?<Searching locale={locale}/>:<Graph locale={locale}/>}
  </div>
}
function Controls({next,reset,finished,label,locale}:{next:()=>void;reset:()=>void;finished:boolean;label:string;locale:number}) {
  return <div className="flex flex-wrap gap-2"><button className={primary} onClick={next} disabled={finished}>{label} <ArrowRight size={16}/></button><button className={btn} onClick={reset}><RotateCcw size={15}/> {tr(locale,'Reset','Сбросить','Қалпына келтіру')}</button></div>
}
function Bars({data,styleFor}:{data:number[];styleFor:(i:number)=>string}) {
  return <div className="flex h-48 items-end gap-1.5 sm:h-64 sm:gap-4">{data.map((b,i)=><div key={i} className={`flex min-w-0 flex-1 items-end justify-center rounded-t-lg pb-2 text-xs font-bold transition-all sm:text-sm ${styleFor(i)}`} style={{height:`${b}%`}}>{b}</div>)}</div>
}
const startSort={data:values,count:0,i:0,end:values.length-1,swapped:false}
function Sorting({locale}:{locale:number}) {
  const [{data,count,i,end,swapped},setSort]=useState(startSort)
  const done=end===0
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  const next=()=>{
    const arr=[...data]
    const swap=arr[i]>arr[i+1]
    if(swap)[arr[i],arr[i+1]]=[arr[i+1],arr[i]]
    const passEnded=i+1===end
    setSort({data:arr,count:count+1,i:passEnded?0:i+1,end:passEnded?(swapped||swap?end-1:0):end,swapped:!passEnded&&(swapped||swap)})
  }
  return <section className={`${panel} space-y-5 p-5 sm:p-7`}>
    <div><span className={lead}>{text('Sorting','Сортировка','Сұрыптау')} / O(n²)</span><h2 className="mt-1 text-2xl font-bold">{text('Bubble sort','Пузырьковая сортировка','Көпіршікті сұрыптау')}</h2><p className={muted}>{text('Compare adjacent values. Each pass leaves its largest value at the end.','Сравнивайте соседние значения. После каждого прохода максимум остаётся в конце.','Көршілес мәндерді салыстырыңыз. Әр өтуден кейін ең үлкен мән соңында қалады.')}</p></div>
    <Bars data={data} styleFor={k=>done||k>end?'bg-emerald-700':k===i||k===i+1?'bg-violet-600':'bg-accent'}/>
    <p role="status">{done?text('List sorted.','Список отсортирован.','Тізім сұрыпталды.'):text(`Next: compare ${data[i]} and ${data[i+1]}.`,`Далее: сравнить ${data[i]} и ${data[i+1]}.`,`Келесі: ${data[i]} және ${data[i+1]} мәндерін салыстыру.`)} <span className={muted}>{text('Comparisons','Сравнений','Салыстыру саны')}: {count}.</span></p>
    <Controls finished={done} locale={locale} label={text('Next comparison','Следующее сравнение','Келесі салыстыру')} next={next} reset={()=>setSort(startSort)}/>
  </section>
}
const startSearch = {lo:0,hi:ordered.length-1,count:0,found:-1}
function Searching({locale}:{locale:number}) {
  const [target,setTarget]=useState('71')
  const [state,setState]=useState(startSearch)
  const {lo,hi,count,found}=state
  const valid=target!==''&&Number.isInteger(Number(target))
  const mid=Math.floor((lo+hi)/2)
  const finished=found>=0||lo>hi
  const linearIndex=ordered.indexOf(Number(target))
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  const linearCount=valid?(linearIndex<0?ordered.length:linearIndex+1):'—'
  return <section className={`${panel} space-y-5 p-5 sm:p-7`}>
    <div><span className={lead}>{text('Searching','Поиск','Іздеу')} / O(log n)</span><h2 className="mt-1 text-2xl font-bold">{text('Binary search','Двоичный поиск','Екілік іздеу')}</h2><p className={muted}>{text('In a sorted list, compare with the midpoint and discard the half that cannot contain the target.','В отсортированном списке сравните с серединой и отбросьте половину, где цели быть не может.','Сұрыпталған тізімде ортаңғы мәнмен салыстырып, мақсат жоқ жартысын алып тастаңыз.')}</p></div>
    <label className="flex items-center gap-3 text-sm">{text('Target value','Искомое значение','Ізделетін мән')} <input className={`${field} w-32`} type="number" step="1" value={target} onChange={e=>{setTarget(e.target.value);setState(startSearch)}}/></label>
    <Bars data={ordered} styleFor={k=>k===found?'bg-emerald-700':finished||k<lo||k>hi?'bg-raised':k===mid?'bg-violet-600':'bg-accent'}/>
    <p role="status">{!valid?text('Enter an integer target.','Введите целое число.','Бүтін сан енгізіңіз.'):found>=0?text(`Found ${target} at index ${found}.`,`Число ${target} найдено: индекс ${found}.`,`${target} табылды: индексі ${found}.`):finished?text(`${target} is not in the list.`,`Числа ${target} нет в списке.`,`Тізімде ${target} жоқ.`):text(`Next: compare ${target} with ${ordered[mid]} at index ${mid}.`,`Далее: сравнить ${target} с ${ordered[mid]} (индекс ${mid}).`,`Келесі: ${target} және ${ordered[mid]} мәндерін салыстыру (индекс ${mid}).`)}</p>
    <Controls finished={finished||!valid} locale={locale} label={text('Next comparison','Следующее сравнение','Келесі салыстыру')} next={()=>{const n=Number(target);setState(n===ordered[mid]?{lo,hi,count:count+1,found:mid}:n<ordered[mid]?{lo,hi:mid-1,count:count+1,found}:{lo:mid+1,hi,count:count+1,found})}} reset={()=>setState(startSearch)}/>
    <div className="rounded-xl bg-raised p-4 text-sm"><strong>{text('Number of comparisons','Число сравнений','Салыстыру саны')}</strong><p className={`mt-1 ${muted}`}>{text('Binary so far','Двоичный поиск, выполнено','Екілік іздеу, орындалғаны')}: {count}. {text('Linear search, total','Линейный поиск, всего','Сызықтық іздеу, барлығы')}: {linearCount}.</p></div>
  </section>
}
function Graph({locale}:{locale:number}) {
  const [start,setStart]=useState(0)
  const [depth,setDepth]=useState(false)
  const [queue,setQueue]=useState([0])
  const [visited,setVisited]=useState<number[]>([])
  const reset=(s=start)=>{setQueue([s]);setVisited([])}
  const next=()=>{
    const [current,...remaining]=queue
    const seen=[...visited,current]
    setVisited(seen)
    const nextNodes = neighbors[current].filter(i=>!seen.includes(i)&&!remaining.includes(i))
    setQueue(depth ? [...nextNodes,...remaining] : [...remaining,...nextNodes])
  }
  const text=(en:string,ru:string,kk:string)=>tr(locale,en,ru,kk)
  return <section className={`${panel} space-y-5 p-5 sm:p-7`}>
    <div><span className={lead}>{text('Graphs','Графы','Графтар')} / O(V + E)</span><h2 className="mt-1 text-2xl font-bold">{depth ? text('Depth-first search','Поиск в глубину','Тереңдігі бойынша іздеу') : text('Breadth-first search','Поиск в ширину','Ені бойынша іздеу')}</h2><p className={muted}>{depth ? text('Take a vertex from the stack, visit it, then push its unseen neighbors.', 'Возьмите вершину из стека, отметьте её и добавьте в стек непосещённых соседей.', 'Стектен төбені алып, белгілеп, бармаған көршілерін стекке қосыңыз.') : text('Visit the first node in the queue, then enqueue its unseen neighbors.','Посетите первую вершину из очереди и добавьте в неё ещё не встречавшихся соседей.','Кезектегі бірінші төбеге өтіп, әлі кездеспеген көршілерін кезекке қосыңыз.')}</p></div>
    <button className={btn} aria-pressed={depth} onClick={()=>{setDepth(!depth);reset()}}>{text('Use a stack (DFS)','Использовать стек (DFS)','Стекті қолдану (DFS)')}</button>
    <label className="flex items-center gap-3 text-sm">{text('Start node','Начальная вершина','Бастапқы төбе')} <select className={field} value={start} onChange={e=>{const n=+e.target.value;setStart(n);reset(n)}}>{points.map((_,i)=><option value={i} key={i}>{node(i)}</option>)}</select></label>
    <svg viewBox="0 0 470 220" role="img" aria-label={text('Traversal of a six-node graph','Обход графа из шести вершин','Алты төбелі графты аралау')} className="w-full max-w-xl rounded-xl bg-surface">
      {edges.map(([a,b])=><line key={`${a}:${b}`} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]} stroke="#56688c" strokeWidth="2"/>)}
      {points.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="20" fill={visited.includes(i)?'#157556':queue.includes(i)?'#7142c4':'#1d2a4b'} stroke="#8299c3"/><text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#f4f7ff" fontSize="14">{node(i)}</text></g>)}
    </svg>
    <div role="status" className="flex flex-wrap gap-3 text-sm"><span className="rounded-xl bg-selected p-3">{depth ? text('Stack','Стек','Стек') : text('Queue','Очередь','Кезек')}: {queue.map(node).join(' → ')||'—'}</span><span className="rounded-xl bg-selected p-3">{text('Visited','Посещены','Қаралды')}: {visited.map(node).join(' → ')||'—'}</span></div>
    <Controls finished={!queue.length} locale={locale} label={text('Visit next node','Посетить следующую вершину','Келесі төбеге өту')} next={next} reset={()=>reset()}/>
  </section>
}
