import { BookOpen, Bot, ChartNoAxesColumn, ClipboardCheck, Code2, GitCompareArrows, KeyRound, Terminal, UserRound } from 'lucide-react'

const designs = {
  lessons: [BookOpen, 'M30 42h48v67H30zM78 42h48v67H78M42 59h24m-24 12h24m24-12h24m-24 12h24'],
  test: [ClipboardCheck, 'M51 30h56v88H51zM68 29v-8h22v8M63 56l6 6 11-12m-17 32 6 6 11-12m9-19h9m-9 26h9'],
  practice: [Code2, 'm65 45-28 30 28 30m25-60 28 30-28 30m-4-72-16 84'],
  lab: [GitCompareArrows, 'M27 109h111M35 98V74h18v24m9 0V58h18v40m9 0V38h18v60m9 0V20h18v78'],
  skills: [ChartNoAxesColumn, 'M32 102l30-29 21 13 42-47m-18 0h18v18M32 112h99M33 25v87'],
  compiler: [Terminal, 'M24 38h114v74H24zM24 53h114M43 69l12 10-12 10m22 0h25'],
  mentor: [Bot, 'M44 48h78v55H44zM83 29v19M70 70h-6m38 0h-6m-22 17h18M34 63v25m98-25v25'],
  profile: [UserRound, 'M81 37a17 17 0 1 1 0 34 17 17 0 1 1 0-34zM43 113v-8a38 38 0 0 1 76 0v8z'],
  account: [KeyRound, 'M57 63a19 19 0 1 1 19 19H60l-11 12H31v-15l17-17z'],
} as const

export default function SectionHeading({ kind, title, level = 1 }: {
  kind: keyof typeof designs; title: string; level?: 1 | 2
}) {
  const [Icon, motif] = designs[kind]
  const Heading = level === 1 ? 'h1' : 'h2'
  return <div className="section-heading" data-kind={kind}>
    <span className="section-heading-icon" aria-hidden="true"><Icon size={22}/></span>
    <Heading className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</Heading>
    <svg viewBox="0 0 162 142" fill="none" className="section-motif" aria-hidden="true" focusable="false">
      <path d="M0 111h19l9-9m80-75 14-14h40M101 128h61" stroke="currentColor" strokeWidth="1" strokeDasharray="4 5"/>
      <path d={motif} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </div>
}
