import { BookOpen, ChartNoAxesColumn, ClipboardCheck, Code2, GitCompareArrows, Terminal, UserRound } from 'lucide-react'
import type { Route } from './routes'

export const workspaceItems = [
  ['lessons', BookOpen, ['Lessons', 'Уроки', 'Сабақтар']],
  ['test', ClipboardCheck, ['Tests', 'Тесты', 'Тесттер']],
  ['practice', Code2, ['Problems', 'Задачи', 'Есептер']],
  ['lab', GitCompareArrows, ['Visualizer', 'Визуализатор', 'Визуализатор']],
  ['skills', ChartNoAxesColumn, ['Results', 'Результаты', 'Нәтижелер']],
  ['profile', UserRound, ['Profile', 'Профиль', 'Профиль']],
  ['compiler', Terminal, ['Compiler', 'Компилятор', 'Компилятор']],
] as const

export type WorkspacePage = typeof workspaceItems[number][0]
export type CoursePage = Exclude<WorkspacePage, 'compiler' | 'profile'>

export function pageFor(route: Route, search: string): WorkspacePage | undefined {
  switch (route) {
    case 'programming': {
      const section = new URLSearchParams(search).get('section')
      return workspaceItems.slice(0, 5).find(([id]) => id === section)?.[0] ?? 'lessons'
    }
    case 'learn': return 'lessons'
    case 'quiz': return 'test'
    case 'problems': return 'practice'
    case 'visual': return 'lab'
    case 'cabinet':
    case 'progress': return 'skills'
    case 'profile': return 'profile'
    case 'compiler':
    case 'mentor': return 'compiler'
  }
}
